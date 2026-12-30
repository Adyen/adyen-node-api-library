import nock from "nock";
import { createClient } from "../../__mocks__/base";
import { ManagementAPI } from "../../services";
import { management } from "../../typings";

const settings: management.TerminalSettings = {
    payment: {
        contactlessCurrency: "EUR", hideMinorUnitsInCurrencies: ["JPY"], preferredAlternativePaymentMethod: "twint_pos",
        manualKeyEntry: { maxAmount: 999999999 },
        preAuthorization: { enabled: false, excludedFundingSources: [
            management.PreAuthorization.ExcludedFundingSourcesEnum.Debit,
            management.PreAuthorization.ExcludedFundingSourcesEnum.Prepaid
        ] },
        transactionLimits: { minAmount: 0, maxAmount: 999999999 }
    }
};

const wire = {
    payment: {
        contactlessCurrency: "EUR", hideMinorUnitsInCurrencies: ["JPY"], preferredAlternativePaymentMethod: "twint_pos",
        manualKeyEntry: { maxAmount: 999999999 },
        preAuthorization: { enabled: false, excludedFundingSources: ["debit", "prepaid"] },
        transactionLimits: { minAmount: 0, maxAmount: 999999999 }
    }
};

let api: ManagementAPI;
let scope: nock.Scope;

beforeEach(() => {
    if (!nock.isActive()) nock.activate();
    const client = createClient();
    api = new ManagementAPI(client);
    scope = nock("https://management-test.adyen.com/v3", {
        reqheaders: { "content-type": "application/json", "x-api-key": client.config.apiKey as string }
    });
});

afterEach(() => {
    nock.cleanAll();
});

const levels: Array<[string, string, () => Promise<management.TerminalSettings>,
    (input: management.TerminalSettings) => Promise<management.TerminalSettings>]> = [
    ["company", "/companies/company%2F1/terminalSettings",
        () => api.TerminalSettingsCompanyLevelApi.getTerminalSettings("company/1"),
        input => api.TerminalSettingsCompanyLevelApi.updateTerminalSettings("company/1", input)],
    ["merchant", "/merchants/merchant%2F1/terminalSettings",
        () => api.TerminalSettingsMerchantLevelApi.getTerminalSettings("merchant/1"),
        input => api.TerminalSettingsMerchantLevelApi.updateTerminalSettings("merchant/1", input)],
    ["store ID", "/stores/store%2F1/terminalSettings",
        () => api.TerminalSettingsStoreLevelApi.getTerminalSettingsByStoreId("store/1"),
        input => api.TerminalSettingsStoreLevelApi.updateTerminalSettingsByStoreId("store/1", input)],
    ["store reference", "/merchants/merchant%2F1/stores/store%2F1/terminalSettings",
        () => api.TerminalSettingsStoreLevelApi.getTerminalSettings("merchant/1", "store/1"),
        input => api.TerminalSettingsStoreLevelApi.updateTerminalSettings("merchant/1", "store/1", input)],
    ["terminal", "/terminals/terminal%2F1/terminalSettings",
        () => api.TerminalSettingsTerminalLevelApi.getTerminalSettings("terminal/1"),
        input => api.TerminalSettingsTerminalLevelApi.updateTerminalSettings("terminal/1", input)]
];

describe.each(levels)("%s payment settings", (_level, path, get, update) => {
    test("GET returns new payment options as concrete models", async () => {
        scope.get(path).reply(200, wire);
        const result = await get();
        expect(JSON.parse(JSON.stringify(result))).toEqual(wire);
        expect(result.payment).toBeInstanceOf(management.Payment);
        expect(result.payment?.manualKeyEntry).toBeInstanceOf(management.ManualKeyEntry);
        expect(result.payment?.preAuthorization).toBeInstanceOf(management.PreAuthorization);
        expect(result.payment?.transactionLimits).toBeInstanceOf(management.TransactionLimits);
        expect(scope.isDone()).toBe(true);
    });

    test("PATCH sends new payment options without losing existing settings", async () => {
        scope.patch(path, wire).reply(200, wire);
        const result = await update(settings);
        expect(JSON.parse(JSON.stringify(result))).toEqual(wire);
        expect(result.payment?.preAuthorization?.enabled).toBe(false);
        expect(result.payment?.transactionLimits?.minAmount).toBe(0);
        expect(scope.isDone()).toBe(true);
    });
});

const resetCases: Array<[string, management.Payment, nock.DataMatcherMap]> = [
    ["null settings", { manualKeyEntry: null, preAuthorization: null, transactionLimits: null },
        { manualKeyEntry: null, preAuthorization: null, transactionLimits: null }],
    ["null fields", { manualKeyEntry: { maxAmount: null }, preAuthorization: { enabled: null, excludedFundingSources: null },
        transactionLimits: { minAmount: null, maxAmount: null } },
    { manualKeyEntry: { maxAmount: null }, preAuthorization: { enabled: null, excludedFundingSources: null },
        transactionLimits: { minAmount: null, maxAmount: null } }],
    ["empty settings", { manualKeyEntry: {}, preAuthorization: {}, transactionLimits: {} },
        { manualKeyEntry: {}, preAuthorization: {}, transactionLimits: {} }],
    ["empty exclusions", { preAuthorization: { enabled: false, excludedFundingSources: [] } },
        { preAuthorization: { enabled: false, excludedFundingSources: [] } }],
    ["debit exclusion", { preAuthorization: { enabled: true, excludedFundingSources: [management.PreAuthorization.ExcludedFundingSourcesEnum.Debit] } },
        { preAuthorization: { enabled: true, excludedFundingSources: ["debit"] } }],
    ["prepaid exclusion", { preAuthorization: { enabled: true, excludedFundingSources: [management.PreAuthorization.ExcludedFundingSourcesEnum.Prepaid] } },
        { preAuthorization: { enabled: true, excludedFundingSources: ["prepaid"] } }],
    ["omitted settings", { manualKeyEntry: undefined, preAuthorization: undefined, transactionLimits: undefined }, {}]
];

test.each(resetCases)("PATCH and GET preserve %s without fabricating payment defaults", async (_label, payment, expected) => {
    const path = "/merchants/merchant%2F1/terminalSettings";
    scope.patch(path, { payment: expected }).reply(200, { payment: expected });
    scope.get(path).reply(200, { payment: expected });
    const updated = await api.TerminalSettingsMerchantLevelApi.updateTerminalSettings("merchant/1", { payment });
    const retrieved = await api.TerminalSettingsMerchantLevelApi.getTerminalSettings("merchant/1");
    expect(JSON.parse(JSON.stringify(updated))).toEqual({ payment: expected });
    expect(JSON.parse(JSON.stringify(retrieved))).toEqual({ payment: expected });
    expect(scope.isDone()).toBe(true);
});
