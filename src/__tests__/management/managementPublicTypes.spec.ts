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

const newPaymentTypes: Types.management.PaymentMethodSetupInfo.TypeEnum[] = [
    management.PaymentMethodSetupInfo.TypeEnum.Ancv, management.PaymentMethodSetupInfo.TypeEnum.Boncard,
    management.PaymentMethodSetupInfo.TypeEnum.Cashapp, management.PaymentMethodSetupInfo.TypeEnum.DirectdebitAu,
    management.PaymentMethodSetupInfo.TypeEnum.Ebt, management.PaymentMethodSetupInfo.TypeEnum.PaybybankPlaidCa,
    management.PaymentMethodSetupInfo.TypeEnum.Pix, management.PaymentMethodSetupInfo.TypeEnum.Wero
];
const newErrorTypes: Types.management.PaymentMethodResponse.TypesWithErrorsEnum[] = [
    management.PaymentMethodResponse.TypesWithErrorsEnum.Ancv, management.PaymentMethodResponse.TypesWithErrorsEnum.Boncard,
    management.PaymentMethodResponse.TypesWithErrorsEnum.Cashapp, management.PaymentMethodResponse.TypesWithErrorsEnum.DirectdebitAu,
    management.PaymentMethodResponse.TypesWithErrorsEnum.Ebt, management.PaymentMethodResponse.TypesWithErrorsEnum.PaybybankPlaidCa,
    management.PaymentMethodResponse.TypesWithErrorsEnum.Pix, management.PaymentMethodResponse.TypesWithErrorsEnum.Wero
];
const previousCarnet: Types.management.GenericPmWithTdiInfo = { transactionDescription: { doingBusinessAsName: "Legacy store" } };
const paymentSetup: Types.management.PaymentMethodSetupInfo = {
    type: management.PaymentMethodSetupInfo.TypeEnum.Ancv, ancv: { shopId: "shop-1" }, boncard: { terminalId: "terminal-1" },
    ebt: { fnaNumber: "1234567" }, pix: { allowPayByBank: false, allowRecurring: true }, carnet: previousCarnet,
    paybybank_plaid_ca: { transactionDescription: { doingBusinessAsName: "Test store" } },
    alipayPlus: { branchName: "", merchantMobileAppName: "", productServiceDescription: "" }
};
const paymentUpdate: Types.management.UpdatePaymentMethodInfo = {
    boncard: {}, cashapp: { logoUrl: "", merchantName: "" }, ebt: { fnaNumber: "7654321" }, paybybank_plaid_ca: {}
};
const paymentResponse: Types.management.PaymentMethod = {
    id: "payment-1",
    ancv: {}, boncard: {}, ebt: {}, pix: {}, paybybank_plaid_ca: {}, merchantCategoryCode: "", mid: "",
    associatedPaymentMethods: [{ enabled: false, id: "associated-1", type: "wero" }]
};
const paymentList: Types.management.PaymentMethodResponse = {
    data: [paymentResponse], itemsTotal: 1, pagesTotal: 1, typesWithErrors: newErrorTypes
};
const certificateRequest: Types.management.ClientCertificateRequest = {
    apiCredential: "credential-1", certificateSigningRequest: "TEST-ONLY-CSR"
};
const certificate: Types.management.ClientCertificateWithChain = {
    caChain: [], id: "certificate-1", leaf: "TEST-ONLY-LEAF", serialNumber: "123", subjectDN: "CN=test.example"
};
const certificateList: Types.management.CertificateSearchResponse = { data: [certificate] };
const optionalError: Types.management.DefaultErrorResponseEntity = {};
const themeRequest: Types.management.CreateThemeRequest = { mode: management.ThemeMode.Dark, name: "Night theme" };
const themeUpdates: Types.management.ThemeUpdateRequest[] = [{}, { name: null }, { name: "" },
    { mode: management.ThemeUpdateRequest.ModeEnum.Light }];
const themeAsset: Types.management.ThemeAsset = { model: "AMS1", type: "homeScreen", url: "https://example.com/theme.png" };
const theme: Types.management.ThemeWithAssetDetails = { id: "theme-1", mode: management.ThemeMode.Light, name: "", assets: [themeAsset] };
const createdTheme: Types.management.CreateThemeResponse = theme;
const updatedTheme: Types.management.UpdateThemeResponse = theme;
const themeSummary: Types.management.ThemeSummary = theme;
const themeList: Types.management.ListThemesResponse = { data: [themeSummary], hasNextPage: false };

function checkRejectedFeatureAssignments(): void {
    // @ts-expect-error ANCV setup requires shopId.
    const invalidAncv: Types.management.AncvInfo = {};
    // @ts-expect-error Boncard setup requires terminalId.
    const invalidBoncard: Types.management.BoncardInfo = {};
    // @ts-expect-error EBT setup requires fnaNumber.
    const invalidEbt: Types.management.EbtInfo = {};
    // @ts-expect-error EBT update also requires fnaNumber.
    const invalidEbtUpdate: Types.management.EbtUpdateInfo = {};
    // @ts-expect-error Canadian Pay by Bank preserves the declared snake-case wire key.
    const invalidCanadianKey: Types.management.PaymentMethodSetupInfo = { type: management.PaymentMethodSetupInfo.TypeEnum.PaybybankPlaidCa, paybybankPlaidCa: {} };
    // @ts-expect-error A CSR is required when generating a certificate.
    const invalidCertificate: Types.management.ClientCertificateRequest = { apiCredential: "credential-1" };
    // @ts-expect-error Certificate chains contain strings, not numeric values.
    const invalidChain: Types.management.ClientCertificateWithChain = { ...certificate, caChain: [1] };
    // @ts-expect-error Create-theme mode is a public enum.
    const invalidTheme: Types.management.CreateThemeRequest = { name: "Night theme", mode: "automatic" };
    // @ts-expect-error Nullable names accept strings, not numbers.
    const invalidThemeName: Types.management.ThemeUpdateRequest = { name: 1 };
    // @ts-expect-error Theme update mode is optional, but not nullable.
    const invalidThemeMode: Types.management.ThemeUpdateRequest = { mode: null };
    // @ts-expect-error Theme assets require a URL.
    const invalidAsset: Types.management.ThemeAsset = { model: "AMS1", type: "homeScreen" };
    void [invalidAncv, invalidBoncard, invalidEbt, invalidEbtUpdate, invalidCanadianKey, invalidCertificate, invalidChain,
        invalidTheme, invalidThemeName, invalidThemeMode, invalidAsset];
}

test("public Management exports support payment additions, certificates and themes", () => {
    const expectedTypes = ["ancv", "boncard", "cashapp", "directdebit_AU", "ebt", "paybybank_plaid_ca", "pix", "wero"];
    expect(newPaymentTypes).toEqual(expectedTypes);
    expect(newErrorTypes).toEqual(expectedTypes);
    expect(paymentSetup.carnet).toEqual(previousCarnet);
    expect(paymentUpdate.ebt?.fnaNumber).toBe("7654321");
    expect(paymentResponse.associatedPaymentMethods?.[0].enabled).toBe(false);
    expect(paymentList.typesWithErrors).toEqual(expectedTypes);
    expect(certificateRequest.certificateSigningRequest).toBe("TEST-ONLY-CSR");
    expect(certificateList.data[0]).toEqual(certificate);
    expect(optionalError).toEqual({});
    expect(themeRequest.mode).toBe("dark");
    expect(themeUpdates.map(update => update.name)).toEqual([undefined, null, "", undefined]);
    expect([createdTheme, updatedTheme, themeList.data[0]]).toEqual([theme, theme, theme]);
    expect(typeof checkRejectedFeatureAssignments).toBe("function");
});

test("public Management exports support additive and merged optional request payloads", () => {
    expect(omittedDebit).toEqual([{}, {}, {}, {}]);
    expect(explicitDebit.map(info => info.processingType)).toEqual(["pos", "billpay", "ecom", "pos"]);
    expect([settings, omittedSettings, user, omittedUser, localization, omittedLocalization, split, rule, omittedRule, terminal, action]).toHaveLength(11);
    expect(typeof checkRejectedAssignments).toBe("function");
});
