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

describe("CustomPayoutSchedulesSweeps", (): void => {
    const balanceAccountId = "BA32272223222B59CZ3T52DKZ";
    const sweepId = "SWPC4227C224555B5FTD2NT2JV4WN5";

    it("should support GET /balanceAccounts/{balanceAccountId}/sweeps", async (): Promise<void> => {
        scope.get(`/balanceAccounts/${balanceAccountId}/sweeps?limit=5&offset=10`)
            .reply(200, {
                "hasNext": false,
                "hasPrevious": false,
                "sweeps": [
                    {
                        "id": sweepId,
                        "schedule": {
                            "type": "daily"
                        },
                        "status": "active",
                        "targetAmount": {
                            "currency": "EUR",
                            "value": 0
                        },
                        "triggerAmount": {
                            "currency": "EUR",
                            "value": 0
                        },
                        "type": "push",
                        "counterparty": {
                            "balanceAccountId": "BA32272223222B5FTD2KR6TJD"
                        },
                        "currency": "EUR"
                    }
                ]
            });

        const response: Types.balancePlatform.BalanceSweepConfigurationsResponse = await balancePlatformService.CustomPayoutSchedulesSweepsApi.getAllSweepsForBalanceAccount(balanceAccountId, undefined, undefined, {
            params: {
                "limit": "5",
                "offset": "10"
            }
        });

        expect(response.hasNext).toBeFalsy();
        expect(response.sweeps.length).toBe(1);
    });

    it("should support POST /balanceAccounts/{balanceAccountId}/sweeps", async (): Promise<void> => {
        scope.post(`/balanceAccounts/${balanceAccountId}/sweeps`)
            .reply(200, {
                "id": sweepId,
                "counterparty": {
                    "merchantAccount": "YOUR_MERCHANT_ACCOUNT"
                },
                "triggerAmount": {
                    "currency": "EUR",
                    "value": 50000
                },
                "currency": "EUR",
                "schedule": {
                    "type": "balance"
                },
                "type": "pull",
                "status": "active"
            });
        const request: Types.balancePlatform.SweepConfigurationV2 = {
            "id": "SWEEP_ID",
            "counterparty": {
                "merchantAccount": "YOUR_MERCHANT_ACCOUNT"
            },
            "triggerAmount": {
                "currency": "EUR",
                "value": 50000
            },
            "currency": "EUR",
            "schedule": {
                "type": Types.balancePlatform.SweepSchedule.TypeEnum.Balance
            },
            "type": Types.balancePlatform.SweepConfigurationV2.TypeEnum.Pull,
            "status": Types.balancePlatform.SweepConfigurationV2.StatusEnum.Active
        };

        const response: Types.balancePlatform.SweepConfigurationV2 = await balancePlatformService.CustomPayoutSchedulesSweepsApi.createSweep(balanceAccountId, request);

        expect(response.id).toBe(sweepId);
        expect(response.triggerAmount!.value).toBe(50000);
    });

    it("should support DELETE /balanceAccounts/{balanceAccountId}/sweeps/{sweepId}", async (): Promise<void> => {
        scope.delete(`/balanceAccounts/${balanceAccountId}/sweeps/${sweepId}`).reply(204);

        await balancePlatformService.CustomPayoutSchedulesSweepsApi.deleteSweep(balanceAccountId, sweepId);
    });

    it("should support GET /balanceAccounts/{balanceAccountId}/sweeps/{sweepId}", async (): Promise<void> => {
        scope.get(`/balanceAccounts/${balanceAccountId}/sweeps/${sweepId}`)
            .reply(200, {
                "id": sweepId,
                "schedule": {
                    "type": "daily"
                },
                "status": "active",
                "targetAmount": {
                    "currency": "EUR",
                    "value": 0
                },
                "triggerAmount": {
                    "currency": "EUR",
                    "value": 0
                },
                "type": "push",
                "counterparty": {
                    "balanceAccountId": "BA32272223222B5FTD2KR6TJD"
                },
                "currency": "EUR"
            });

        const response: Types.balancePlatform.SweepConfigurationV2 = await balancePlatformService.CustomPayoutSchedulesSweepsApi.getSweep(balanceAccountId, sweepId);

        expect(response.id).toBe(sweepId);
        expect(response.status).toBe("active");
    });

    it("should support GET /balanceAccounts/{balanceAccountId}/sweeps/{sweepId}/executions", async (): Promise<void> => {
        const nextHref = `https://balanceplatform-api-test.adyen.com/bcl/v2/balanceAccounts/${balanceAccountId}/sweeps/${sweepId}/executions?cursor=next`;
        scope.get(`/balanceAccounts/${balanceAccountId}/sweeps/${sweepId}/executions`)
            .reply(200, {
                link: {
                    next: { href: nextHref }
                },
                sweepExecutions: [
                    {
                        id: "SWEX00000000000000000000000001",
                        result: "succeeded",
                        triggeredAt: "2026-03-12T08:00:00Z",
                        resultDetails: {
                            transferId: "A0A0A0A0A0A0A0A0"
                        }
                    },
                    {
                        id: "SWEX00000000000000000000000002",
                        result: "failed",
                        triggeredAt: "2026-03-13T08:00:00Z",
                        resultDetails: {
                            reasonCode: "notEnoughBalance",
                            reason: "Not enough balance",
                            sweepConfigurationDisabled: true
                        }
                    }
                ]
            });

        const response: Types.balancePlatform.PayoutSweepExecutions = await balancePlatformService.CustomPayoutSchedulesSweepsApi.getSweepExecutions(balanceAccountId, sweepId);

        expect(response.link.next!.href).toBe(nextHref);
        expect(response.sweepExecutions.length).toBe(2);
        expect(response.sweepExecutions[0].result).toBe(Types.balancePlatform.ExecutionResult.Succeeded);
        expect(response.sweepExecutions[0].triggeredAt).toBeInstanceOf(Date);
        expect(response.sweepExecutions[0].triggeredAt!.toISOString()).toBe("2026-03-12T08:00:00.000Z");
        expect(response.sweepExecutions[0].resultDetails!.transferId).toBe("A0A0A0A0A0A0A0A0");
        expect(response.sweepExecutions[1].result).toBe(Types.balancePlatform.ExecutionResult.Failed);
        expect(response.sweepExecutions[1].resultDetails!.reasonCode).toBe("notEnoughBalance");
        expect(response.sweepExecutions[1].resultDetails!.sweepConfigurationDisabled).toBe(true);
    });

    it("should support GET /balanceAccounts/{balanceAccountId}/sweeps/{sweepId}/executions with filters", async (): Promise<void> => {
        scope.get(`/balanceAccounts/${balanceAccountId}/sweeps/${sweepId}/executions`)
            .query({ results: "succeeded,failed", limit: "5", cursor: "abc123" })
            .reply(200, {
                link: {},
                sweepExecutions: []
            });

        const response: Types.balancePlatform.PayoutSweepExecutions = await balancePlatformService.CustomPayoutSchedulesSweepsApi.getSweepExecutions(balanceAccountId, sweepId, "succeeded,failed", 5, "abc123");

        expect(response.sweepExecutions).toEqual([]);
        expect(scope.isDone()).toBe(true);
    });

    it("should support GET /balanceAccounts/{balanceAccountId}/sweeps/{sweepId}/executions with only a cursor", async (): Promise<void> => {
        scope.get(`/balanceAccounts/${balanceAccountId}/sweeps/${sweepId}/executions`)
            .query({ cursor: "abc123" })
            .reply(200, {
                link: {},
                sweepExecutions: []
            });

        await balancePlatformService.CustomPayoutSchedulesSweepsApi.getSweepExecutions(balanceAccountId, sweepId, undefined, undefined, "abc123");

        expect(scope.isDone()).toBe(true);
    });

    it("should support PATCH /balanceAccounts/{balanceAccountId}/sweeps/{sweepId}", async (): Promise<void> => {
        scope.patch(`/balanceAccounts/${balanceAccountId}/sweeps/${sweepId}`)
            .reply(200, {
                "id": sweepId,
                "counterparty": {
                    "merchantAccount": "YOUR_MERCHANT_ACCOUNT"
                },
                "triggerAmount": {
                    "currency": "EUR",
                    "value": 50000
                },
                "currency": "EUR",
                "schedule": {
                    "type": "balance"
                },
                "type": "pull",
                "status": "inactive"
            });
        const request: Types.balancePlatform.SweepConfigurationV2 = {
            "id": sweepId,
            "counterparty": {
                "merchantAccount": "YOUR_MERCHANT_ACCOUNT"
            },
            "status": Types.balancePlatform.SweepConfigurationV2.StatusEnum.Inactive,
            "currency": "EUR",
            "schedule": {
                "type": Types.balancePlatform.SweepSchedule.TypeEnum.Cron
            }
        };

        const response: Types.balancePlatform.SweepConfigurationV2 = await balancePlatformService.CustomPayoutSchedulesSweepsApi.updateSweep(balanceAccountId, sweepId, request);

        expect(response.status).toBe("inactive");
    });
});
