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
