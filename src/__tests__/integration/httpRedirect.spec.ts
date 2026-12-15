/*
 * Integration tests for 308 redirect handling over real sockets (no nock).
 *
 * Local HTTPS and plain-HTTP servers stand in for Adyen hosts. A custom DNS lookup resolves
 * *.adyen.com and *.adyenpayments.com to 127.0.0.1 and refuses every other hostname, so no
 * request leaves the machine. The plain-HTTP server records everything it receives, which is
 * what a network observer would see if the SDK replayed a request without TLS.
 */
import { execFileSync } from "child_process";
import * as fs from "fs";
import http from "http";
import https from "https";
import { AddressInfo, LookupFunction } from "net";
import * as os from "os";
import * as path from "path";
import { createTerminalAPIPaymentRequest } from "../../__mocks__/base";
import Client from "../../client";
import Config, { EnvironmentEnum } from "../../config";
import HttpURLConnectionClient from "../../httpClient/httpURLConnectionClient";
import TerminalCloudAPI from "../../services/terminalCloudAPI";

interface RecordedRequest {
    method?: string;
    url?: string;
    headers: http.IncomingHttpHeaders;
    body: string;
}

const API_KEY = "integration-test-api-key";
const TERMINAL_HOST = "terminal-api-live.adyen.com";
const ADYEN_HOSTNAME = /(\.adyen\.com|\.adyenpayments\.com)$/i;

const localLookup = ((hostname: string, options: { all?: boolean }, callback: (...args: unknown[]) => void): void => {
    if (!ADYEN_HOSTNAME.test(hostname)) {
        callback(new Error(`Integration test refused DNS lookup for ${hostname}`));
        return;
    }
    if (options?.all) {
        callback(null, [{ address: "127.0.0.1", family: 4 }]);
    } else {
        callback(null, "127.0.0.1", 4);
    }
}) as unknown as LookupFunction;

const createAdyenTestCertificate = (dir: string): { key: Buffer; cert: Buffer } => {
    const keyPath = path.join(dir, "key.pem");
    const certPath = path.join(dir, "cert.pem");
    try {
        execFileSync("openssl", [
            "req", "-x509", "-newkey", "rsa:2048", "-nodes",
            "-keyout", keyPath, "-out", certPath, "-days", "1",
            "-subj", "/CN=adyen-sdk-integration-test",
            "-addext", "subjectAltName=DNS:*.adyen.com,DNS:*.adyenpayments.com",
        ], { stdio: "pipe" });
    } catch (e) {
        throw new Error(`openssl is required to generate the integration test certificate: ${(e as Error).message}`);
    }
    return { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) };
};

const readBody = (req: http.IncomingMessage): Promise<string> => new Promise((resolve, reject) => {
    let body = "";
    req.setEncoding("utf8");
    req.on("data", (chunk: string) => { body += chunk; });
    req.on("end", () => resolve(body));
    req.on("error", reject);
});

const listen = (server: http.Server | https.Server): Promise<number> => new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve((server.address() as AddressInfo).port));
});

const close = (server: http.Server | https.Server): Promise<void> => new Promise((resolve) => {
    server.closeAllConnections();
    server.close(() => resolve());
});

describe("308 redirects over real connections", () => {
    let tmpDir: string;
    let certificate: { key: Buffer; cert: Buffer };
    let tlsServer: https.Server;
    let plaintextServer: http.Server;
    let tlsPort: number;
    let plaintextPort: number;
    let originalGlobalAgent: http.Agent;
    let routedGlobalAgent: http.Agent;
    let redirectLocation: string;
    const tlsRequests: RecordedRequest[] = [];
    const plaintextRequests: RecordedRequest[] = [];

    const createHttpClient = (): HttpURLConnectionClient =>
        new HttpURLConnectionClient({ ca: certificate.cert, lookup: localLookup });

    const createTerminalCloudAPI = (): TerminalCloudAPI => new TerminalCloudAPI(new Client({
        apiKey: API_KEY,
        environment: EnvironmentEnum.LIVE,
        terminalApiCloudEndpoint: `https://${TERMINAL_HOST}:${tlsPort}`,
        connectionTimeoutMillis: 5000,
    }, createHttpClient()));

    beforeAll(async () => {
        tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "adyen-redirect-it-"));
        certificate = createAdyenTestCertificate(tmpDir);

        tlsServer = https.createServer({ key: certificate.key, cert: certificate.cert }, async (req, res) => {
            const body = await readBody(req);
            tlsRequests.push({ method: req.method, url: req.url, headers: req.headers, body });
            if (req.url?.startsWith("/redirected")) {
                res.writeHead(200, { "Content-Type": "text/plain" }).end("ok");
            } else {
                res.writeHead(308, { Location: redirectLocation, "Content-Length": "0" }).end();
            }
        });
        plaintextServer = http.createServer(async (req, res) => {
            const body = await readBody(req);
            plaintextRequests.push({ method: req.method, url: req.url, headers: req.headers, body });
            res.writeHead(200, { "Content-Type": "text/plain" }).end("ok");
        });
        [tlsPort, plaintextPort] = await Promise.all([listen(tlsServer), listen(plaintextServer)]);

        // The SDK sends plain-HTTP redirects through Node's global agent, so route that one locally too.
        originalGlobalAgent = http.globalAgent;
        routedGlobalAgent = new http.Agent({ lookup: localLookup });
        http.globalAgent = routedGlobalAgent;

        // Fail fast if routing does not work, rather than letting a regression reach the real Adyen hosts.
        const probe = await new Promise<string>((resolve, reject) => {
            http.request({ hostname: "routing-probe.adyen.com", port: plaintextPort, path: "/probe", method: "GET" }, (res) => {
                res.resume();
                res.on("end", () => resolve(String(res.statusCode)));
            }).on("error", reject).end();
        });
        if (probe !== "200" || plaintextRequests.length !== 1) {
            throw new Error("Plain-HTTP requests to *.adyen.com are not routed to the local test server");
        }
    });

    beforeEach(() => {
        tlsRequests.length = 0;
        plaintextRequests.length = 0;
    });

    afterAll(async () => {
        if (originalGlobalAgent) {
            http.globalAgent = originalGlobalAgent;
        }
        routedGlobalAgent?.destroy();
        await Promise.all([tlsServer && close(tlsServer), plaintextServer && close(plaintextServer)]);
        if (tmpDir) {
            fs.rmSync(tmpDir, { recursive: true, force: true });
        }
    });

    describe("TerminalCloudAPI", () => {
        test.each([
            TERMINAL_HOST,
            "custom-url.adyenpayments.com",
        ])("does not send the API key or body over plain HTTP when a 308 points to http://%s", async (host) => {
            redirectLocation = `http://${host}:${plaintextPort}/async`;

            const outcome = await createTerminalCloudAPI().async(createTerminalAPIPaymentRequest())
                .then(() => "redirect followed", (e: Error) => e.message);

            // Checked first so a regression prints exactly what was sent without TLS.
            expect(plaintextRequests).toEqual([]);
            expect(outcome).toBe(`Redirect to host ${host} is not allowed.`);
            expect(tlsRequests).toHaveLength(1);
            expect(tlsRequests[0].headers["x-api-key"]).toBe(API_KEY);
        });

        test("still follows a 308 to an https:// Adyen host with the original credentials and body", async () => {
            redirectLocation = `https://${TERMINAL_HOST}:${tlsPort}/redirected/async`;

            await expect(createTerminalCloudAPI().async(createTerminalAPIPaymentRequest())).resolves.toBe("ok");

            expect(tlsRequests.map((r) => r.url)).toEqual(["/async", "/redirected/async"]);
            const [original, redirected] = tlsRequests;
            expect(redirected.method).toBe("POST");
            expect(redirected.headers["x-api-key"]).toBe(API_KEY);
            expect(redirected.body).toBe(original.body);
            expect(plaintextRequests).toEqual([]);
        });
    });

    describe("HttpURLConnectionClient with basic auth", () => {
        test("does not send Basic credentials over plain HTTP when a 308 points to http://", async () => {
            redirectLocation = `http://pal-live.adyen.com:${plaintextPort}/pal/servlet/Payment/v68/authorise`;
            const config = new Config({
                username: "ws_integration_test",
                password: "integration-test-password",
                environment: EnvironmentEnum.LIVE,
                connectionTimeoutMillis: 5000,
            });

            const outcome = await createHttpClient().request(
                `https://pal-live.adyen.com:${tlsPort}/pal/servlet/Payment/v68/authorise`,
                JSON.stringify({ merchantAccount: "TestMerchant", amount: { currency: "EUR", value: 1000 } }),
                config,
                false,
            ).then(() => "redirect followed", (e: Error) => e.message);

            expect(plaintextRequests).toEqual([]);
            expect(outcome).toBe("Redirect to host pal-live.adyen.com is not allowed.");
            expect(tlsRequests).toHaveLength(1);
            expect(tlsRequests[0].headers.authorization).toMatch(/^Basic /);
        });
    });
});
