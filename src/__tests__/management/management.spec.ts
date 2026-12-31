import nock from "nock";
import Client from "../../client";
import { createClient } from "../../__mocks__/base";
import { ManagementAPI } from "../../services";
import { management } from "../../typings";
import * as requests from "../../__mocks__/management/requests";
import * as responses from "../../__mocks__/management/responses";
import HttpClientException from "../../httpClient/httpClientException";
import {unauthorizedError} from "../../__mocks__/management/unauthorized401";
import {forbiddenError} from "../../__mocks__/management/forbidden403";
import {invalidUserCreated422} from "../../__mocks__/management/invalidUserCreated422";

let client: Client;
let managementService: ManagementAPI;
let scope: nock.Scope;

const merchantId = "merchantId";
const apiCredentialId = "apiCredentialId";
const originId = "originId";
const paymentMethodId = "paymentMethodId";
const payoutSettingsId = "payoutSettingsId";
const orderId = "orderId";
const userId = "userId";
const webhookId = "webhookId";

beforeEach((): void => {
    if (!nock.isActive()) {
        nock.activate();
    }
    client = createClient();
    scope = nock("https://management-test.adyen.com/v3");
    managementService = new ManagementAPI(client);
});

afterEach(() => {
    nock.cleanAll();
});

// Scope that also requires the SDK's JSON and API-key headers on every request.
const jsonScope = (): nock.Scope => nock("https://management-test.adyen.com/v3", {
    reqheaders: { "content-type": "application/json", "x-api-key": client.config.apiKey as string }
});

describe("Management", (): void => {
    describe("Me", (): void => {
        test("Should properly handle error responses from API", async (): Promise<void> => {
            scope.post("/me/allowedOrigins")
            .reply(422, {
                "type": "https://docs.adyen.com/errors/not-found",
                "title": "Entity was not found",
                "status": 422,
                "detail": "The origin id is invalid or does not exist.",
                "requestId": "KQZ5LXK2VMPRMC82",
                "errorCode": "30_112",
            });
            try {
                const createAllowedOriginRequest : management.CreateAllowedOriginRequest = {
                    domain: "test.com",
                };
                await managementService.MyAPICredentialApi.addAllowedOrigin(createAllowedOriginRequest);
                fail("No exception was thrown");
            } catch (error) {
                expect(error instanceof HttpClientException).toBeTruthy();
                if(error instanceof HttpClientException && error.responseBody && error.stack) {
                    expect(JSON.parse(error.responseBody).requestId).toBe("KQZ5LXK2VMPRMC82");
                } else {
                    fail("Error did not contain the expected data");
                }
            }
        });

        test("Should return correct Unauthorized error", async (): Promise<void> => {
            scope.post("/me/allowedOrigins")
                .reply(401, unauthorizedError);
            try {
                const createAllowedOriginRequest : management.CreateAllowedOriginRequest = {
                    domain: "test.com",
                };
                await managementService.MyAPICredentialApi.addAllowedOrigin(createAllowedOriginRequest);
                fail("No exception was thrown");
            } catch (error) {
                expect(error instanceof HttpClientException).toBeTruthy();
                if(error instanceof HttpClientException && error.responseBody && error.stack) {
                    expect(JSON.parse(error.responseBody).status).toBe(401);
                } else {
                    fail("Error did not contain the expected data");
                }
            }
        });

        test("Should return correct Forbidden error", async (): Promise<void> => {
            scope.post("/me/allowedOrigins")
                .reply(403, forbiddenError);
            try {
                const createAllowedOriginRequest : management.CreateAllowedOriginRequest = {
                    domain: "test.com",
                };
                await managementService.MyAPICredentialApi.addAllowedOrigin(createAllowedOriginRequest);
                fail("No exception was thrown");
            } catch (error) {
                expect(error instanceof HttpClientException).toBeTruthy();
                if(error instanceof HttpClientException && error.responseBody && error.stack) {
                    expect(JSON.parse(error.responseBody).status).toBe(403);
                } else {
                    fail("Error did not contain the expected data");
                }
            }
        });
        
        test("Should get  API credential details based on the API Key used in the request", async (): Promise<void> => {
            scope.get("/me")
                .reply(200, {
                    "id": "S2-6262224667",
                    "username": "ws_123456@Company.Test",
                    "clientKey": "test_UCP6BO23234FFEFE33E4GWX63",
                    "allowedIpAddresses": [],
                    "roles": [
                        "Management API - Users read and write",
                        "Management API - Accounts read",
                        "Trigger webhook notifications",
                        "Management API - Payout Account Settings Read And Write",
                        "Manage LegalEntities via API",
                        "Manage associated partner accounts via API",
                        "PSP Pos initial configuration",

                    ],
                    "_links": {
                        "self": {
                            "href": "https://management-test.adyen.com/v1/me"
                        },
                        "allowedOrigins": {
                            "href": "https://management-test.adyen.com/v1/me/allowedOrigins"
                        }
                    },
                    "companyName": "Test",
                    "active": true,
                });
            const meResponse: management.MeApiCredential = await managementService.MyAPICredentialApi.getApiCredentialDetails();
            expect(meResponse.id).toEqual("S2-6262224667");
        });

        test("Should add an allowed origin to the list of allowed origins", async (): Promise<void> => {
            scope.post("/me/allowedOrigins")
                .reply(200, {
                    "id": "S2-45597C41735B6D75433E2B396553453ertcdt347675B4E3B413B4C4571522A6B2921",
                    "domain": "https://www.us.mystore.com",
                    "_links": {
                        "self": {
                            "href": "https://management-test.adyen.com/v1/me/allowedOrigins/S2-45597C41735B6D75433E2B396553453ertcdt347675B4E3B413B4C4571522A6B2921"
                        }
                    }
                });
            const allowedOriginRequest: management.AllowedOrigin = {
                "domain": "https://www.us.mystore.com"
            };

            const allowedOriginsResponse: management.AllowedOrigin = await managementService.MyAPICredentialApi.addAllowedOrigin(allowedOriginRequest);
            expect(allowedOriginsResponse.domain).toEqual("https://www.us.mystore.com");
        });

        test("Should get the list of allowed origins of a API credential based on the API key used in the request", async (): Promise<void> => {
            scope.get("/me/allowedOrigins")
                .reply(200, {
                    "data": [
                        {
                            "id": "S2-45597C41735B6D75433E2B396553453ertcdt347675B4E3B413B4C4571522A6B2921",
                            "domain": "https://www.us.mystore.com",
                            "_links": {
                                "self": {
                                    "href": "https://management-test.adyen.com/v1/me/allowedOrigins/S2-45597C41735B6D75433E2B396553453ertcdt347675B4E3B413B4C4571522A6B2921"
                                }
                            }
                        }
                    ]
                });

            const allowedOriginsResponse: management.AllowedOriginsResponse = await managementService.MyAPICredentialApi.getAllowedOrigins();
            expect(allowedOriginsResponse.data?.length).toEqual(1);
        });
    });

    test("Should retrieve the details of the allowed origin specified in the path", async () => {
        scope.get("/me/allowedOrigins/S2-123123123123123")
            .reply(200, {
                "id": "S2-123123123123123",
                "domain": "https://www.us.mystore.com",
                "_links": {
                    "self": {
                        "href": "https://management-test.adyen.com/v1/me/allowedOrigins/S2-123123123123123"
                    }
                }
            });

        const allowedOriginResponse: management.AllowedOrigin = await managementService.MyAPICredentialApi.getAllowedOriginDetails("S2-123123123123123");
        expect(allowedOriginResponse.id).toEqual("S2-123123123123123");
    });

    test("Should remove the allowed origin specified in the path", async () => {
        scope.delete("/me/allowedOrigins/S2-123123123123123").reply(204, {});
        await managementService.MyAPICredentialApi.removeAllowedOrigin("S2-123123123123123");
        expect(scope.isDone()).toBe(true);
    });

    describe("Additional payment methods", () => {
        test.each(["ancv", "boncard", "ebt", "pix", "canadianPayByBank", "carnet", "alipayPlus", "cashapp", "directDebitAu", "wero"] as const)(
            "creates %s with its exact wire fields", async name => {
                const expected = responses.paymentMethodSetupBodies[name];
                const responseBody = { ...responses.paymentMethodWithAdditions, type: expected.type };
                const requestScope = jsonScope().post("/merchants/merchant%2F1/paymentMethodSettings", expected)
                    .reply(200, responseBody);

                const response = await managementService.PaymentMethodsMerchantLevelApi.requestPaymentMethod(
                    "merchant/1", requests.additionalPaymentMethodSetups[name]);

                expect(response).toBeTruthy();
                expect(response).toBeInstanceOf(management.PaymentMethod);
                expect(response).toEqual(responseBody);
                expect(response.associatedPaymentMethods?.[0]).toBeInstanceOf(management.AssociatedPaymentMethod);
                expect(requestScope.isDone()).toBe(true);
            }
        );

        test.each(["boncard", "cashapp", "ebt", "canadianPayByBank"] as const)(
            "updates %s with its exact wire fields", async name => {
                const requestScope = jsonScope().patch("/merchants/merchant%2F1/paymentMethodSettings/payment%2F1",
                    responses.paymentMethodUpdateBodies[name]).reply(200, responses.paymentMethodWithAdditions);

                const response = await managementService.PaymentMethodsMerchantLevelApi.updatePaymentMethod(
                    "merchant/1", "payment/1", requests.additionalPaymentMethodUpdates[name]);

                expect(response).toBeTruthy();
                expect(response).toEqual(responses.paymentMethodWithAdditions);
                expect(requestScope.isDone()).toBe(true);
            }
        );

        test("retrieves new response structures and associated payment methods", async () => {
            const requestScope = jsonScope().get("/merchants/merchant%2F1/paymentMethodSettings/payment%2F1")
                .reply(200, responses.paymentMethodWithAdditions);
            const response = await managementService.PaymentMethodsMerchantLevelApi.getPaymentMethodDetails("merchant/1", "payment/1");
            expect(response).toBeTruthy();
            expect(response).toEqual(responses.paymentMethodWithAdditions);
            expect(response.pix?.allowPayByBank).toBe(false);
            expect(response.associatedPaymentMethods?.[0].enabled).toBe(false);
            expect(requestScope.isDone()).toBe(true);
        });

        test("lists new payment methods and all eight added error-type values", async () => {
            const requestScope = jsonScope().get("/merchants/merchant%2F1/paymentMethodSettings")
                .query({ pageSize: 10, pageNumber: 2 }).reply(200, responses.paymentMethodsWithAdditions);
            const response = await managementService.PaymentMethodsMerchantLevelApi.getAllPaymentMethods(
                "merchant/1", undefined, undefined, 10, 2);
            expect(response).toBeTruthy();
            expect(response).toEqual(responses.paymentMethodsWithAdditions);
            expect(response.data?.[0]).toBeInstanceOf(management.PaymentMethod);
            expect(requestScope.isDone()).toBe(true);
        });
    });

    describe("Client certificates", () => {
        test("generates a certificate with the CSR body and returns its chain", async () => {
            const requestScope = jsonScope().post("/companies/company%2F1/clientCertificates", {
                apiCredential: "credential-1", certificateSigningRequest: "TEST-ONLY-CERTIFICATE-SIGNING-REQUEST"
            }).reply(201, responses.clientCertificate);
            const response = await managementService.ClientCertificatesCompanyLevelApi.generateClientCertificate(
                "company/1", requests.clientCertificateRequest);
            expect(response).toBeTruthy();
            expect(response).toBeInstanceOf(management.ClientCertificateWithChain);
            expect(response).toEqual(responses.clientCertificate);
            expect(requestScope.isDone()).toBe(true);
        });

        test.each([responses.certificateSearchResponse, { data: [] }])("lists certificates: %j", async body => {
            const requestScope = jsonScope().get("/companies/company%2F1/clientCertificates")
                .query({}).reply(200, body);
            const response = await managementService.ClientCertificatesCompanyLevelApi.listClientCertificates("company/1");
            expect(response).toBeTruthy();
            expect(response).toBeInstanceOf(management.CertificateSearchResponse);
            expect(response).toEqual(body);
            if (response.data.length) expect(response.data[0]).toBeInstanceOf(management.ClientCertificateWithChain);
            expect(requestScope.isDone()).toBe(true);
        });

        test("preserves an RFC-7807 error as an HttpClientException", async () => {
            const requestScope = jsonScope().post("/companies/company%2F1/clientCertificates")
                .reply(422, responses.defaultErrorResponse);
            await expect(managementService.ClientCertificatesCompanyLevelApi.generateClientCertificate(
                "company/1", requests.clientCertificateRequest)).rejects.toMatchObject({
                name: "HttpClientException", statusCode: 422, responseBody: JSON.stringify(responses.defaultErrorResponse)
            });
            expect(requestScope.isDone()).toBe(true);
        });
    });

    describe("Terminal themes", () => {
        const ownerId = "owner/1";
        const themeId = "theme/1";
        const themeScopes = [
            { level: "company", path: "/companies/owner%2F1/terminalThemes", getApi: () => {
                const api = managementService.TerminalThemesCompanyLevelApi;
                return {
                    create: api.createTerminalThemeForCompany.bind(api), get: api.getTerminalThemeByIdForCompany.bind(api),
                    list: api.listTerminalThemesForCompany.bind(api), update: api.updateTerminalThemeForCompany.bind(api),
                    remove: api.deleteTerminalThemeForCompany.bind(api), apply: api.applyTerminalThemeForCompany.bind(api),
                    unapply: api.unapplyTerminalThemeForCompany.bind(api), addAsset: api.addTerminalThemeAssetForCompany.bind(api),
                    replaceAsset: api.editTerminalThemeAssetForCompany.bind(api), removeAsset: api.deleteTerminalThemeAssetForCompany.bind(api)
                };
            } },
            { level: "merchant", path: "/merchants/owner%2F1/terminalThemes", getApi: () => {
                const api = managementService.TerminalThemesMerchantLevelApi;
                return {
                    create: api.createTerminalThemeForMerchant.bind(api), get: api.getTerminalThemeByIdForMerchant.bind(api),
                    list: api.listTerminalThemesForMerchant.bind(api), update: api.updateTerminalThemeForMerchant.bind(api),
                    remove: api.deleteTerminalThemeForMerchant.bind(api), apply: api.applyTerminalThemeForMerchant.bind(api),
                    unapply: api.unapplyTerminalThemeForMerchant.bind(api), addAsset: api.addTerminalThemeAssetForMerchant.bind(api),
                    replaceAsset: api.editTerminalThemeAssetForMerchant.bind(api), removeAsset: api.deleteTerminalThemeAssetForMerchant.bind(api)
                };
            } }
        ];

        describe.each(themeScopes)("$level level", ({ path, getApi }) => {
            const themePath = `${path}/theme%2F1`;

            test("creates a theme", async () => {
                const requestScope = jsonScope().post(path, { mode: "dark", name: "Night theme" })
                    .reply(201, responses.createThemeResponse);
                const response = await getApi().create(ownerId, requests.createThemeRequest);
                expect(response).toBeTruthy();
                expect(response).toBeInstanceOf(management.CreateThemeResponse);
                expect(response).toEqual(responses.createThemeResponse);
                expect(requestScope.isDone()).toBe(true);
            });

            test("retrieves a theme with concrete nested assets", async () => {
                const requestScope = jsonScope().get(themePath).reply(200, responses.themeWithAssets);
                const response = await getApi().get(ownerId, themeId);
                expect(response).toBeTruthy();
                expect(response).toBeInstanceOf(management.ThemeWithAssetDetails);
                expect(response.assets[0]).toBeInstanceOf(management.ThemeAsset);
                expect(response).toEqual(responses.themeWithAssets);
                expect(requestScope.isDone()).toBe(true);
            });

            test("lists themes with pagination and an escaped search term", async () => {
                const requestScope = jsonScope().get(path).query({ pageSize: 3, page: 2, search: "Night & light" })
                    .reply(200, responses.listThemesResponse);
                const response = await getApi().list(ownerId, 3, 2, "Night & light");
                expect(response).toBeTruthy();
                expect(response).toBeInstanceOf(management.ListThemesResponse);
                expect(response.data[0]).toBeInstanceOf(management.ThemeSummary);
                expect(response).toEqual(responses.listThemesResponse);
                expect(requestScope.isDone()).toBe(true);
            });

            test("omits absent list filters and preserves an empty last page", async () => {
                const requestScope = jsonScope().get(path).query({}).reply(200, { data: [], hasNextPage: false });
                const response = await getApi().list(ownerId);
                expect(response).toBeTruthy();
                expect(response).toEqual({ data: [], hasNextPage: false });
                expect(requestScope.isDone()).toBe(true);
            });

            test("updates mode and retains an empty name", async () => {
                const requestScope = jsonScope().patch(themePath, { mode: "light", name: "" })
                    .reply(200, responses.updateThemeResponse);
                const response = await getApi().update(ownerId, themeId, requests.themeUpdateRequest);
                expect(response).toBeTruthy();
                expect(response).toBeInstanceOf(management.UpdateThemeResponse);
                expect(response).toEqual(responses.updateThemeResponse);
                expect(requestScope.isDone()).toBe(true);
            });

            test.each(["Renamed theme", null, undefined])("serializes an update name of %j", async name => {
                const requestScope = jsonScope().patch(themePath, name === undefined ? {} : { name })
                    .reply(200, responses.updateThemeResponse);
                const response = await getApi().update(ownerId, themeId, { name });
                expect(response).toEqual(responses.updateThemeResponse);
                expect(requestScope.isDone()).toBe(true);
            });

            test("deletes a theme without a body", async () => {
                const requestScope = jsonScope().delete(themePath, "").reply(204);
                await expect(getApi().remove(ownerId, themeId)).resolves.toBeUndefined();
                expect(requestScope.isDone()).toBe(true);
            });

            test("applies a theme without a body", async () => {
                const requestScope = jsonScope().post(`${themePath}/apply`, "").reply(200);
                await expect(getApi().apply(ownerId, themeId)).resolves.toBeUndefined();
                expect(requestScope.isDone()).toBe(true);
            });

            test("unapplies a theme without a body", async () => {
                const requestScope = jsonScope().post(`${path}/unapply`, "").reply(200);
                await expect(getApi().unapply(ownerId)).resolves.toBeUndefined();
                expect(requestScope.isDone()).toBe(true);
            });

            test("deletes the asset selected by type and model", async () => {
                const requestScope = jsonScope().delete(`${themePath}/assets`, "")
                    .query({ type: "homeScreen", model: "AMS1" }).reply(204);
                await expect(getApi().removeAsset(ownerId, themeId, "homeScreen", "AMS1")).resolves.toBeUndefined();
                expect(requestScope.isDone()).toBe(true);
            });

            test.each(["addAsset", "replaceAsset"] as const)("%s sends unchanged binary multipart data", async operation => {
                const fileBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0xff, 0x80]);
                let requestBody = Buffer.alloc(0);
                let contentType = "";
                let contentLength = "";
                const uploadPath = `${themePath}/assets${operation === "replaceAsset" ? "/replace" : ""}`;
                const requestScope = nock("https://management-test.adyen.com/v3", {
                    reqheaders: { "x-api-key": client.config.apiKey as string, "x-custom-header": "theme-upload" }
                }).post(uploadPath, body => {
                    // Nock represents non-UTF-8 request buffers as hex strings.
                    requestBody = Buffer.isBuffer(body) ? body : Buffer.from(body, /^[0-9a-f]+$/i.test(body) ? "hex" : "utf8");
                    return true;
                }).query({ type: "homeScreen", model: "AMS1" }).reply(function () {
                    contentType = String(this.req.headers["content-type"]);
                    contentLength = String(this.req.headers["content-length"]);
                    return [operation === "addAsset" ? 201 : 200, responses.themeAsset];
                });

                const response = await getApi()[operation](ownerId, themeId, { data: fileBytes, name: "theme.png" },
                    "homeScreen", "AMS1", { headers: { "X-Custom-Header": "theme-upload" } });

                expect(response).toBeTruthy();
                expect(response).toBeInstanceOf(management.ThemeAsset);
                expect(response).toEqual(responses.themeAsset);
                expect(contentType).toMatch(/^multipart\/form-data; boundary=/);
                expect(Number(contentLength)).toBe(requestBody.length);
                const boundary = contentType.match(/boundary=(.+)$/)?.[1];
                expect(boundary).toBeDefined();
                expect(requestBody.includes(Buffer.from(`--${boundary}\r\n`))).toBe(true);
                expect(requestBody.includes(Buffer.from("name=\"file\"; filename=\"theme.png\""))).toBe(true);
                const start = requestBody.indexOf(Buffer.from("\r\n\r\n")) + 4;
                const end = requestBody.indexOf(Buffer.from(`\r\n--${boundary}--`), start);
                expect(end).toBeGreaterThan(start);
                expect(requestBody.subarray(start, end)).toEqual(fileBytes);
                expect(requestScope.isDone()).toBe(true);
            });

            test.each(["addAsset", "replaceAsset"] as const)("%s rejects missing and null files", async operation => {
                for (const file of [undefined, null]) {
                    // @ts-expect-error Exercise JavaScript callers that violate the required-file signature.
                    const response = getApi()[operation](ownerId, themeId, file, "homeScreen", "AMS1");
                    await expect(response).rejects.toThrow("Required parameter file was null or undefined");
                }
                expect(nock.isDone()).toBe(true);
            });

            test("preserves HTTP error status and response data", async () => {
                const requestScope = jsonScope().get(themePath).reply(422, responses.defaultErrorResponse);
                await expect(getApi().get(ownerId, themeId)).rejects.toMatchObject({
                    name: "HttpClientException", statusCode: 422, responseBody: JSON.stringify(responses.defaultErrorResponse)
                });
                expect(requestScope.isDone()).toBe(true);
            });
        });

        describe.each([
            { level: "store", path: "/stores/owner%2F1/terminalThemes", getApi: () => {
                const api = managementService.TerminalThemesStoreLevelApi;
                return { apply: api.applyTerminalThemeForStore.bind(api), unapply: api.unapplyTerminalThemeForStore.bind(api) };
            } },
            { level: "terminal", path: "/terminals/owner%2F1/terminalThemes", getApi: () => {
                const api = managementService.TerminalThemesTerminalLevelApi;
                return { apply: api.applyTerminalThemeForTerminal.bind(api), unapply: api.unapplyTerminalThemeForTerminal.bind(api) };
            } }
        ])("$level level", ({ path, getApi }) => {
            test("applies a theme without a body", async () => {
                const requestScope = jsonScope().post(`${path}/theme%2F1/apply`, "").reply(200);
                await expect(getApi().apply(ownerId, themeId)).resolves.toBeUndefined();
                expect(requestScope.isDone()).toBe(true);
            });

            test("unapplies a theme without a body", async () => {
                const requestScope = jsonScope().post(`${path}/unapply`, "").reply(200);
                await expect(getApi().unapply(ownerId)).resolves.toBeUndefined();
                expect(requestScope.isDone()).toBe(true);
            });

            test("preserves HTTP error status and response data", async () => {
                const requestScope = jsonScope().post(`${path}/theme%2F1/apply`, "").reply(422, responses.defaultErrorResponse);
                await expect(getApi().apply(ownerId, themeId)).rejects.toMatchObject({
                    name: "HttpClientException", statusCode: 422, responseBody: JSON.stringify(responses.defaultErrorResponse)
                });
                expect(requestScope.isDone()).toBe(true);
            });
        });
    });

    describe("MerchantAccount", (): void => {
        it("should support GET /merchants", async (): Promise<void> => {
            scope.get("/merchants?pageNumber=1&pageSize=1")
                .reply(200, responses.listMerchantResponse);

            const response:  management.ListMerchantResponse = await managementService.AccountMerchantLevelApi.listMerchantAccounts(1,1);

            expect(response).toBeTruthy();
        });

        it("should support POST /merchants", async (): Promise<void> => {
            scope.post("/merchants")
                .reply(200, responses.createMerchantResponse);

            const response:  management.CreateMerchantResponse = await managementService.AccountMerchantLevelApi.createMerchantAccount(requests.createMerchantRequest);

            expect(response).toBeTruthy();
        });

        it("should support GET /merchants/{merchantId}", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}`)
                .reply(200, responses.merchant);

            const response:  management.Merchant = await managementService.AccountMerchantLevelApi.getMerchantAccount(merchantId);

            expect(response).toBeTruthy();
        });

        it("should support POST /merchants/{merchantId}/activate", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/activate`)
                .reply(200, responses.requestActivationResponse);

            const response:  management.RequestActivationResponse = await managementService.AccountMerchantLevelApi.requestToActivateMerchantAccount(merchantId);

            expect(response).toBeTruthy();
        });
    });

    describe("MerchantAllowedOrigins", (): void => {
        it("should support GET /merchants/{merchantId}/apiCredentials/{apiCredentialId}/allowedOrigins", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/apiCredentials/${apiCredentialId}/allowedOrigins`)
                .reply(200, responses.allowedOriginsResponse);

            const response:  management.AllowedOriginsResponse = await managementService.AllowedOriginsMerchantLevelApi.listAllowedOrigins(merchantId, apiCredentialId);

            expect(response).toBeTruthy();
        });

        it("should support POST /merchants/{merchantId}/apiCredentials/{apiCredentialId}/allowedOrigins", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/apiCredentials/${apiCredentialId}/allowedOrigins`)
                .reply(200, responses.allowedOrigin);

            const response:  management.AllowedOrigin = await managementService.AllowedOriginsMerchantLevelApi.createAllowedOrigin(merchantId, apiCredentialId, requests.allowedOrigin);

            expect(response).toBeTruthy();
        });

        it("should support DELETE /merchants/{merchantId}/apiCredentials/{apiCredentialId}/allowedOrigins/{originId}", async (): Promise<void> => {
            scope.delete(`/merchants/${merchantId}/apiCredentials/${apiCredentialId}/allowedOrigins/${originId}`)
                .reply(204);

            await managementService.AllowedOriginsMerchantLevelApi.deleteAllowedOrigin(merchantId, apiCredentialId, originId);
        });

        it("should support GET /merchants/{merchantId}/apiCredentials/{apiCredentialId}/allowedOrigins/{originId}", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/apiCredentials/${apiCredentialId}/allowedOrigins/${originId}`)
                .reply(200, responses.allowedOrigin);

            const response:  management.AllowedOrigin = await managementService.AllowedOriginsMerchantLevelApi.getAllowedOrigin(merchantId, apiCredentialId, originId);

            expect(response).toBeTruthy();
        });
    });

    describe("MerchantApiCredentials", (): void => {
        it("should support GET /merchants/{merchantId}/apiCredentials", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/apiCredentials?pageNumber=1&pageSize=1`)
                .reply(200, responses.listMerchantApiCredentialsResponse);

            const response:  management.ListMerchantApiCredentialsResponse = await managementService.APICredentialsMerchantLevelApi.listApiCredentials(merchantId, 1,1,);

            expect(response).toBeTruthy();
        });

        it("should support POST /merchants/{merchantId}/apiCredentials", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/apiCredentials`)
                .reply(200, responses.createApiCredentialResponse);

            const response:  management.CreateApiCredentialResponse = await managementService.APICredentialsMerchantLevelApi.createApiCredential(merchantId, requests.createMerchantApiCredentialRequest);

            expect(response).toBeTruthy();
        });

        it("should support GET /merchants/{merchantId}/apiCredentials/{apiCredentialId}", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/apiCredentials/${apiCredentialId}`)
                .reply(200, responses.apiCredential);

            const response:  management.ApiCredential = await managementService.APICredentialsMerchantLevelApi.getApiCredential(merchantId, apiCredentialId);

            expect(response).toBeTruthy();
        });

        it("should support PATCH /merchants/{merchantId}/apiCredentials/{apiCredentialId}", async (): Promise<void> => {
            scope.patch(`/merchants/${merchantId}/apiCredentials/${apiCredentialId}`)
                .reply(200, responses.apiCredential);

            const response:  management.ApiCredential = await managementService.APICredentialsMerchantLevelApi.updateApiCredential(merchantId, apiCredentialId, requests.updateMerchantApiCredentialRequest);

            expect(response).toBeTruthy();
        });
    });

    describe("MerchantApiKey", (): void => {
        it("should support POST /merchants/{merchantId}/apiCredentials/{apiCredentialId}/generateApiKey", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/apiCredentials/${apiCredentialId}/generateApiKey`)
                .reply(200, responses.generateApiKeyResponse);

            const response:  management.GenerateApiKeyResponse = await managementService.APIKeyMerchantLevelApi.generateNewApiKey(merchantId, apiCredentialId);

            expect(response).toBeTruthy();
        });
    });

    describe("MerchantClientKey", (): void => {
        it("should support POST /merchants/{merchantId}/apiCredentials/{apiCredentialId}/generateClientKey", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/apiCredentials/${apiCredentialId}/generateClientKey`)
                .reply(200, responses.generateClientKeyResponse);

            const response:  management.GenerateClientKeyResponse = await managementService.ClientKeyMerchantLevelApi.generateNewClientKey(merchantId, apiCredentialId);

            expect(response).toBeTruthy();
        });
    });

    describe("MerchantPaymentMethods", (): void => {
        it("should support GET /merchants/{merchantId}/paymentMethodSettings", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/paymentMethodSettings?storeId=1&businessLineId=1&pageNumber=1&pageSize=1`)
                .reply(200, responses.paymentMethodResponse);

            const response:  management.PaymentMethodResponse = await managementService.PaymentMethodsMerchantLevelApi.getAllPaymentMethods(merchantId,"1","1",1,1);
            expect(response).toBeTruthy();
        });

        it("should support POST /merchants/{merchantId}/paymentMethodSettings", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/paymentMethodSettings`)
                .reply(200, responses.paymentMethod);

            const response:  management.PaymentMethod = await managementService.PaymentMethodsMerchantLevelApi.requestPaymentMethod(merchantId, {
                ...requests.paymentMethodSetupInfo,
                type:  management.PaymentMethodSetupInfo.TypeEnum.Ideal
            });

            expect(response).toBeTruthy();
        });

        test.each([
            ["accel", management.PaymentMethodSetupInfo.TypeEnum.Accel],
            ["nyce", management.PaymentMethodSetupInfo.TypeEnum.Nyce],
            ["pulse", management.PaymentMethodSetupInfo.TypeEnum.Pulse],
            ["star", management.PaymentMethodSetupInfo.TypeEnum.Star]
        ])("should support POST /merchants/{merchantId}/paymentMethodSettings for %s with and without processingType", async (key, type): Promise<void> => {
            scope = jsonScope();
            const values = [undefined, management.AccelInfo.ProcessingTypeEnum.Pos,
                management.AccelInfo.ProcessingTypeEnum.Billpay, management.AccelInfo.ProcessingTypeEnum.Ecom];
            for (const processingType of values) {
                const nested = processingType === undefined ? {} : { processingType };
                const request: management.PaymentMethodSetupInfo = { type, [key]: nested };
                const expected = { type, [key]: processingType === undefined ? {} : { processingType: String(processingType) } };
                scope.post(`/merchants/${merchantId}/paymentMethodSettings`, expected).reply(200, { id: paymentMethodId, type });

                const response: management.PaymentMethod = await managementService.PaymentMethodsMerchantLevelApi.requestPaymentMethod(merchantId, request);

                expect(response).toBeTruthy();
                expect(response.id).toBe(paymentMethodId);
                expect(response.type).toBe(type);
            }
            expect(scope.isDone()).toBe(true);
        });

        it("should support GET /merchants/{merchantId}/paymentMethodSettings/{paymentMethodId}", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/paymentMethodSettings/${paymentMethodId}`)
                .reply(200, responses.paymentMethod);

            const response:  management.PaymentMethod = await managementService.PaymentMethodsMerchantLevelApi.getPaymentMethodDetails(merchantId, paymentMethodId);

            expect(response).toBeTruthy();
        });

        it("should support PATCH /merchants/{merchantId}/paymentMethodSettings/{paymentMethodId}", async (): Promise<void> => {
            scope.patch(`/merchants/${merchantId}/paymentMethodSettings/${paymentMethodId}`)
                .reply(200, responses.paymentMethod);

            const response:  management.PaymentMethod = await managementService.PaymentMethodsMerchantLevelApi.updatePaymentMethod(merchantId, paymentMethodId, requests.updatePaymentMethodInfo);

            expect(response).toBeTruthy();
        });
    });

    describe("MerchantPayoutSettings", (): void => {
        it("should support GET /merchants/{merchantId}/payoutSettings", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/payoutSettings`)
                .reply(200, responses.payoutSettingsResponse);

            const response:  management.PayoutSettingsResponse = await managementService.PayoutSettingsMerchantLevelApi.listPayoutSettings(merchantId);

            expect(response).toBeTruthy();
        });

        it("should support POST /merchants/{merchantId}/payoutSettings", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/payoutSettings`)
                .reply(200, responses.payoutSettings);

            const response:  management.PayoutSettings = await managementService.PayoutSettingsMerchantLevelApi.addPayoutSetting(merchantId, requests.payoutSettingsRequest);

            expect(response).toBeTruthy();
        });

        it("should support DELETE /merchants/{merchantId}/payoutSettings/{payoutSettingsId}", async (): Promise<void> => {
            scope.delete(`/merchants/${merchantId}/payoutSettings/${payoutSettingsId}`)
                .reply(200);

            await managementService.PayoutSettingsMerchantLevelApi.deletePayoutSetting(merchantId, payoutSettingsId);
        });

        it("should support GET /merchants/{merchantId}/payoutSettings/{payoutSettingsId}", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/payoutSettings/${payoutSettingsId}`)
                .reply(200, responses.payoutSettings);

            const response:  management.PayoutSettings = await managementService.PayoutSettingsMerchantLevelApi.getPayoutSetting(merchantId, payoutSettingsId);

            expect(response).toBeTruthy();
        });

        it("should support PATCH /merchants/{merchantId}/payoutSettings/{payoutSettingsId}", async (): Promise<void> => {
            scope.patch(`/merchants/${merchantId}/payoutSettings/${payoutSettingsId}`)
                .reply(200, responses.payoutSettings);

            const response:  management.PayoutSettings = await managementService.PayoutSettingsMerchantLevelApi.updatePayoutSetting(merchantId, payoutSettingsId, requests.updatePayoutSettingsRequest);

            expect(response).toBeTruthy();
        });
    });

    describe("MerchantTerminalOrders", (): void => {
        it("should support GET /merchants/{merchantId}/billingEntities", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/billingEntities?name=bill`)
                .reply(200, responses.billingEntitiesResponse);

            const response:  management.BillingEntitiesResponse = await managementService.TerminalOrdersMerchantLevelApi.listBillingEntities(merchantId, "bill");

            expect(response).toBeTruthy();
        });

        it("should support GET /merchants/{merchantId}/shippingLocations", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/shippingLocations?name=1&offset=1&limit=1`)
                .reply(200, responses.shippingLocationsResponse);

            const response:  management.ShippingLocationsResponse = await managementService.TerminalOrdersMerchantLevelApi.listShippingLocations(merchantId, "1", 1, 1);
            expect(response).toBeTruthy();
        });

        it("should support POST /merchants/{merchantId}/shippingLocations", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/shippingLocations`)
                .reply(200, responses.shippingLocation);

            const response:  management.ShippingLocation = await managementService.TerminalOrdersMerchantLevelApi.createShippingLocation(merchantId, requests.shippingLocation);

            expect(response).toBeTruthy();
        });

        it("should support GET /merchants/{merchantId}/terminalModels", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/terminalModels`)
                .reply(200, responses.terminalModelsResponse);

            const response:  management.TerminalModelsResponse = await managementService.TerminalOrdersMerchantLevelApi.listTerminalModels(merchantId);

            expect(response).toBeTruthy();
        });

        it("should support GET /merchants/{merchantId}/terminalOrders", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/terminalOrders?customerOrderReference=1&status=1&offset=1&limit=1`)
                .reply(200, responses.terminalOrdersResponse);

            const response:  management.TerminalOrdersResponse = await managementService.TerminalOrdersMerchantLevelApi.listOrders(merchantId, undefined, undefined, undefined, undefined, {
                params: {
                    "customerOrderReference": "1",
                    "status": "1",
                    "offset": "1",
                    "limit": "1"
                }
            });

            expect(response).toBeTruthy();
        });

        it("should support POST /merchants/{merchantId}/terminalOrders", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/terminalOrders`)
                .reply(200, responses.terminalOrder);

            const response:  management.TerminalOrder = await managementService.TerminalOrdersMerchantLevelApi.createOrder(merchantId, requests.terminalOrderRequest);

            expect(response).toBeTruthy();
        });

        it("should support GET /merchants/{merchantId}/terminalOrders/{orderId}", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/terminalOrders/${orderId}`)
                .reply(200, responses.terminalOrder);

            const response:  management.TerminalOrder = await managementService.TerminalOrdersMerchantLevelApi.getOrder(merchantId, orderId);

            expect(response).toBeTruthy();
        });

        it("should support PATCH /merchants/{merchantId}/terminalOrders/{orderId}", async (): Promise<void> => {
            scope.patch(`/merchants/${merchantId}/terminalOrders/${orderId}`)
                .reply(200, responses.terminalOrder);

            const response:  management.TerminalOrder = await managementService.TerminalOrdersMerchantLevelApi.updateOrder(merchantId, orderId, requests.terminalOrderRequest);

            expect(response).toBeTruthy();
        });

        it("should support POST /merchants/{merchantId}/terminalOrders/{orderId}/cancel", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/terminalOrders/${orderId}/cancel`)
                .reply(200, responses.terminalOrder);

            const response:  management.TerminalOrder = await managementService.TerminalOrdersMerchantLevelApi.cancelOrder(merchantId, orderId);

            expect(response).toBeTruthy();
        });

        it("should support GET /merchants/{merchantId}/terminalProducts", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/terminalProducts?country=1&terminalModelId=1&offset=1&limit=1`)
                .reply(200, responses.terminalProductsResponse);

            const response:  management.TerminalProductsResponse = await managementService.TerminalOrdersMerchantLevelApi.listTerminalProducts(merchantId, "1", "1", 1, 1);
            expect(response).toBeTruthy();
        });
    });

    describe("MerchantTerminalSettings", (): void => {
        it("should support GET /merchants/{merchantId}/terminalLogos", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/terminalLogos?model=1`)
                .reply(200, responses.logo);

            const response:  management.Logo = await managementService.TerminalSettingsMerchantLevelApi.getTerminalLogo(merchantId, "1");

            expect(response).toBeTruthy();
        });

        it("should support PATCH /merchants/{merchantId}/terminalLogos", async (): Promise<void> => {
            scope.patch(`/merchants/${merchantId}/terminalLogos?model=1`)
                .reply(200, responses.logo);

            const response:  management.Logo = await managementService.TerminalSettingsMerchantLevelApi.updateTerminalLogo(merchantId, requests.logo, "1");
            expect(response).toBeTruthy();
        });

        it("should support GET /merchants/{merchantId}/terminalSettings", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/terminalSettings`)
                .reply(200, responses.terminalSettings);

            const response:  management.TerminalSettings = await managementService.TerminalSettingsMerchantLevelApi.getTerminalSettings(merchantId);

            expect(response).toBeTruthy();
        });

        it("should support PATCH /merchants/{merchantId}/terminalSettings", async (): Promise<void> => {
            scope.patch(`/merchants/${merchantId}/terminalSettings`)
                .reply(200, responses.terminalSettings);

            const response:  management.TerminalSettings = await managementService.TerminalSettingsMerchantLevelApi.updateTerminalSettings(merchantId, requests.terminalSettings);

            expect(response).toBeTruthy();
        });

        it("should send and return the new settings on PATCH /merchants/{merchantId}/terminalSettings", async (): Promise<void> => {
            scope = jsonScope();
            scope.patch(`/merchants/${merchantId}/terminalSettings`, requests.terminalSettings)
                .reply(200, responses.terminalSettings);

            const response: management.TerminalSettings = await managementService.TerminalSettingsMerchantLevelApi.updateTerminalSettings(merchantId, requests.terminalSettings);

            expect(response).toBeTruthy();
            expect(JSON.parse(JSON.stringify(response))).toEqual(responses.terminalSettings);
            expect(scope.isDone()).toBe(true);
        });
    });

    describe("TerminalSettings at company, store and terminal level", (): void => {
        test.each([
            ["company", "/companies/companyId/terminalSettings"],
            ["store", "/stores/storeId/terminalSettings"],
            ["terminal", "/terminals/terminalId/terminalSettings"]
        ])("should support PATCH terminal settings at %s level (%s)", async (level, path): Promise<void> => {
            scope = jsonScope();
            scope.patch(path, requests.terminalSettings).reply(200, responses.terminalSettings);

            let response: management.TerminalSettings;
            if (level === "company") {
                response = await managementService.TerminalSettingsCompanyLevelApi.updateTerminalSettings("companyId", requests.terminalSettings);
            } else if (level === "store") {
                response = await managementService.TerminalSettingsStoreLevelApi.updateTerminalSettingsByStoreId("storeId", requests.terminalSettings);
            } else {
                response = await managementService.TerminalSettingsTerminalLevelApi.updateTerminalSettings("terminalId", requests.terminalSettings);
            }

            expect(response).toBeTruthy();
            expect(JSON.parse(JSON.stringify(response))).toEqual(responses.terminalSettings);
            expect(scope.isDone()).toBe(true);
        });
    });

    describe("MerchantUsers", (): void => {
        it("should support GET /merchants/{merchantId}/users", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/users?pageNumber=1&pageSize=1`)
                .reply(200, responses.listMerchantUsersResponse);

            const response:  management.ListMerchantUsersResponse = await managementService.UsersMerchantLevelApi.listUsers(merchantId, 1,1,);

            expect(response).toBeTruthy();
        });

        it("should support POST /merchants/{merchantId}/users", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/users`)
                .reply(200, responses.createUserResponse);

            const response:  management.CreateUserResponse = await managementService.UsersMerchantLevelApi.createNewUser(merchantId, requests.createMerchantUserRequest);

            expect(response).toBeTruthy();
        });

        it("should handle proper errors on POST /merchants/{merchantId}/users", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/users`)
                .reply(422, invalidUserCreated422);

            try{
                await managementService.UsersMerchantLevelApi.createNewUser(merchantId, requests.createMerchantUserRequestInvalidEmail);
            } catch (error) {
                expect(error instanceof HttpClientException).toBeTruthy();
                if(error instanceof HttpClientException) {
                    expect(error.statusCode).toBe(422);
                    expect(error.responseBody).toBeTruthy();
                    expect(error.errorCode).toBe("31_007");
                    // check apiError
                    expect(error.apiError).toBeTruthy();
                    expect(error.apiError?.errorCode).toBe("31_007");
                    expect(error.apiError?.title).toBe("Invalid user information provided.");
                    expect(error.apiError?.type).toBe("https://docs.adyen.com/errors/validation");
                    expect(error.apiError?.invalidFields).toBeTruthy();
                    expect(error.apiError?.invalidFields?.length).toBe(1);                    
                } else {
                    fail("Error did not contain the expected data");
                }
            }
        });

        it("should support GET /merchants/{merchantId}/users/{userId}", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/users/${userId}`)
                .reply(200, responses.user);

            const response:  management.User = await managementService.UsersMerchantLevelApi.getUserDetails(merchantId, userId);

            expect(response).toBeTruthy();
        });

        it("should support PATCH /merchants/{merchantId}/users/{userId}", async (): Promise<void> => {
            scope.patch(`/merchants/${merchantId}/users/${userId}`)
                .reply(200, responses.user);

            const response:  management.User = await managementService.UsersMerchantLevelApi.updateUser(merchantId, userId, requests.updateMerchantUserRequest);

            expect(response).toBeTruthy();
        });
    });

    describe("MerchantWebhooks", (): void => {
        it("should support GET /merchants/{merchantId}/webhooks", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/webhooks?pageNumber=1&pageSize=1`)
                .reply(200, responses.listWebhooksResponse);

            const response:  management.ListWebhooksResponse = await managementService.WebhooksMerchantLevelApi.listAllWebhooks(merchantId, 1,1,);
            expect(response).toBeTruthy();
        });

        it("should support POST /merchants/{merchantId}/webhooks", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/webhooks`)
                .reply(200, responses.webhook);

            const response:  management.Webhook = await managementService.WebhooksMerchantLevelApi.setUpWebhook(merchantId, {
                ...requests.createMerchantWebhookRequest,
                communicationFormat:  management.CreateMerchantWebhookRequest.CommunicationFormatEnum.Json,
                networkType:  management.CreateMerchantWebhookRequest.NetworkTypeEnum.Public,
                encryptionProtocol:  management.CreateMerchantWebhookRequest.EncryptionProtocolEnum.Tlsv12
            });

            expect(response).toBeTruthy();
        });

        it("should support DELETE /merchants/{merchantId}/webhooks/{webhookId}", async (): Promise<void> => {
            scope.delete(`/merchants/${merchantId}/webhooks/${webhookId}`)
                .reply(204);

            await managementService.WebhooksMerchantLevelApi.removeWebhook(merchantId, webhookId);
        });

        it("should support GET /merchants/{merchantId}/webhooks/{webhookId}", async (): Promise<void> => {
            scope.get(`/merchants/${merchantId}/webhooks/${webhookId}`)
                .reply(200, responses.webhook);

            const response:  management.Webhook = await managementService.WebhooksMerchantLevelApi.getWebhook(merchantId, webhookId);

            expect(response).toBeTruthy();
        });

        it("should support PATCH /merchants/{merchantId}/webhooks/{webhookId}", async (): Promise<void> => {
            scope.patch(`/merchants/${merchantId}/webhooks/${webhookId}`)
                .reply(200, responses.webhook);

            const response:  management.Webhook = await managementService.WebhooksMerchantLevelApi.updateWebhook(merchantId, webhookId, {
                ...requests.updateMerchantWebhookRequest,
                communicationFormat:  management.CreateMerchantWebhookRequest.CommunicationFormatEnum.Soap,
                networkType:  management.CreateMerchantWebhookRequest.NetworkTypeEnum.Local,
                encryptionProtocol:  management.CreateMerchantWebhookRequest.EncryptionProtocolEnum.Tlsv13
            });

            expect(response).toBeTruthy();
        });

        it("should support POST /merchants/{merchantId}/webhooks/{webhookId}/generateHmac", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/webhooks/${webhookId}/generateHmac`)
                .reply(200, responses.generateHmacKeyResponse);

            const response:  management.GenerateHmacKeyResponse = await managementService.WebhooksMerchantLevelApi.generateHmacKey(merchantId, webhookId);

            expect(response).toBeTruthy();
        });

        it("should support POST /merchants/{merchantId}/webhooks/{webhookId}/test", async (): Promise<void> => {
            scope.post(`/merchants/${merchantId}/webhooks/${webhookId}/test`)
                .reply(200, responses.testWebhookResponse);

            const testWebhookRequest:  management.TestWebhookRequest = {
                "notification": {
                    "amount": {
                        "currency": "string",
                        "value": 0
                    },
                    "eventCode": "string",
                    "eventDate": new Date(2022, 6, 15),
                    "merchantReference": "string",
                    "paymentMethod": "string",
                    "reason": "string",
                    "success": false
                },
                "types": ["string"]
            };
            const response:  management.TestWebhookResponse = await managementService.WebhooksMerchantLevelApi.testWebhook(merchantId, webhookId, testWebhookRequest);

            expect(response).toBeTruthy();
        });
    });

    describe("CompanyUsers", (): void => {
        const companyId = "company 1";
        it("should support POST /companies/{companyId}/users with accountAccess", async (): Promise<void> => {
            scope = jsonScope();
            scope.post("/companies/company%201/users", requests.createCompanyUserRequest)
                .reply(200, responses.companyUser);

            const response: management.CreateCompanyUserResponse = await managementService.UsersCompanyLevelApi.createNewUser(companyId, requests.createCompanyUserRequest);

            expect(response).toBeTruthy();
            expect(response.id).toBe(userId);
            expect(response.accountAccess).toEqual(responses.companyUser.accountAccess);
            expect(scope.isDone()).toBe(true);
        });

        it("should handle proper errors on POST /companies/{companyId}/users", async (): Promise<void> => {
            scope.post("/companies/company%201/users").reply(422, invalidUserCreated422);

            try {
                await managementService.UsersCompanyLevelApi.createNewUser(companyId, requests.createCompanyUserRequest);
                fail("No exception was thrown");
            } catch (error) {
                expect(error instanceof HttpClientException).toBeTruthy();
                if (error instanceof HttpClientException) {
                    expect(error.statusCode).toBe(422);
                    expect(error.errorCode).toBe("31_007");
                } else {
                    fail("Error did not contain the expected data");
                }
            }
        });

        it("should support PATCH /companies/{companyId}/users/{userId} with accountAccess", async (): Promise<void> => {
            scope = jsonScope();
            scope.patch(`/companies/company%201/users/${userId}`, { accountAccess: responses.companyUser.accountAccess })
                .reply(200, responses.companyUser);

            const response: management.CompanyUser = await managementService.UsersCompanyLevelApi.updateUserDetails(companyId, userId, {
                accountAccess: requests.createCompanyUserRequest.accountAccess
            });

            expect(response).toBeTruthy();
            expect(response.accountAccess).toEqual(responses.companyUser.accountAccess);
            expect(scope.isDone()).toBe(true);
        });

        it("should support GET /companies/{companyId}/users/{userId} with accountAccess", async (): Promise<void> => {
            scope = jsonScope();
            scope.get(`/companies/company%201/users/${userId}`).reply(200, responses.companyUser);

            const response: management.CompanyUser = await managementService.UsersCompanyLevelApi.getUserDetails(companyId, userId);

            expect(response).toBeTruthy();
            expect(response.accountAccess).toEqual(responses.companyUser.accountAccess);
            expect(scope.isDone()).toBe(true);
        });
    });

    describe("Stores", (): void => {
        it("should support POST /merchants/{merchantId}/stores with Japanese localized information", async (): Promise<void> => {
            scope = jsonScope();
            scope.post(`/merchants/${merchantId}/stores`, {
                ...requests.createStoreRequest,
                localizedInformation: responses.store.localizedInformation
            }).reply(200, responses.store);

            const response: management.Store = await managementService.AccountStoreLevelApi.createStoreByMerchantId(merchantId, requests.createStoreRequest);

            expect(response).toBeTruthy();
            expect(response.localizedInformation?.localStoreName).toEqual(responses.store.localizedInformation.localStoreName);
            expect(response.localizedInformation?.localizedAddress?.map(address => address.fields)).toEqual(
                responses.store.localizedInformation.localizedAddress.map(address => address.fields));
            expect(response.localizedInformation?.localizedAddress?.[0]).toBeInstanceOf(management.JapaneseLocalizedAddress);
            expect(response.localizedInformation?.localizedAddress?.[1]).toBeInstanceOf(management.JapaneseLocalizedAddress);
            expect(scope.isDone()).toBe(true);
        });
    });

    describe("SplitConfigurations", (): void => {
        const ruleConditions = { currency: "EUR", fundingSource: "credit", paymentMethod: "visa", shopperInteraction: "POS" };

        it("should support POST /merchants/{merchantId}/splitConfigurations with DCC and card usage", async (): Promise<void> => {
            scope = jsonScope();
            scope.post(`/merchants/${merchantId}/splitConfigurations`, responses.splitConfiguration)
                .reply(200, responses.splitConfiguration);

            const response: management.SplitConfiguration = await managementService.SplitConfigurationMerchantLevelApi.createSplitConfiguration(merchantId, requests.splitConfiguration);

            expect(response).toBeTruthy();
            expect(response.rules[0].cardUsageType).toBe("commercial");
            expect(response.rules[0].splitLogic.dcc?.accountHolderPercentage).toBe(0);
            expect(scope.isDone()).toBe(true);
        });

        it("should support PATCH /merchants/{merchantId}/splitConfigurations/{splitConfigurationId}/rules/{ruleId} with card usage", async (): Promise<void> => {
            scope = jsonScope();
            scope.patch(`/merchants/${merchantId}/splitConfigurations/splitId/rules/ruleId`, { ...ruleConditions, cardUsageType: "consumer" })
                .reply(200, responses.splitConfiguration);

            const response: management.SplitConfiguration = await managementService.SplitConfigurationMerchantLevelApi.updateSplitConditions(merchantId, "splitId", "ruleId", {
                ...ruleConditions, cardUsageType: management.UpdateSplitConfigurationRuleRequest.CardUsageTypeEnum.Consumer
            });

            expect(response).toBeTruthy();
            expect(scope.isDone()).toBe(true);
        });

        it("should support PATCH /merchants/{merchantId}/splitConfigurations/{splitConfigurationId}/rules/{ruleId}/splitLogic/{splitLogicId} with DCC", async (): Promise<void> => {
            scope = jsonScope();
            const splitLogic = { commission: { fixedAmount: 0 }, dcc: { accountHolderPercentage: 0 } };
            scope.patch(`/merchants/${merchantId}/splitConfigurations/splitId/rules/ruleId/splitLogic/logicId`, splitLogic)
                .reply(200, responses.splitConfiguration);

            const response: management.SplitConfiguration = await managementService.SplitConfigurationMerchantLevelApi.updateSplitLogic(merchantId, "splitId", "ruleId", "logicId", splitLogic);

            expect(response).toBeTruthy();
            expect(response.rules[0].splitLogic.dcc?.accountHolderPercentage).toBe(0);
            expect(scope.isDone()).toBe(true);
        });
    });

    describe("Terminals", (): void => {
        it("should support GET /terminals and return firmware versions", async (): Promise<void> => {
            scope = jsonScope();
            scope.get("/terminals").query({ pageNumber: 1, pageSize: 1 }).reply(200, { data: [responses.terminal] });

            const response: management.ListTerminalsResponse = await managementService.TerminalsTerminalLevelApi.listTerminals(undefined, undefined, undefined, undefined, undefined, undefined, 1, 1);

            expect(response).toBeTruthy();
            expect(response.data?.[0].applicationFirmwareVersion).toBe("1.2.3");
            expect(response.data?.[0].bluetoothFirmwareVersion).toBe("4.5.6");
            expect(scope.isDone()).toBe(true);
        });
    });

    describe("TerminalActions", (): void => {
        it("should support POST /terminals/scheduleActions with concrete action details", async (): Promise<void> => {
            scope = jsonScope();
            const actionDetails = { type: "ReleaseUpdate", updateAtFirstMaintenanceCall: false };
            scope.post("/terminals/scheduleActions", { actionDetails, terminalIds: ["terminalId"] })
                .reply(200, { actionDetails, totalScheduled: 1, totalErrors: 0 });

            const response: management.ScheduleTerminalActionsResponse = await managementService.TerminalActionsTerminalLevelApi.createTerminalAction({
                actionDetails: { type: management.ReleaseUpdateDetails.TypeEnum.ReleaseUpdate, updateAtFirstMaintenanceCall: false },
                terminalIds: ["terminalId"]
            });

            expect(response).toBeTruthy();
            expect(response.actionDetails).toBeInstanceOf(management.ReleaseUpdateDetails);
            expect(response.actionDetails).toMatchObject(actionDetails);
            expect(response.totalScheduled).toBe(1);
            expect(response.totalErrors).toBe(0);
            expect(scope.isDone()).toBe(true);
        });
    });

    describe("AllowedOriginsMerchantLevelApi", (): void => {
        test("Delete an allowed origin", async () => {
            scope.delete("/merchants/foo/apiCredentials/BAR123/allowedOrigins/fishy%20one").reply(204);

            await managementService.AllowedOriginsMerchantLevelApi
                .deleteAllowedOrigin("foo", "BAR123", "fishy one");
        });

        test("Create an allowed origin", async () => {
            const requestBody = {
                "domain": "https://www.eu.mystore.com"
            };
            scope.post("/merchants/YOUR_MERCHANT_ACCOUNT/apiCredentials/YOUR_API_CREDENTIAL/allowedOrigins", requestBody)
                .reply(200, {
                    "id": "YOUR_ALLOWED_ORIGIN",
                    "domain": "https://www.eu.mystore.com",
                    "_links": {
                        "self": {
                            "href": "https://management-test.adyen.com/v1/merchants/YOUR_MERCHANT_ACCOUNT/apiCredentials/YOUR_API_CREDENTIAL/allowedOrigins/YOUR_ALLOWED_ORIGIN"
                        }
                    }
                });

            const response: management.AllowedOrigin = await managementService.AllowedOriginsMerchantLevelApi
                .createAllowedOrigin("YOUR_MERCHANT_ACCOUNT", "YOUR_API_CREDENTIAL", {
                    domain: "https://www.eu.mystore.com",
                });

            expect(response.domain).toEqual("https://www.eu.mystore.com");
        });
    });
});

describe("Management payment method response contracts", () => {
    test.each([
        ["omitted", { id: "payment-1" }],
        ["empty", responses.paymentMethodEmptyResponseInfos],
        ["populated", responses.paymentMethodPopulatedResponseInfos]
    ])("GET payment method details and list map %s response information", async (label, wire) => {
        scope = jsonScope();
        scope.get("/merchants/merchant%2F1/paymentMethodSettings/payment%2F1").reply(200, wire);
        scope.get("/merchants/merchant%2F1/paymentMethodSettings")
            .query({ pageSize: 2, pageNumber: 1 })
            .reply(200, { data: [wire], itemsTotal: 1, pagesTotal: 1 });
        const detail = await managementService.PaymentMethodsMerchantLevelApi.getPaymentMethodDetails("merchant/1", "payment/1");
        const list = await managementService.PaymentMethodsMerchantLevelApi.getAllPaymentMethods("merchant/1", undefined, undefined, 2, 1);
        expect(detail).toBeTruthy();
        expect(detail).toBeInstanceOf(management.PaymentMethod);
        expect(JSON.parse(JSON.stringify(detail))).toEqual(wire);
        expect(list).toBeTruthy();
        expect(list.itemsTotal).toBe(1);
        expect(list.pagesTotal).toBe(1);
        expect(list.data?.[0]).toBeInstanceOf(management.PaymentMethod);
        expect(JSON.parse(JSON.stringify(list.data))).toEqual([wire]);
        if (label === "populated") {
            expect(detail.accel).toBeInstanceOf(management.AccelResponseInfo);
            expect(detail.valuelink).toBeInstanceOf(management.ValuelinkResponseInfo);
            expect(detail.paypal?.directCapture).toBe(false);
        }
        expect(scope.isDone()).toBe(true);
    });

    test.each(["auth", "sale"])("GET payment method details retains %s for all four networks", async networkProcessingMode => {
        scope = jsonScope();
        const wire = { id: "payment-1", accel: { networkProcessingMode }, nyce: { networkProcessingMode },
            pulse: { networkProcessingMode }, star: { networkProcessingMode } };
        scope.get(`/merchants/${merchantId}/paymentMethodSettings/${paymentMethodId}`).reply(200, wire);
        const response = await managementService.PaymentMethodsMerchantLevelApi.getPaymentMethodDetails(merchantId, paymentMethodId);
        expect(response).toBeTruthy();
        expect([response.accel?.networkProcessingMode, response.nyce?.networkProcessingMode,
            response.pulse?.networkProcessingMode, response.star?.networkProcessingMode]).toEqual(Array(4).fill(networkProcessingMode));
        expect(scope.isDone()).toBe(true);
    });

    test.each(["PIN", "NO PIN"])("POST Valuelink uses replacement fields with %s", async pin => {
        scope = jsonScope();
        const pinSupport = pin === "PIN" ? management.ValuelinkInfo.PinSupportEnum.Pin : management.ValuelinkInfo.PinSupportEnum.NoPin;
        const valuelink = { ...requests.valuelinkPaymentMethod.valuelink!, pinSupport,
            submitterId: "legacy-submitter", terminalId: "legacy-terminal" };
        const wire = { alternateMerchantNumber: "alternate-1", authorisationMid: "value-mid", pinSupport: pin };
        const responseWire = { id: "payment-1", valuelink: { ...wire, submitterId: "legacy-submitter", terminalId: "legacy-terminal" } };
        scope.post("/merchants/merchant%2F1/paymentMethodSettings", { type: "valuelink", valuelink: wire }).reply(200, responseWire);
        const created = await managementService.PaymentMethodsMerchantLevelApi.requestPaymentMethod("merchant/1", {
            ...requests.valuelinkPaymentMethod, valuelink
        });
        expect(created).toBeTruthy();
        expect(created.valuelink).toBeInstanceOf(management.ValuelinkResponseInfo);
        expect(JSON.parse(JSON.stringify(created))).toEqual({ id: "payment-1", valuelink: wire });
        expect(created.valuelink).not.toHaveProperty("submitterId");
        expect(created.valuelink).not.toHaveProperty("terminalId");
        expect(scope.isDone()).toBe(true);
    });
});


describe("Management donation campaigns", () => {
    const company = "company/1";
    const campaign = "campaign/1";
    const root = "/companies/company%2F1/campaignManagement";

    test("POST creates a campaign with nested settings and custom headers", async () => {
        scope = jsonScope().matchHeader("x-test-source", "donation-tests");
        scope.post(root, responses.donationCampaignRequestBody).reply(200, responses.donationCampaign);
        const result = await managementService.DonationCampaignsApi.createDonationCampaign(company, requests.donationCampaignRequest,
            { headers: { "x-test-source": "donation-tests" } });
        expect(result).toBeTruthy();
        expect(result).toBeInstanceOf(management.DonationCampaign);
        expect(result.id).toBe("campaign/1");
        expect(result.nonprofitCause).toBeInstanceOf(management.DonationCampaignNonprofitCause);
        expect(result.inPerson).toBeInstanceOf(management.InPersonDonationSettingsResponse);
        expect(result.inPerson?.amounts?.[0]).toBeInstanceOf(management.DonationAmount);
        expect(result.online).toBeInstanceOf(management.OnlineDonationSettingsResponse);
        expect(result.activatedAt).toEqual(new Date("2026-06-18T10:28:59.820Z"));
        expect(result.endedAt).toEqual(new Date("2026-06-19T11:30:00.000Z"));
        expect(JSON.parse(JSON.stringify(result))).toEqual(responses.donationCampaign);
        expect(scope.isDone()).toBe(true);
    });

    test.each([
        ["values", requests.donationCampaignUpdate, responses.donationCampaignUpdateBody],
        ["nulls", requests.nullableDonationCampaignUpdate, responses.nullableDonationCampaignUpdateBody],
        ["channels null", { inPerson: null, online: null }, { inPerson: null, online: null }],
        ["omitted", {}, {}]
    ])("PATCH preserves %s in the update body", async (_label, input, expected) => {
        scope = jsonScope();
        scope.patch(`${root}/campaign%2F1`, expected).reply(200, responses.donationCampaign);
        const result = await managementService.DonationCampaignsApi.updateDonationCampaign(company, campaign, input);
        expect(result).toBeInstanceOf(management.DonationCampaign);
        expect(result.name).toBe("Test campaign");
        expect(JSON.parse(JSON.stringify(result))).toEqual(responses.donationCampaign);
        expect(scope.isDone()).toBe(true);
    });

    test.each(["activate", "end"])("POST status transition sends %s in the encoded path", async status => {
        scope = jsonScope();
        scope.post(`${root}/campaign%2F1/status/${status}`, body => body === "" || body === undefined)
            .reply(200, { ...responses.donationCampaign, status: status === "activate" ? "active" : "ended" });
        const transition = status === "activate" ? management.CampaignStatusTransition.Activate : management.CampaignStatusTransition.End;
        const result = await managementService.DonationCampaignsApi.updateDonationCampaignStatus(company, campaign, transition);
        expect(result).toBeInstanceOf(management.DonationCampaign);
        expect(result.status).toBe(status === "activate" ? "active" : "ended");
        expect(scope.isDone()).toBe(true);
    });

    test("DELETE encodes the campaign ID and accepts an empty 204 response", async () => {
        scope = jsonScope();
        scope.delete(`${root}/campaign%2F1`).reply(204);
        await expect(managementService.DonationCampaignsApi.deleteDonationCampaign(company, campaign)).resolves.toBeUndefined();
        expect(scope.isDone()).toBe(true);
    });

    test("GET account-holder campaigns preserves filters, pagination and request-option params", async () => {
        scope = jsonScope();
        scope.get(`${root}/accountHolders/holder%2F1`).query({ status: "active", pageNumber: 2, pageSize: 100, locale: "en-US" })
            .reply(200, responses.listDonationCampaigns);
        const result = await managementService.DonationCampaignsApi.listDonationCampaignsForAccountHolder(company, "holder/1",
            "active", 2, 100, { params: { locale: "en-US" } });
        expect(result).toBeInstanceOf(management.ListDonationCampaignsResponse);
        expect(result.itemsTotal).toBe(1);
        expect(result.pagesTotal).toBe(1);
        expect(result.campaigns?.[0]).toBeInstanceOf(management.DonationCampaign);
        expect(result.campaigns?.[0].activatedAt).toBeInstanceOf(Date);
        expect(result._links?.self?.href).toBe(responses.listDonationCampaigns._links.self.href);
        expect(JSON.parse(JSON.stringify(result))).toEqual(responses.listDonationCampaigns);
        expect(scope.isDone()).toBe(true);
    });

    test.each([
        ["missing", { itemsTotal: 0, pagesTotal: 0 }],
        ["empty", { campaigns: [], itemsTotal: 0, pagesTotal: 0 }]
    ])("GET campaigns accepts %s collection without adding data or filters", async (_label, wire) => {
        scope = jsonScope();
        scope.get(`${root}/accountHolders/holder%2F1`).reply(200, wire);
        const result = await managementService.DonationCampaignsApi.listDonationCampaignsForAccountHolder(company, "holder/1");
        expect(JSON.parse(JSON.stringify(result))).toEqual(wire);
        expect(result).not.toHaveProperty("data");
        expect(scope.isDone()).toBe(true);
    });

    test("POST nonprofits maps its body, search and pagination without a goal filter", async () => {
        scope = jsonScope();
        scope.post("/companies/company%2F1/nonprofits", { accountHolderIds: ["holder/1"] })
            .query({ searchTerm: "water & sanitation", pageNumber: 2, pageSize: 100 })
            .reply(200, responses.listNonprofits);
        const result = await managementService.DonationCampaignsApi.listNonprofits(company, requests.listNonprofitsRequest,
            "water & sanitation", 2, 100);
        expect(result).toBeInstanceOf(management.ListNonprofitsResponse);
        expect(result.nonprofits?.[0]).toBeInstanceOf(management.Nonprofit);
        expect(result.nonprofits?.[0].causes[0]).toBeInstanceOf(management.NonprofitCause);
        expect(result.nonprofits?.[0].goals).toEqual(["unsdg_6"]);
        expect(result._links?.self?.href).toBe(responses.listNonprofits._links.self.href);
        expect(JSON.parse(JSON.stringify(result))).toEqual(responses.listNonprofits);
        expect(scope.isDone()).toBe(true);
    });

    test.each([
        ["missing", { itemsTotal: 0, pagesTotal: 0 }],
        ["empty", { nonprofits: [], itemsTotal: 0, pagesTotal: 0 }]
    ])("POST nonprofits accepts %s collection and omitted query params", async (_label, wire) => {
        scope = jsonScope();
        scope.post("/companies/company%2F1/nonprofits", { accountHolderIds: [] }).reply(200, wire);
        const result = await managementService.DonationCampaignsApi.listNonprofits(company, { accountHolderIds: [] });
        expect(JSON.parse(JSON.stringify(result))).toEqual(wire);
        expect(result).not.toHaveProperty("data");
        expect(scope.isDone()).toBe(true);
    });

    const operations: Array<[string, (s: nock.Scope) => nock.Interceptor, () => Promise<unknown>]> = [
        ["create", s => s.post(root), () => managementService.DonationCampaignsApi.createDonationCampaign(company, requests.donationCampaignRequest)],
        ["delete", s => s.delete(`${root}/campaign%2F1`), () => managementService.DonationCampaignsApi.deleteDonationCampaign(company, campaign)],
        ["list campaigns", s => s.get(`${root}/accountHolders/holder%2F1`),
            () => managementService.DonationCampaignsApi.listDonationCampaignsForAccountHolder(company, "holder/1")],
        ["list nonprofits", s => s.post("/companies/company%2F1/nonprofits"),
            () => managementService.DonationCampaignsApi.listNonprofits(company, requests.listNonprofitsRequest)],
        ["update", s => s.patch(`${root}/campaign%2F1`),
            () => managementService.DonationCampaignsApi.updateDonationCampaign(company, campaign, requests.donationCampaignUpdate)],
        ["status", s => s.post(`${root}/campaign%2F1/status/end`),
            () => managementService.DonationCampaignsApi.updateDonationCampaignStatus(company, campaign, management.CampaignStatusTransition.End)]
    ];
    test.each(operations)("%s preserves HTTP error status and body", async (_name, intercept, invoke) => {
        scope = jsonScope();
        const errorBody = { status: 422, errorCode: "TEST_ERROR", message: "Test donation failure" };
        intercept(scope).reply(422, errorBody);
        const error = await invoke().catch((caught: unknown) => caught);
        expect(error).toBeInstanceOf(HttpClientException);
        expect(error).toMatchObject({ statusCode: 422, responseBody: JSON.stringify(errorBody) });
        expect(scope.isDone()).toBe(true);
    });

    test.each([
        ["one goal", "unsdg_6", undefined, undefined, undefined],
        ["comma-separated goals", "unsdg_6,unsdg_2", undefined, undefined, undefined],
        ["goals with search and pagination", "unsdg_6,unsdg_2", "water", 1, 10]
    ] as Array<[string, string, string | undefined, number | undefined, number | undefined]>)(
        "POST nonprofits sends %s as a single goal query value", async (_label, goal, searchTerm, pageNumber, pageSize) => {
            scope = jsonScope();
            const query: Record<string, string | number> = { goal };
            if (searchTerm) query.searchTerm = searchTerm;
            if (pageNumber) query.pageNumber = pageNumber;
            if (pageSize) query.pageSize = pageSize;
            scope.post("/companies/company%2F1/nonprofits", { accountHolderIds: ["holder/1"] }).query(query)
                .reply(200, responses.listNonprofits);
            const result = await managementService.DonationCampaignsApi.listNonprofits(company, requests.listNonprofitsRequest,
                searchTerm, pageNumber, pageSize, goal);
            expect(result.nonprofits?.[0].goals).toEqual(["unsdg_6"]);
            expect(scope.isDone()).toBe(true);
        });

    test.each([
        ["status only", { status: "ended" }, ["ended", undefined, undefined]],
        ["page number only", { pageNumber: 3 }, [undefined, 3, undefined]],
        ["page size only", { pageSize: 1 }, [undefined, undefined, 1]]
    ] as Array<[string, Record<string, string | number>, [string | undefined, number | undefined, number | undefined]]>)(
        "GET campaigns sends %s", async (_label, query, args) => {
            scope = jsonScope();
            scope.get(`${root}/accountHolders/holder%2F1`).query(query).reply(200, responses.listDonationCampaigns);
            const result = await managementService.DonationCampaignsApi.listDonationCampaignsForAccountHolder(company, "holder/1", ...args);
            expect(result.campaigns?.[0]).toBeInstanceOf(management.DonationCampaign);
            expect(scope.isDone()).toBe(true);
        });

    test("request options headers and params reach every donation operation", async () => {
        scope = jsonScope().matchHeader("x-test-source", "donation-tests");
        const options = () => ({ headers: { "x-test-source": "donation-tests" }, params: { trace: "1" } });
        scope.delete(`${root}/campaign%2F1`).query({ trace: "1" }).reply(204);
        scope.patch(`${root}/campaign%2F1`, {}).query({ trace: "1" }).reply(200, responses.donationCampaign);
        scope.post(`${root}/campaign%2F1/status/activate`).query({ trace: "1" }).reply(200, responses.donationCampaign);
        scope.post("/companies/company%2F1/nonprofits", { accountHolderIds: [] }).query({ trace: "1" }).reply(200, { itemsTotal: 0, pagesTotal: 0 });
        const api = managementService.DonationCampaignsApi;
        await expect(api.deleteDonationCampaign(company, campaign, options())).resolves.toBeUndefined();
        await expect(api.updateDonationCampaign(company, campaign, {}, options())).resolves.toBeInstanceOf(management.DonationCampaign);
        await expect(api.updateDonationCampaignStatus(company, campaign, management.CampaignStatusTransition.Activate, options()))
            .resolves.toBeInstanceOf(management.DonationCampaign);
        await expect(api.listNonprofits(company, { accountHolderIds: [] }, undefined, undefined, undefined, undefined, options()))
            .resolves.toBeInstanceOf(management.ListNonprofitsResponse);
        expect(scope.isDone()).toBe(true);
    });

    // The service resolves request bodies as required; the OpenAPI requestBody.required flag is tracked upstream.
    function checkRequiredDonationBodies(): void {
        const api = managementService.DonationCampaignsApi;
        // @ts-expect-error createDonationCampaign requires a request body.
        void api.createDonationCampaign(company);
        // @ts-expect-error updateDonationCampaign requires a request body.
        void api.updateDonationCampaign(company, campaign);
        // @ts-expect-error listNonprofits requires a request body.
        void api.listNonprofits(company);
        // @ts-expect-error goal is a comma-separated string, not an array.
        void api.listNonprofits(company, { accountHolderIds: [] }, undefined, undefined, undefined, ["unsdg_6"]);
    }

    test("donation request bodies stay required and goal stays a string", () => {
        expect(typeof checkRequiredDonationBodies).toBe("function");
    });
});
describe("Management Klarna regions", () => {
    const regions = ["NA", "EU", "CH", "AU", "US", "CA"];

    test("request and response enums keep existing regions and add US and CA", () => {
        expect(Object.values(management.KlarnaInfo.RegionEnum).sort()).toEqual([...regions].sort());
        expect(Object.values(management.KlarnaResponseInfo.RegionEnum).sort()).toEqual([...regions].sort());
    });

    test.each(regions)("POST Klarna setup sends and returns region %s", async region => {
        scope = jsonScope();
        const klarna = { disputeEmail: "disputes@example.test", region, supportEmail: "support@example.test" };
        scope.post("/merchants/merchant%2F1/paymentMethodSettings", { type: "klarna", klarna })
            .reply(200, { id: "payment-1", type: "klarna", klarna: { ...klarna, autoCapture: false } });
        const created = await managementService.PaymentMethodsMerchantLevelApi.requestPaymentMethod("merchant/1", {
            type: management.PaymentMethodSetupInfo.TypeEnum.Klarna,
            klarna: { ...klarna, region: region as management.KlarnaInfo.RegionEnum }
        });
        expect(created.klarna).toBeInstanceOf(management.KlarnaResponseInfo);
        expect(created.klarna?.region).toBe(region);
        expect(created.klarna?.autoCapture).toBe(false);
        expect(scope.isDone()).toBe(true);
    });

    test.each(["US", "CA"])("GET payment method details returns region %s", async region => {
        scope = jsonScope();
        scope.get("/merchants/merchant%2F1/paymentMethodSettings/payment%2F1").reply(200, { id: "payment-1", klarna: { region } });
        const result = await managementService.PaymentMethodsMerchantLevelApi.getPaymentMethodDetails("merchant/1", "payment/1");
        expect(JSON.parse(JSON.stringify(result))).toEqual({ id: "payment-1", klarna: { region } });
        expect(scope.isDone()).toBe(true);
    });
});
