import nock from "nock";
import Client from "../../client";
import { Types } from "../..";
import { BalancePlatformAPI } from "../..";
import { createClient } from "../../__mocks__/base";

let client: Client;
let balancePlatformService: BalancePlatformAPI;
let scope: nock.Scope;

beforeEach((): void => {
    if (!nock.isActive()) {
        nock.activate();
    }
    client = createClient();
    scope = nock("https://balanceplatform-api-test.adyen.com/bcl/v2");
    balancePlatformService = new BalancePlatformAPI(client);
});

afterEach(() => {
    nock.cleanAll();
});

describe("RecurringTopUps", (): void => {
    const balanceAccountId = "BA00000000000000000000001";
    const topUpId = "RTU00000000000000000000001";
    const transferInstrumentId = "SE00000000000000000000001";

    const recurringTopUpMock = {
        id: topUpId,
        counterparty: {
            transferInstrumentId: transferInstrumentId
        },
        description: "Weekly top-up",
        referenceForBeneficiary: "TOPUP001",
        status: "active",
        topUpAmount: {
            target: {
                currency: "EUR",
                value: 50000
            }
        },
        trigger: {
            schedule: {
                type: "weekly"
            },
            threshold: {
                currency: "EUR",
                value: 10000
            }
        }
    };

    it("should support POST /balanceAccounts/{balanceAccountId}/recurringTopUps", async (): Promise<void> => {
        let requestBody: unknown;
        scope.post(`/balanceAccounts/${balanceAccountId}/recurringTopUps`, (body) => {
            requestBody = body;
            return true;
        }).reply(200, recurringTopUpMock);

        const request: Types.balancePlatform.CreateRecurringTopUp = {
            counterparty: {
                transferInstrumentId: transferInstrumentId
            },
            description: "Weekly top-up",
            referenceForBeneficiary: "TOPUP001",
            status: Types.balancePlatform.CreateRecurringTopUp.StatusEnum.Active,
            topUpAmount: {
                target: {
                    currency: "EUR",
                    value: 50000
                }
            },
            trigger: {
                schedule: {
                    type: Types.balancePlatform.ScheduleType.Weekly
                },
                threshold: {
                    currency: "EUR",
                    value: 10000
                }
            }
        };

        const response: Types.balancePlatform.RecurringTopUp = await balancePlatformService.RecurringTopUpsApi.createRecurringTopUp(balanceAccountId, request);

        expect(requestBody).toEqual({
            counterparty: { transferInstrumentId: transferInstrumentId },
            description: "Weekly top-up",
            referenceForBeneficiary: "TOPUP001",
            status: "active",
            topUpAmount: { target: { currency: "EUR", value: 50000 } },
            trigger: {
                schedule: { type: "weekly" },
                threshold: { currency: "EUR", value: 10000 }
            }
        });
        expect(response.id).toBe(topUpId);
        expect(response.counterparty.transferInstrumentId).toBe(transferInstrumentId);
        expect(response.status).toBe(Types.balancePlatform.RecurringTopUp.StatusEnum.Active);
        expect(response.topUpAmount.fixed).toBeUndefined();
        expect(response.topUpAmount.target!.value).toBe(50000);
        expect(response.trigger.schedule!.type).toBe(Types.balancePlatform.ScheduleType.Weekly);
        expect(response.trigger.threshold.value).toBe(10000);
    });

    it("should support POST /balanceAccounts/{balanceAccountId}/recurringTopUps with a fixed amount", async (): Promise<void> => {
        let requestBody: unknown;
        const fixedTopUpMock = {
            ...recurringTopUpMock,
            topUpAmount: { fixed: { currency: "EUR", value: 2500 } },
            trigger: { threshold: { currency: "EUR", value: 0 } }
        };
        scope.post(`/balanceAccounts/${balanceAccountId}/recurringTopUps`, (body) => {
            requestBody = body;
            return true;
        }).reply(200, fixedTopUpMock);

        const request: Types.balancePlatform.CreateRecurringTopUp = {
            counterparty: { transferInstrumentId: transferInstrumentId },
            description: "Weekly top-up",
            topUpAmount: { fixed: { currency: "EUR", value: 2500 } },
            trigger: { threshold: { currency: "EUR", value: 0 } }
        };

        const response: Types.balancePlatform.RecurringTopUp = await balancePlatformService.RecurringTopUpsApi.createRecurringTopUp(balanceAccountId, request);

        expect(requestBody).toEqual({
            counterparty: { transferInstrumentId: transferInstrumentId },
            description: "Weekly top-up",
            topUpAmount: { fixed: { currency: "EUR", value: 2500 } },
            trigger: { threshold: { currency: "EUR", value: 0 } }
        });
        expect(response.topUpAmount.fixed!.value).toBe(2500);
        expect(response.topUpAmount.target).toBeUndefined();
        expect(response.trigger.schedule).toBeUndefined();
        expect(response.trigger.threshold.value).toBe(0);
    });

    it("should support GET /balanceAccounts/{balanceAccountId}/recurringTopUps", async (): Promise<void> => {
        const nextHref = `https://balanceplatform-api-test.adyen.com/bcl/v2/balanceAccounts/${balanceAccountId}/recurringTopUps?cursor=next`;
        scope.get(`/balanceAccounts/${balanceAccountId}/recurringTopUps`)
            .reply(200, {
                link: {
                    next: { href: nextHref }
                },
                recurringTopUps: [recurringTopUpMock]
            });

        const response: Types.balancePlatform.RecurringTopUpsResult = await balancePlatformService.RecurringTopUpsApi.getRecurringTopUps(balanceAccountId);

        expect(response.recurringTopUps.length).toBe(1);
        expect(response.recurringTopUps[0].id).toBe(topUpId);
        expect(response.recurringTopUps[0].trigger.schedule!.type).toBe(Types.balancePlatform.ScheduleType.Weekly);
        expect(response.link.next!.href).toBe(nextHref);
    });

    it("should support GET /balanceAccounts/{balanceAccountId}/recurringTopUps with limit and cursor", async (): Promise<void> => {
        scope.get(`/balanceAccounts/${balanceAccountId}/recurringTopUps`)
            .query({ limit: "5", cursor: "abc123" })
            .reply(200, {
                link: {},
                recurringTopUps: []
            });

        const response: Types.balancePlatform.RecurringTopUpsResult = await balancePlatformService.RecurringTopUpsApi.getRecurringTopUps(balanceAccountId, 5, "abc123");

        expect(response.recurringTopUps).toEqual([]);
        expect(scope.isDone()).toBe(true);
    });

    it("should support GET /balanceAccounts/{balanceAccountId}/recurringTopUps with only a cursor", async (): Promise<void> => {
        scope.get(`/balanceAccounts/${balanceAccountId}/recurringTopUps`)
            .query({ cursor: "abc123" })
            .reply(200, {
                link: {},
                recurringTopUps: []
            });

        await balancePlatformService.RecurringTopUpsApi.getRecurringTopUps(balanceAccountId, undefined, "abc123");

        expect(scope.isDone()).toBe(true);
    });

    it("should support PATCH /balanceAccounts/{balanceAccountId}/recurringTopUps/{topUpId}", async (): Promise<void> => {
        let requestBody: unknown;
        scope.patch(`/balanceAccounts/${balanceAccountId}/recurringTopUps/${topUpId}`, (body) => {
            requestBody = body;
            return true;
        }).reply(200, {
            ...recurringTopUpMock,
            status: "inactive",
            trigger: {
                schedule: { type: "monthly" },
                threshold: { currency: "EUR", value: 10000 }
            }
        });

        const request: Types.balancePlatform.RecurringTopUpUpdate = {
            referenceForBeneficiary: null,
            status: Types.balancePlatform.RecurringTopUpUpdate.StatusEnum.Inactive,
            trigger: {
                schedule: { type: Types.balancePlatform.ScheduleType.Monthly }
            }
        };

        const response: Types.balancePlatform.RecurringTopUp = await balancePlatformService.RecurringTopUpsApi.updateRecurringTopUps(balanceAccountId, topUpId, request);

        // Omitted fields stay absent, while an explicit null is sent to clear the value.
        expect(requestBody).toEqual({
            referenceForBeneficiary: null,
            status: "inactive",
            trigger: {
                schedule: { type: "monthly" }
            }
        });
        expect(response.status).toBe(Types.balancePlatform.RecurringTopUp.StatusEnum.Inactive);
        expect(response.trigger.schedule!.type).toBe(Types.balancePlatform.ScheduleType.Monthly);
    });

    it("should support DELETE /balanceAccounts/{balanceAccountId}/recurringTopUps/{topUpId}", async (): Promise<void> => {
        scope.delete(`/balanceAccounts/${balanceAccountId}/recurringTopUps/${topUpId}`)
            .reply(204);

        const response = await balancePlatformService.RecurringTopUpsApi.deleteRecurringTopUp(balanceAccountId, topUpId);

        expect(response).toBeUndefined();
        expect(scope.isDone()).toBe(true);
    });
});
