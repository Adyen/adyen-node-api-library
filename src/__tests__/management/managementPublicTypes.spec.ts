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

const omittedResponseInfos: {
    accel: Types.management.AccelResponseInfo;
    applePay: Types.management.ApplePayResponseInfo;
    nyce: Types.management.NyceResponseInfo;
    payme: Types.management.PayMeResponseInfo;
    paypal: Types.management.PayPalResponseInfo;
    payto: Types.management.PayToResponseInfo;
    pulse: Types.management.PulseResponseInfo;
    sodexo: Types.management.SodexoResponseInfo;
    sofort: Types.management.SofortResponseInfo;
    star: Types.management.StarResponseInfo;
    svs: Types.management.SvsResponseInfo;
    swish: Types.management.SwishResponseInfo;
    twint: Types.management.TwintResponseInfo;
    valuelink: Types.management.ValuelinkResponseInfo;
    vipps: Types.management.VippsResponseInfo;
    wechatpay_pos: Types.management.WeChatPayPosResponseInfo;
    wechatpay: Types.management.WeChatPayResponseInfo;
} = {
    accel: {},
    applePay: {},
    nyce: {},
    payme: {},
    paypal: {},
    payto: {},
    pulse: {},
    sodexo: {},
    sofort: {},
    star: {},
    svs: {},
    swish: {},
    twint: {},
    valuelink: {},
    vipps: {},
    wechatpay_pos: {},
    wechatpay: {},
};
const populatedResponseInfos: typeof omittedResponseInfos = {
    accel: { processingType: management.AccelResponseInfo.ProcessingTypeEnum.Pos },
    applePay: { domains: [] },
    nyce: { processingType: management.NyceResponseInfo.ProcessingTypeEnum.Billpay },
    payme: { displayName: "Test shop", logo: "TEST_LOGO", supportEmail: "support@example.test" },
    paypal: { payerId: "TEST_PAYER", subject: "shop@example.test" },
    payto: { merchantName: "Test shop", payToPurpose: "retail" },
    pulse: { processingType: management.PulseResponseInfo.ProcessingTypeEnum.Ecom },
    sodexo: { merchantContactPhone: "TEST_PHONE" },
    sofort: { currencyCode: "EUR", logo: "TEST_LOGO" },
    star: { processingType: management.StarResponseInfo.ProcessingTypeEnum.Pos },
    svs: { authorisationMid: "svs-mid", currencyCode: "EUR" },
    swish: { swishNumber: "TEST_SWISH_NUMBER" },
    twint: { logo: "TEST_LOGO" },
    valuelink: { authorisationMid: "value-mid", pinSupport: management.ValuelinkResponseInfo.PinSupportEnum.Pin },
    vipps: { logo: "TEST_LOGO" },
    wechatpay_pos: { contactPersonName: "Test contact", email: "pos@example.test" },
    wechatpay: { contactPersonName: "Test contact", email: "web@example.test" },
};

function requireDefined<T>(value: T): T { return value; }

function checkOptionalResponseReads(): void {
    // @ts-expect-error AccelResponseInfo.processingType can be undefined.
    requireDefined<Types.management.AccelResponseInfo.ProcessingTypeEnum>(omittedResponseInfos.accel.processingType);
    // @ts-expect-error ApplePayResponseInfo.domains can be undefined.
    requireDefined<Array<string>>(omittedResponseInfos.applePay.domains);
    // @ts-expect-error NyceResponseInfo.processingType can be undefined.
    requireDefined<Types.management.NyceResponseInfo.ProcessingTypeEnum>(omittedResponseInfos.nyce.processingType);
    // @ts-expect-error PayMeResponseInfo.displayName can be undefined.
    requireDefined<string>(omittedResponseInfos.payme.displayName);
    // @ts-expect-error PayMeResponseInfo.logo can be undefined.
    requireDefined<string>(omittedResponseInfos.payme.logo);
    // @ts-expect-error PayMeResponseInfo.supportEmail can be undefined.
    requireDefined<string>(omittedResponseInfos.payme.supportEmail);
    // @ts-expect-error PayPalResponseInfo.payerId can be undefined.
    requireDefined<string>(omittedResponseInfos.paypal.payerId);
    // @ts-expect-error PayPalResponseInfo.subject can be undefined.
    requireDefined<string>(omittedResponseInfos.paypal.subject);
    // @ts-expect-error PayToResponseInfo.merchantName can be undefined.
    requireDefined<string>(omittedResponseInfos.payto.merchantName);
    // @ts-expect-error PayToResponseInfo.payToPurpose can be undefined.
    requireDefined<string>(omittedResponseInfos.payto.payToPurpose);
    // @ts-expect-error PulseResponseInfo.processingType can be undefined.
    requireDefined<Types.management.PulseResponseInfo.ProcessingTypeEnum>(omittedResponseInfos.pulse.processingType);
    // @ts-expect-error SodexoResponseInfo.merchantContactPhone can be undefined.
    requireDefined<string>(omittedResponseInfos.sodexo.merchantContactPhone);
    // @ts-expect-error SofortResponseInfo.currencyCode can be undefined.
    requireDefined<string>(omittedResponseInfos.sofort.currencyCode);
    // @ts-expect-error SofortResponseInfo.logo can be undefined.
    requireDefined<string>(omittedResponseInfos.sofort.logo);
    // @ts-expect-error StarResponseInfo.processingType can be undefined.
    requireDefined<Types.management.StarResponseInfo.ProcessingTypeEnum>(omittedResponseInfos.star.processingType);
    // @ts-expect-error SvsResponseInfo.authorisationMid can be undefined.
    requireDefined<string>(omittedResponseInfos.svs.authorisationMid);
    // @ts-expect-error SvsResponseInfo.currencyCode can be undefined.
    requireDefined<string>(omittedResponseInfos.svs.currencyCode);
    // @ts-expect-error SwishResponseInfo.swishNumber can be undefined.
    requireDefined<string>(omittedResponseInfos.swish.swishNumber);
    // @ts-expect-error TwintResponseInfo.logo can be undefined.
    requireDefined<string>(omittedResponseInfos.twint.logo);
    // @ts-expect-error ValuelinkResponseInfo.authorisationMid can be undefined.
    requireDefined<string>(omittedResponseInfos.valuelink.authorisationMid);
    // @ts-expect-error ValuelinkResponseInfo.pinSupport can be undefined.
    requireDefined<Types.management.ValuelinkResponseInfo.PinSupportEnum>(omittedResponseInfos.valuelink.pinSupport);
    // @ts-expect-error VippsResponseInfo.logo can be undefined.
    requireDefined<string>(omittedResponseInfos.vipps.logo);
    // @ts-expect-error WeChatPayPosResponseInfo.contactPersonName can be undefined.
    requireDefined<string>(omittedResponseInfos.wechatpay_pos.contactPersonName);
    // @ts-expect-error WeChatPayPosResponseInfo.email can be undefined.
    requireDefined<string>(omittedResponseInfos.wechatpay_pos.email);
    // @ts-expect-error WeChatPayResponseInfo.contactPersonName can be undefined.
    requireDefined<string>(omittedResponseInfos.wechatpay.contactPersonName);
    // @ts-expect-error WeChatPayResponseInfo.email can be undefined.
    requireDefined<string>(omittedResponseInfos.wechatpay.email);
}

const networkModes: [
    [Types.management.AccelResponseInfo.NetworkProcessingModeEnum, Types.management.AccelResponseInfo.NetworkProcessingModeEnum],
    [Types.management.NyceResponseInfo.NetworkProcessingModeEnum, Types.management.NyceResponseInfo.NetworkProcessingModeEnum],
    [Types.management.PulseResponseInfo.NetworkProcessingModeEnum, Types.management.PulseResponseInfo.NetworkProcessingModeEnum],
    [Types.management.StarResponseInfo.NetworkProcessingModeEnum, Types.management.StarResponseInfo.NetworkProcessingModeEnum],
] = [
    [management.AccelResponseInfo.NetworkProcessingModeEnum.Auth, management.AccelResponseInfo.NetworkProcessingModeEnum.Sale],
    [management.NyceResponseInfo.NetworkProcessingModeEnum.Auth, management.NyceResponseInfo.NetworkProcessingModeEnum.Sale],
    [management.PulseResponseInfo.NetworkProcessingModeEnum.Auth, management.PulseResponseInfo.NetworkProcessingModeEnum.Sale],
    [management.StarResponseInfo.NetworkProcessingModeEnum.Auth, management.StarResponseInfo.NetworkProcessingModeEnum.Sale],
];

function checkNetworkModes(): void {
    // @ts-expect-error networkProcessingMode accepts only its public enum.
    const invalidAccel: Types.management.AccelResponseInfo = { networkProcessingMode: "invalid" };
    // @ts-expect-error networkProcessingMode accepts only its public enum.
    const invalidNyce: Types.management.NyceResponseInfo = { networkProcessingMode: "invalid" };
    // @ts-expect-error networkProcessingMode accepts only its public enum.
    const invalidPulse: Types.management.PulseResponseInfo = { networkProcessingMode: "invalid" };
    // @ts-expect-error networkProcessingMode accepts only its public enum.
    const invalidStar: Types.management.StarResponseInfo = { networkProcessingMode: "invalid" };
    void [invalidAccel, invalidNyce, invalidPulse, invalidStar];
}

const networkResponseInfos: [
    Types.management.AccelResponseInfo[],
    Types.management.NyceResponseInfo[],
    Types.management.PulseResponseInfo[],
    Types.management.StarResponseInfo[]
] = [
    networkModes[0].map(networkProcessingMode => ({ networkProcessingMode })),
    networkModes[1].map(networkProcessingMode => ({ networkProcessingMode })),
    networkModes[2].map(networkProcessingMode => ({ networkProcessingMode })),
    networkModes[3].map(networkProcessingMode => ({ networkProcessingMode }))
];

const valuelinkRequest: Types.management.ValuelinkInfo = {
    authorisationMid: "value-mid", pinSupport: management.ValuelinkInfo.PinSupportEnum.NoPin,
    alternateMerchantNumber: ""
};
const valuelinkResponse: Types.management.ValuelinkResponseInfo = { alternateMerchantNumber: "" };

function checkValuelinkContracts(): void {
    // @ts-expect-error authorisationMid is still required on requests.
    const missingMid: Types.management.ValuelinkInfo = { pinSupport: management.ValuelinkInfo.PinSupportEnum.Pin };
    // @ts-expect-error pinSupport is still required on requests.
    const missingPin: Types.management.ValuelinkInfo = { authorisationMid: "value-mid" };
    // @ts-expect-error submitterId was removed from the public request model.
    const requestSubmitter = valuelinkRequest.submitterId;
    // @ts-expect-error terminalId was removed from the public request model.
    const requestTerminal = valuelinkRequest.terminalId;
    // @ts-expect-error submitterId was removed from the public response model.
    const responseSubmitter = valuelinkResponse.submitterId;
    // @ts-expect-error terminalId was removed from the public response model.
    const responseTerminal = valuelinkResponse.terminalId;
    void [missingMid, missingPin, requestSubmitter, requestTerminal, responseSubmitter, responseTerminal];
}

test("public response models allow omitted and supplied fields and both network modes", () => {
    expect(Object.values(omittedResponseInfos)).toEqual(Array.from({ length: 17 }, () => ({})));
    expect(Object.keys(populatedResponseInfos)).toHaveLength(17);
    expect(networkModes.map(values => [...values])).toEqual(Array.from({ length: 4 }, () => ["auth", "sale"]));
    expect(networkResponseInfos.map(infos => infos.map(info => info.networkProcessingMode))).toEqual(networkModes);
    expect(valuelinkRequest.pinSupport).toBe("NO PIN");
    expect(valuelinkResponse).toEqual({ alternateMerchantNumber: "" });
    expect(typeof checkOptionalResponseReads).toBe("function");
    expect(typeof checkValuelinkContracts).toBe("function");
    expect(typeof checkNetworkModes).toBe("function");
});


const donationCreate: Types.management.DonationCampaignRequest = {
    name: "Test campaign", nonprofitCauseId: "cause/1",
    inPerson: { displayTextField: management.DisplayTextField.CauseName, donationFlow: management.DonationFlow.OneStep },
    online: {}
};
const donationUpdate: Types.management.DonationCampaignUpdate = {
    accountHolderIds: null,
    inPerson: { defaultAmount: null, donationType: null, merchantAccounts: null,
        presentCardTimeoutMs: null, promptTimeoutMs: null, storeIds: null },
    online: { defaultAmount: null, donationType: null, merchantAccounts: null, storeIds: null }
};
const omittedDonationUpdate: Types.management.DonationCampaignUpdate = {};
const nullDonationChannels: Types.management.DonationCampaignUpdate = { inPerson: null, online: null };
const partialDonationAmount: Types.management.DonationAmountUpdate = {};
const donationList: Types.management.ListDonationCampaignsResponse = { itemsTotal: 0, pagesTotal: 0 };
const nonprofitList: Types.management.ListNonprofitsResponse = { itemsTotal: 0, pagesTotal: 0 };
const publicDonation: Types.management.DonationCampaign = {
    id: "campaign/1", name: "Test campaign", nonprofitCause: {}, status: management.DonationCampaignStatus.Inactive,
    activatedAt: new Date("2026-06-18T10:28:59.820Z"), endedAt: new Date("2026-06-19T11:30:00.000Z"),
    inPerson: {}, online: {}
};

function checkNullableDonationFields(): void {
    // @ts-expect-error DonationCampaignUpdate.accountHolderIds retains its concrete type alongside null.
    const invalidNullable0: Types.management.DonationCampaignUpdate = { accountHolderIds: 42 };
    // @ts-expect-error DonationCampaignUpdate.inPerson retains its concrete type alongside null.
    const invalidNullable1: Types.management.DonationCampaignUpdate = { inPerson: 42 };
    // @ts-expect-error DonationCampaignUpdate.online retains its concrete type alongside null.
    const invalidNullable2: Types.management.DonationCampaignUpdate = { online: 42 };
    // @ts-expect-error InPersonDonationSettingsUpdate.defaultAmount retains its concrete type alongside null.
    const invalidNullable3: Types.management.InPersonDonationSettingsUpdate = { defaultAmount: 42 };
    // @ts-expect-error InPersonDonationSettingsUpdate.donationType retains its concrete type alongside null.
    const invalidNullable4: Types.management.InPersonDonationSettingsUpdate = { donationType: true };
    // @ts-expect-error InPersonDonationSettingsUpdate.merchantAccounts retains its concrete type alongside null.
    const invalidNullable5: Types.management.InPersonDonationSettingsUpdate = { merchantAccounts: 42 };
    // @ts-expect-error InPersonDonationSettingsUpdate.presentCardTimeoutMs retains its concrete type alongside null.
    const invalidNullable6: Types.management.InPersonDonationSettingsUpdate = { presentCardTimeoutMs: "10000" };
    // @ts-expect-error InPersonDonationSettingsUpdate.promptTimeoutMs retains its concrete type alongside null.
    const invalidNullable7: Types.management.InPersonDonationSettingsUpdate = { promptTimeoutMs: "10000" };
    // @ts-expect-error InPersonDonationSettingsUpdate.storeIds retains its concrete type alongside null.
    const invalidNullable8: Types.management.InPersonDonationSettingsUpdate = { storeIds: 42 };
    // @ts-expect-error OnlineDonationSettingsUpdate.defaultAmount retains its concrete type alongside null.
    const invalidNullable9: Types.management.OnlineDonationSettingsUpdate = { defaultAmount: 42 };
    // @ts-expect-error OnlineDonationSettingsUpdate.donationType retains its concrete type alongside null.
    const invalidNullable10: Types.management.OnlineDonationSettingsUpdate = { donationType: true };
    // @ts-expect-error OnlineDonationSettingsUpdate.merchantAccounts retains its concrete type alongside null.
    const invalidNullable11: Types.management.OnlineDonationSettingsUpdate = { merchantAccounts: 42 };
    // @ts-expect-error OnlineDonationSettingsUpdate.storeIds retains its concrete type alongside null.
    const invalidNullable12: Types.management.OnlineDonationSettingsUpdate = { storeIds: 42 };
    void [invalidNullable0, invalidNullable1, invalidNullable2, invalidNullable3, invalidNullable4, invalidNullable5, invalidNullable6, invalidNullable7, invalidNullable8, invalidNullable9, invalidNullable10, invalidNullable11, invalidNullable12];
}

function checkRejectedDonationAssignments(): void {
    // @ts-expect-error campaign create requires name and nonprofitCauseId.
    const noCause: Types.management.DonationCampaignRequest = { name: "Test campaign" };
    // @ts-expect-error campaign create requires name.
    const noName: Types.management.DonationCampaignRequest = { nonprofitCauseId: "cause/1" };
    // @ts-expect-error nonprofit search body requires accountHolderIds when supplied.
    const noHolders: Types.management.ListNonprofitsRequest = {};
    // @ts-expect-error default amounts for creation require currencyCode.
    const noCurrency: Types.management.DonationAmount = { amounts: [] };
    // @ts-expect-error default amounts for creation require amounts.
    const noAmounts: Types.management.DonationAmount = { currencyCode: "EUR" };
    // @ts-expect-error in-person create requires displayTextField.
    const noDisplay: Types.management.InPersonDonationSettings = { donationFlow: management.DonationFlow.OneStep };
    // @ts-expect-error in-person create requires donationFlow.
    const noFlow: Types.management.InPersonDonationSettings = { displayTextField: management.DisplayTextField.CauseName };
    // @ts-expect-error campaign timestamps use Date, not ISO strings.
    const wrongDate: Types.management.DonationCampaign = { ...publicDonation, activatedAt: "2026-06-18T10:28:59.820Z" };
    // @ts-expect-error update name is optional but not nullable.
    const nullName: Types.management.DonationCampaignUpdate = { name: null };
    // @ts-expect-error update displayTextField is optional but not nullable.
    const nullDisplay: Types.management.InPersonDonationSettingsUpdate = { displayTextField: null };
    // @ts-expect-error update donationFlow is optional but not nullable.
    const nullFlow: Types.management.InPersonDonationSettingsUpdate = { donationFlow: null };
    // @ts-expect-error collection wire name is campaigns, not data.
    const campaignData: Types.management.ListDonationCampaignsResponse = { itemsTotal: 0, pagesTotal: 0, data: [] };
    // @ts-expect-error collection wire name is nonprofits, not data.
    const nonprofitData: Types.management.ListNonprofitsResponse = { itemsTotal: 0, pagesTotal: 0, data: [] };
    // @ts-expect-error collection remains optional to read.
    const guaranteedCampaigns: Types.management.DonationCampaign[] = donationList.campaigns;
    // @ts-expect-error collection remains optional to read.
    const guaranteedNonprofits: Types.management.Nonprofit[] = nonprofitList.nonprofits;
    // @ts-expect-error campaign transitions require the public enum.
    const badTransition: Types.management.CampaignStatusTransition = "pause";
    // @ts-expect-error campaign status requires the public enum.
    const badStatus: Types.management.DonationCampaignStatus = "paused";
    // @ts-expect-error donation flow requires the public enum.
    const badFlow: Types.management.DonationFlow = "threeStep";
    // @ts-expect-error display field requires the public enum.
    const badDisplay: Types.management.DisplayTextField = "name";
    // @ts-expect-error donation type requires the public enum.
    const badType: Types.management.DonationType = "percentage";
    void [noCause, noName, noHolders, noCurrency, noAmounts, noDisplay, noFlow, wrongDate,
        nullName, nullDisplay, nullFlow, campaignData, nonprofitData, guaranteedCampaigns, guaranteedNonprofits,
        badTransition, badStatus, badFlow, badDisplay, badType];
}

test("public donation types support required creates, partial updates and all 13 nullable update fields", () => {
    expect(donationCreate.inPerson?.displayTextField).toBe("causeName");
    expect(donationUpdate.accountHolderIds).toBeNull();
    expect(donationUpdate.inPerson?.donationType).toBeNull();
    expect(donationUpdate.online?.defaultAmount).toBeNull();
    expect([omittedDonationUpdate, partialDonationAmount]).toEqual([{}, {}]);
    expect(nullDonationChannels).toEqual({ inPerson: null, online: null });
    expect(publicDonation.activatedAt).toBeInstanceOf(Date);
    expect(publicDonation.endedAt).toBeInstanceOf(Date);
    expect([donationList, nonprofitList]).toEqual([{ itemsTotal: 0, pagesTotal: 0 }, { itemsTotal: 0, pagesTotal: 0 }]);
    expect(typeof checkRejectedDonationAssignments).toBe("function");
    expect(typeof checkNullableDonationFields).toBe("function");
});

const paymentSettings: Types.management.Payment = {
    manualKeyEntry: { maxAmount: 10000 },
    preAuthorization: { enabled: true, excludedFundingSources: [management.PreAuthorization.ExcludedFundingSourcesEnum.Debit] },
    transactionLimits: { minAmount: 100, maxAmount: 100000 }
};
const clearedPaymentSettings: Types.management.Payment = { manualKeyEntry: null, preAuthorization: null, transactionLimits: null };
const clearedPaymentFields: Types.management.Payment = {
    manualKeyEntry: { maxAmount: null }, preAuthorization: { enabled: null, excludedFundingSources: null },
    transactionLimits: { minAmount: null, maxAmount: null }
};
const klarnaRegions: Types.management.KlarnaInfo.RegionEnum[] = [management.KlarnaInfo.RegionEnum.Us, management.KlarnaInfo.RegionEnum.Ca,
    management.KlarnaInfo.RegionEnum.Na];
const klarnaResponseRegions: Types.management.KlarnaResponseInfo.RegionEnum[] = [management.KlarnaResponseInfo.RegionEnum.Us,
    management.KlarnaResponseInfo.RegionEnum.Ca, management.KlarnaResponseInfo.RegionEnum.Na];

function checkRejectedPaymentSettings(): void {
    // @ts-expect-error excluded funding sources accept only the public enum.
    const badSource: Types.management.PreAuthorization = { excludedFundingSources: ["credit"] };
    // @ts-expect-error maxAmount is numeric.
    const badMax: Types.management.ManualKeyEntry = { maxAmount: "10000" };
    // @ts-expect-error minAmount is numeric.
    const badMin: Types.management.TransactionLimits = { minAmount: "1" };
    // @ts-expect-error enabled is boolean.
    const badEnabled: Types.management.PreAuthorization = { enabled: "true" };
    // @ts-expect-error optional transaction limits cannot be read as guaranteed.
    const guaranteedLimits: Types.management.TransactionLimits = paymentSettings.transactionLimits;
    // @ts-expect-error Klarna regions accept only the public enum.
    const badRegion: Types.management.KlarnaInfo = { disputeEmail: "", supportEmail: "", region: "MX" };
    void [badSource, badMax, badMin, badEnabled, guaranteedLimits, badRegion];
}

test("public types support new terminal payment settings and Klarna US/CA regions", () => {
    expect(paymentSettings.preAuthorization?.excludedFundingSources).toEqual(["debit"]);
    expect(clearedPaymentSettings).toEqual({ manualKeyEntry: null, preAuthorization: null, transactionLimits: null });
    expect(clearedPaymentFields.transactionLimits).toEqual({ minAmount: null, maxAmount: null });
    expect(Object.values(management.PreAuthorization.ExcludedFundingSourcesEnum)).toEqual(["debit", "prepaid"]);
    expect([klarnaRegions, klarnaResponseRegions]).toEqual([["US", "CA", "NA"], ["US", "CA", "NA"]]);
    expect(typeof checkRejectedPaymentSettings).toBe("function");
});
