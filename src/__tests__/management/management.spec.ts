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
    ])("GET payment method details and list map %s response information", async (_label, wire) => {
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
        if (_label === "populated") {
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
