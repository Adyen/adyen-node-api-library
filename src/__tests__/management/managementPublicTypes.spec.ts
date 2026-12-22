import { Types } from "../../index";

const management = Types.management;

// These assignments are checked by the project's strict TypeScript build.
const omittedDebit: [Types.management.AccelInfo, Types.management.NyceInfo, Types.management.PulseInfo, Types.management.StarInfo] = [{}, {}, {}, {}];
const explicitDebit: typeof omittedDebit = [
    { processingType: management.AccelInfo.ProcessingTypeEnum.Pos },
    { processingType: management.NyceInfo.ProcessingTypeEnum.Billpay },
    { processingType: management.PulseInfo.ProcessingTypeEnum.Ecom },
    { processingType: management.StarInfo.ProcessingTypeEnum.Pos }
];
const settings: Types.management.TerminalSettings = {
    hardware: { accessibility: { showAccessibilityButton: false, supportAccessibility: null },
        maintenanceInterval: 180, volume: { contactless: null, error: 25, normal: 0 } },
    connectivity: { sim2Apn: null }, passcodes: { screenLockEnabled: null },
    payment: { preferredAlternativePaymentMethod: "" },
    receiptOptions: { headerLine1Format: management.ReceiptOptions.HeaderLine1FormatEnum.Emphasis, headerLine2Format: null },
    standalone: { merchantReference: "", showMerchantReference: null, showStandalonePaymentButton: false },
    showCalculatedPercentageTippingAmount: null, skipTipConfirmationOnTerminal: false,
    surcharge: { disclosureOnPresentCard: false }
};
const omittedSettings: Types.management.TerminalSettings = {};
const access: Types.management.AccountAccess = { accountGroups: [], company: false, merchantAccounts: [] };
const user: Types.management.UpdateCompanyUserRequest = { accountAccess: access };
const omittedUser: Types.management.UpdateCompanyUserRequest = {};
const localization: Types.management.LocalizedInformation = {
    localShopperStatement: [], localStoreName: [{ script: "ja-Hani", value: "東京" }],
    localizedAddress: [{ script: management.JapaneseLocalizedAddress.ScriptEnum.JaKana,
        fields: { city: "ﾄｳｷｮｳ", line1: "1-1", prefecture: "ﾄｳｷｮｳ" } }]
};
const omittedLocalization: Types.management.LocalizedInformation = { localShopperStatement: [] };
const split: Types.management.UpdateSplitConfigurationLogicRequest = { commission: {}, dcc: { accountHolderPercentage: 0 } };
const rule: Types.management.UpdateSplitConfigurationRuleRequest = { currency: "EUR", fundingSource: "credit", paymentMethod: "visa", shopperInteraction: "POS", cardUsageType: management.UpdateSplitConfigurationRuleRequest.CardUsageTypeEnum.Consumer };
const omittedRule: Types.management.UpdateSplitConfigurationRuleRequest = { currency: "EUR", fundingSource: "credit", paymentMethod: "visa", shopperInteraction: "POS" };
const terminal: Types.management.Terminal = { id: "NYC1-123", applicationFirmwareVersion: "", bluetoothFirmwareVersion: "" };
const action: Types.management.ScheduleTerminalActionsRequest = {
    actionDetails: { type: management.ReleaseUpdateDetails.TypeEnum.ReleaseUpdate, updateAtFirstMaintenanceCall: false }
};

function checkRejectedAssignments(): void {
    // @ts-expect-error processingType remains an enum, not an arbitrary string.
    const invalidAccel: Types.management.AccelInfo = { processingType: "invalid" };
    // @ts-expect-error processingType remains an enum, not an arbitrary string.
    const invalidNyce: Types.management.NyceInfo = { processingType: "invalid" };
    // @ts-expect-error processingType remains an enum, not an arbitrary string.
    const invalidPulse: Types.management.PulseInfo = { processingType: "invalid" };
    // @ts-expect-error processingType remains an enum, not an arbitrary string.
    const invalidStar: Types.management.StarInfo = { processingType: "invalid" };
    // @ts-expect-error optional processingType cannot be read as a guaranteed enum.
    const required: Types.management.AccelInfo.ProcessingTypeEnum = omittedDebit[0].processingType;
    // @ts-expect-error company access is a boolean.
    const invalidAccess: Types.management.AccountAccess = { accountGroups: [], company: "false", merchantAccounts: [] };
    // @ts-expect-error Japanese addresses require city, line1 and prefecture.
    const invalidAddress: Types.management.JapaneseLocalizedAddressFields = {};
    // @ts-expect-error receipt formatting only accepts its public enum or null.
    const invalidReceipt: Types.management.ReceiptOptions = { headerLine1Format: "bold" };
    // @ts-expect-error showStandalonePaymentButton does not accept null.
    const invalidStandalone: Types.management.Standalone = { showStandalonePaymentButton: null };
    // @ts-expect-error card usage remains an enum.
    const invalidRule: Types.management.UpdateSplitConfigurationRuleRequest = { currency: "EUR", fundingSource: "credit", paymentMethod: "visa", shopperInteraction: "POS", cardUsageType: "debit" };
    void [invalidAccel, invalidNyce, invalidPulse, invalidStar, required, invalidAccess, invalidAddress, invalidReceipt, invalidStandalone, invalidRule];
}

test("public Management exports support additive and merged optional request payloads", () => {
    expect(omittedDebit).toEqual([{}, {}, {}, {}]);
    expect(explicitDebit.map(info => info.processingType)).toEqual(["pos", "billpay", "ecom", "pos"]);
    expect([settings, omittedSettings, user, omittedUser, localization, omittedLocalization, split, rule, omittedRule, terminal, action]).toHaveLength(11);
    expect(typeof checkRejectedAssignments).toBe("function");
});
