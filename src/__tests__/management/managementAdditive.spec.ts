import nock from "nock";
import { ManagementAPI, Types } from "../../index";
import { createClient } from "../../__mocks__/base";
import wire from "../../__mocks__/management/additiveModels.json";

const management = Types.management;
let api: ManagementAPI;
let scope: nock.Scope;

beforeEach(() => {
    if (!nock.isActive()) nock.activate();
    api = new ManagementAPI(createClient("dummy-api-key"));
    scope = nock("https://management-test.adyen.com/v3", {
        reqheaders: { "x-api-key": "dummy-api-key", "content-type": "application/json" }
    });
});

afterEach(() => {
    try {
        expect(scope.isDone()).toBe(true);
    } finally {
        nock.cleanAll();
    }
});

describe("Management additive request families", () => {
    test("creates and updates company users with nested account access", async () => {
        const request: Types.management.CreateCompanyUserRequest = {
            username: "sdk-user", email: "sdk@example.test", name: { firstName: "SDK", lastName: "Test" },
            accountAccess: { accountGroups: [], company: false, merchantAccounts: ["merchant-1"] }
        };
        const response = { id: "user-1", username: "sdk-user", email: "sdk@example.test", roles: [],
            timeZoneCode: "UTC", accountAccess: wire.accountAccess };
        scope.post("/companies/company%201/users", {
            username: "sdk-user", email: "sdk@example.test", name: { firstName: "SDK", lastName: "Test" },
            accountAccess: wire.accountAccess
        }).reply(200, response);
        const created = await api.UsersCompanyLevelApi.createNewUser("company 1", request);
        expect(created.accountAccess).toEqual(wire.accountAccess);
        scope.patch("/companies/company%201/users/user-1", { accountAccess: wire.accountAccess }).reply(200, response);
        const updated = await api.UsersCompanyLevelApi.updateUserDetails("company 1", "user-1", { accountAccess: request.accountAccess });
        expect(updated.accountAccess).toEqual(wire.accountAccess);
        scope.get("/companies/company%201/users/user-1").reply(200, response);
        expect((await api.UsersCompanyLevelApi.getUserDetails("company 1", "user-1")).accountAccess).toEqual(wire.accountAccess);
    });

    test("creates a store with both Japanese localized addresses and names", async () => {
        const localizedInformation: Types.management.LocalizedInformation = {
            localShopperStatement: [], localStoreName: wire.localizedInformation.localStoreName,
            localizedAddress: wire.localizedInformation.localizedAddress.map(address => ({
                fields: address.fields,
                script: address.script === "ja-Kana" ? management.JapaneseLocalizedAddress.ScriptEnum.JaKana :
                    management.JapaneseLocalizedAddress.ScriptEnum.JaHani
            }))
        };
        const request: Types.management.StoreCreationRequest = {
            address: { country: "JP" }, description: "Tokyo store", phoneNumber: "+81312345678",
            shopperStatement: "SDK Store", localizedInformation
        };
        scope.post("/merchants/merchant-1/stores", {
            address: { country: "JP" }, description: "Tokyo store", phoneNumber: "+81312345678",
            shopperStatement: "SDK Store", localizedInformation: wire.localizedInformation
        }).reply(200, { id: "store-1", localizedInformation: wire.localizedInformation });
        const result = await api.AccountStoreLevelApi.createStoreByMerchantId("merchant-1", request);
        expect(result.localizedInformation?.localStoreName).toEqual(wire.localizedInformation.localStoreName);
        expect(result.localizedInformation?.localizedAddress?.map(address => address.fields)).toEqual(
            wire.localizedInformation.localizedAddress.map(address => address.fields));
        expect(result.localizedInformation?.localizedAddress?.[0]).toBeInstanceOf(management.JapaneseLocalizedAddress);
        expect(result.localizedInformation?.localizedAddress?.[1]).toBeInstanceOf(management.JapaneseLocalizedAddress);
    });

    test.each(["merchant", "company", "terminal", "store"])("passes nested terminal settings at %s level", async level => {
        const request: Types.management.TerminalSettings = {
            ...wire.terminalSettings,
            receiptOptions: { headerLine1Format: management.ReceiptOptions.HeaderLine1FormatEnum.Normal,
                headerLine2Format: management.ReceiptOptions.HeaderLine2FormatEnum.Emphasis }
        };
        const paths: Record<string, string> = { merchant: "/merchants/merchant-1/terminalSettings",
            company: "/companies/company-1/terminalSettings", terminal: "/terminals/NYC1-123/terminalSettings",
            store: "/stores/store-1/terminalSettings" };
        scope.patch(paths[level], wire.terminalSettings).reply(200, wire.terminalSettings);
        let result: Types.management.TerminalSettings;
        switch (level) {
            case "merchant": result = await api.TerminalSettingsMerchantLevelApi.updateTerminalSettings("merchant-1", request); break;
            case "company": result = await api.TerminalSettingsCompanyLevelApi.updateTerminalSettings("company-1", request); break;
            case "terminal": result = await api.TerminalSettingsTerminalLevelApi.updateTerminalSettings("NYC1-123", request); break;
            default: result = await api.TerminalSettingsStoreLevelApi.updateTerminalSettingsByStoreId("store-1", request);
        }
        expect(JSON.parse(JSON.stringify(result))).toEqual(wire.terminalSettings);
    });

    test("passes DCC and card-usage conditions through split creation and updates", async () => {
        const rule: Types.management.SplitConfigurationRule = {
            currency: "EUR", fundingSource: management.SplitConfigurationRule.FundingSourceEnum.Credit,
            paymentMethod: "visa", shopperInteraction: management.SplitConfigurationRule.ShopperInteractionEnum.Pos,
            cardUsageType: management.SplitConfigurationRule.CardUsageTypeEnum.Commercial,
            splitLogic: { commission: { fixedAmount: 0 }, dcc: { accountHolderPercentage: 0 } }
        };
        const request: Types.management.SplitConfiguration = { description: "Card usage splits", rules: [rule] };
        scope.post("/merchants/merchant-1/splitConfigurations", wire.splitConfiguration).reply(200, wire.splitConfiguration);
        const created = await api.SplitConfigurationMerchantLevelApi.createSplitConfiguration("merchant-1", request);
        expect(created.rules[0].cardUsageType).toBe("commercial");
        expect(created.rules[0].splitLogic.dcc?.accountHolderPercentage).toBe(0);
        scope.patch("/merchants/merchant-1/splitConfigurations/split-1/rules/rule-1", { currency: "EUR", fundingSource: "credit", paymentMethod: "visa", shopperInteraction: "POS", cardUsageType: "consumer" }).reply(200, wire.splitConfiguration);
        await api.SplitConfigurationMerchantLevelApi.updateSplitConditions("merchant-1", "split-1", "rule-1", {
            currency: "EUR", fundingSource: "credit", paymentMethod: "visa", shopperInteraction: "POS",
            cardUsageType: management.UpdateSplitConfigurationRuleRequest.CardUsageTypeEnum.Consumer
        });
        scope.patch("/merchants/merchant-1/splitConfigurations/split-1/rules/rule-1/splitLogic/logic-1", {
            commission: { fixedAmount: 0 }, dcc: { accountHolderPercentage: 0 }
        }).reply(200, wire.splitConfiguration);
        const updated = await api.SplitConfigurationMerchantLevelApi.updateSplitLogic("merchant-1", "split-1", "rule-1", "logic-1", {
            commission: { fixedAmount: 0 }, dcc: { accountHolderPercentage: 0 }
        });
        expect(updated.rules[0].splitLogic.dcc?.accountHolderPercentage).toBe(0);
    });

    test("returns application and Bluetooth firmware through terminal listing", async () => {
        scope.get("/terminals").query({ pageNumber: 1, pageSize: 1 }).reply(200, { data: [wire.terminal] });
        const result = await api.TerminalsTerminalLevelApi.listTerminals(undefined, undefined, undefined, undefined, undefined, undefined, 1, 1);
        expect(result.data?.[0].applicationFirmwareVersion).toBe("1.2.3");
        expect(result.data?.[0].bluetoothFirmwareVersion).toBe("4.5.6");
    });
});

describe("Merged debit processingType on the payment-method setup wire", () => {
    const variants: Array<[string, Types.management.PaymentMethodSetupInfo.TypeEnum]> = [
        ["accel", management.PaymentMethodSetupInfo.TypeEnum.Accel],
        ["nyce", management.PaymentMethodSetupInfo.TypeEnum.Nyce],
        ["pulse", management.PaymentMethodSetupInfo.TypeEnum.Pulse],
        ["star", management.PaymentMethodSetupInfo.TypeEnum.Star]
    ];
    test.each(variants)("%s omits processingType and retains pos, billpay and ecom", async (key, type) => {
        const values = [undefined, management.AccelInfo.ProcessingTypeEnum.Pos,
            management.AccelInfo.ProcessingTypeEnum.Billpay, management.AccelInfo.ProcessingTypeEnum.Ecom];
        for (const processingType of values) {
            const nested = processingType === undefined ? {} : { processingType };
            const request: Types.management.PaymentMethodSetupInfo = { type, [key]: nested };
            const expected = { type, [key]: processingType === undefined ? {} : { processingType: String(processingType) } };
            scope.post("/merchants/merchant-1/paymentMethodSettings", expected).reply(200, { id: "pm-1", type });
            const result = await api.PaymentMethodsMerchantLevelApi.requestPaymentMethod("merchant-1", request);
            expect(result.id).toBe("pm-1");
            expect(result.type).toBe(type);
        }
    });
});

test("schedules a concrete release update and deserializes its details", async () => {
    const request: Types.management.ScheduleTerminalActionsRequest = {
        actionDetails: { type: management.ReleaseUpdateDetails.TypeEnum.ReleaseUpdate, updateAtFirstMaintenanceCall: false },
        terminalIds: ["NYC1-123"]
    };
    scope.post("/terminals/scheduleActions", {
        actionDetails: { type: "ReleaseUpdate", updateAtFirstMaintenanceCall: false }, terminalIds: ["NYC1-123"]
    }).reply(200, { actionDetails: { type: "ReleaseUpdate", updateAtFirstMaintenanceCall: false }, totalScheduled: 1, totalErrors: 0 });
    const result = await api.TerminalActionsTerminalLevelApi.createTerminalAction(request);
    expect(result.actionDetails).toBeInstanceOf(management.ReleaseUpdateDetails);
    expect(result.actionDetails).toMatchObject({ type: "ReleaseUpdate", updateAtFirstMaintenanceCall: false });
    expect(result.totalScheduled).toBe(1);
    expect(result.totalErrors).toBe(0);
});
