import { management } from "../../typings";
import * as requests from "../../__mocks__/management/requests";
import * as responses from "../../__mocks__/management/responses";

const { ObjectSerializer } = management;
const json = (value: unknown): unknown => JSON.parse(JSON.stringify(value));

describe("Management payment-method additions serialization", () => {
    test.each(["ancv", "boncard", "ebt", "pix", "canadianPayByBank", "carnet", "alipayPlus", "cashapp", "directDebitAu", "wero"] as const)(
        "%s setup matches independently specified wire JSON", name => {
            const input = requests.additionalPaymentMethodSetups[name];
            const expected = responses.paymentMethodSetupBodies[name];
            expect(json(ObjectSerializer.serialize(input, "PaymentMethodSetupInfo"))).toEqual(expected);
            expect(json(ObjectSerializer.deserialize(expected, "PaymentMethodSetupInfo"))).toEqual(input);
        }
    );

    test.each(["boncard", "cashapp", "ebt", "canadianPayByBank"] as const)("%s update retains its exact wire name", name => {
        expect(json(ObjectSerializer.serialize(requests.additionalPaymentMethodUpdates[name], "UpdatePaymentMethodInfo")))
            .toEqual(responses.paymentMethodUpdateBodies[name]);
        expect(json(ObjectSerializer.deserialize(responses.paymentMethodUpdateBodies[name], "UpdatePaymentMethodInfo")))
            .toEqual(requests.additionalPaymentMethodUpdates[name]);
    });

    const models: Array<[string, unknown, object]> = [
        ["AncvInfo", management.AncvInfo, { shopId: "shop-1" }],
        ["AncvResponseInfo", management.AncvResponseInfo, { shopId: "" }],
        ["BoncardInfo", management.BoncardInfo, { terminalId: "terminal-1" }],
        ["BoncardResponseInfo", management.BoncardResponseInfo, { terminalId: "" }],
        ["BoncardUpdateInfo", management.BoncardUpdateInfo, { terminalId: "" }],
        ["EbtInfo", management.EbtInfo, { fnaNumber: "1234567" }],
        ["EbtResponseInfo", management.EbtResponseInfo, { fnaNumber: "" }],
        ["EbtUpdateInfo", management.EbtUpdateInfo, { fnaNumber: "7654321" }],
        ["PixInfo", management.PixInfo, { allowPayByBank: false, allowRecurring: true }],
        ["PixResponseInfo", management.PixResponseInfo, { allowPayByBank: false, allowRecurring: true }],
        ["CashAppUpdateInfo", management.CashAppUpdateInfo, { logoUrl: "https://example.com/logo.png", merchantName: "" }],
        ["CarnetInfo", management.CarnetInfo, { addMccAcronym: false, transactionDescription: { doingBusinessAsName: "Test store" } }],
        ["AssociatedPaymentMethod", management.AssociatedPaymentMethod, { enabled: false, id: "associated-1", type: "wero" }]
    ];
    test.each(models)("%s has a registered attribute map and concrete class", (type, cls, expected) => {
        expect(json(ObjectSerializer.serialize({ ...expected, notAnApiField: true }, type))).toEqual(expected);
        const result = ObjectSerializer.deserialize({ ...expected, notAnApiField: true }, type);
        expect(result).toBeInstanceOf(cls);
        expect(json(result)).toEqual(expected);
    });

    test("retains the previous Carnet input shape", () => {
        const previous: management.GenericPmWithTdiInfo = { transactionDescription: { doingBusinessAsName: "Legacy store" } };
        const input: management.PaymentMethodSetupInfo = { type: management.PaymentMethodSetupInfo.TypeEnum.Carnet, carnet: previous };
        expect(json(ObjectSerializer.serialize(input, "PaymentMethodSetupInfo"))).toEqual({
            type: "carnet", carnet: { transactionDescription: { doingBusinessAsName: "Legacy store" } }
        });
    });

    test("maps the added response fields, nested classes and eight error-type values", () => {
        const input = responses.paymentMethodsWithAdditions;
        expect(json(ObjectSerializer.serialize(input, "PaymentMethodResponse"))).toEqual(input);
        const result = ObjectSerializer.deserialize(input, "PaymentMethodResponse");
        expect(json(result)).toEqual(input);
        expect(result.data[0].ancv).toBeInstanceOf(management.AncvResponseInfo);
        expect(result.data[0].boncard).toBeInstanceOf(management.BoncardResponseInfo);
        expect(result.data[0].ebt).toBeInstanceOf(management.EbtResponseInfo);
        expect(result.data[0].pix).toBeInstanceOf(management.PixResponseInfo);
        expect(result.data[0].paybybank_plaid_ca).toBeInstanceOf(management.PayByBankPlaidResponseInfo);
        expect(result.data[0].associatedPaymentMethods[0]).toBeInstanceOf(management.AssociatedPaymentMethod);
        expect(result.typesWithErrors).toEqual(["ancv", "boncard", "cashapp", "directdebit_AU", "ebt", "paybybank_plaid_ca", "pix", "wero"]);
    });

    test("omits undefined additions and retains false, empty strings and empty arrays", () => {
        const input: management.PaymentMethod = {
            id: "payment-1",
            ancv: undefined, boncard: undefined, ebt: undefined, paybybank_plaid_ca: undefined,
            pix: { allowPayByBank: false, allowRecurring: false }, associatedPaymentMethods: [], merchantCategoryCode: "", mid: ""
        };
        const expected = { id: "payment-1", pix: { allowPayByBank: false, allowRecurring: false }, associatedPaymentMethods: [], merchantCategoryCode: "", mid: "" };
        expect(json(ObjectSerializer.serialize(input, "PaymentMethod"))).toEqual(expected);
        expect(json(ObjectSerializer.deserialize(expected, "PaymentMethod"))).toEqual(expected);
    });
});

describe("Management client-certificate and theme serialization", () => {
    const models: Array<[string, unknown, object]> = [
        ["ClientCertificateRequest", management.ClientCertificateRequest, {
            apiCredential: "credential-1", certificateSigningRequest: "TEST-ONLY-CERTIFICATE-SIGNING-REQUEST"
        }],
        ["ClientCertificateWithChain", management.ClientCertificateWithChain, responses.clientCertificate],
        ["CertificateSearchResponse", management.CertificateSearchResponse, responses.certificateSearchResponse],
        ["DefaultErrorResponseEntity", management.DefaultErrorResponseEntity, responses.defaultErrorResponse],
        ["CreateThemeRequest", management.CreateThemeRequest, { mode: "dark", name: "Night theme" }],
        ["CreateThemeResponse", management.CreateThemeResponse, responses.createThemeResponse],
        ["ThemeSummary", management.ThemeSummary, { id: "theme/1", mode: "dark", name: "Night theme" }],
        ["ThemeAsset", management.ThemeAsset, responses.themeAsset],
        ["ThemeWithAssetDetails", management.ThemeWithAssetDetails, responses.themeWithAssets],
        ["ListThemesResponse", management.ListThemesResponse, responses.listThemesResponse],
        ["ThemeUpdateRequest", management.ThemeUpdateRequest, { mode: "light", name: "" }],
        ["UpdateThemeResponse", management.UpdateThemeResponse, responses.updateThemeResponse]
    ];
    test.each(models)("%s maps API fields in both directions", (type, cls, expected) => {
        expect(json(ObjectSerializer.serialize({ ...expected, notAnApiField: true }, type))).toEqual(expected);
        const result = ObjectSerializer.deserialize({ ...expected, notAnApiField: true }, type);
        expect(result).toBeInstanceOf(cls);
        expect(json(result)).toEqual(expected);
    });

    test("maps typed theme requests to literal mode values", () => {
        expect(json(ObjectSerializer.serialize(requests.createThemeRequest, "CreateThemeRequest")))
            .toEqual({ mode: "dark", name: "Night theme" });
        expect(json(ObjectSerializer.serialize(requests.themeUpdateRequest, "ThemeUpdateRequest")))
            .toEqual({ mode: "light", name: "" });
        for (const mode of [management.ThemeMode.Dark, management.ThemeMode.Light]) {
            expect(ObjectSerializer.serialize(mode, "ThemeMode")).toBe(mode);
            expect(ObjectSerializer.deserialize(mode, "ThemeMode")).toBe(mode);
        }
    });

    test.each(["Renamed theme", "", null, undefined])("preserves a nullable or omitted theme name: %j", name => {
        const input: management.ThemeUpdateRequest = { name };
        const expected = name === undefined ? {} : { name };
        expect(json(ObjectSerializer.serialize(input, "ThemeUpdateRequest"))).toEqual(expected);
        expect(json(ObjectSerializer.deserialize(expected, "ThemeUpdateRequest"))).toEqual(expected);
    });

    test.each(["CertificateSearchResponse", "ListThemesResponse"])("%s retains an empty result list", type => {
        const expected = type === "ListThemesResponse" ? { data: [], hasNextPage: false } : { data: [] };
        expect(json(ObjectSerializer.serialize(expected, type))).toEqual(expected);
        expect(json(ObjectSerializer.deserialize(expected, type))).toEqual(expected);
    });

    test("supports omitted error fields and constructs nested validation details", () => {
        expect(json(ObjectSerializer.serialize({}, "DefaultErrorResponseEntity"))).toEqual({});
        expect(json(ObjectSerializer.deserialize({}, "DefaultErrorResponseEntity"))).toEqual({});
        const result = ObjectSerializer.deserialize(responses.defaultErrorResponse, "DefaultErrorResponseEntity");
        expect(result.invalidFields[0]).toBeInstanceOf(management.InvalidField);
        expect(result.invalidFields[0]).toEqual({ name: "name", message: "Invalid value", value: "" });
    });
});

describe("Management additive model serialization", () => {
    test.each(["CompanyUser", "CreateCompanyUserRequest", "CreateCompanyUserResponse", "UpdateCompanyUserRequest"])(
        "%s preserves account access wire fields", type => {
            const input = { accountAccess: { accountGroups: [], company: false, merchantAccounts: ["merchant-1"] } };
            expect(json(ObjectSerializer.serialize(input, type))).toEqual({ accountAccess: responses.companyUser.accountAccess });
            expect(json(ObjectSerializer.deserialize({ accountAccess: responses.companyUser.accountAccess }, type))).toEqual(input);
            expect(json(ObjectSerializer.serialize({ accountAccess: undefined }, type))).toEqual({});
        }
    );

    test("maps nested settings to independently specified API JSON", () => {
        const input: management.TerminalSettings = {
            ...responses.terminalSettings,
            hardware: { displayMaximumBackLight: 75, accessibility: { showAccessibilityButton: false, supportAccessibility: true },
                maintenanceInterval: 180, volume: { contactless: 25, error: null, normal: 80 } },
            connectivity: { sim2Apn: "" }, passcodes: { screenLockEnabled: false },
            payment: { preferredAlternativePaymentMethod: "twint_pos" },
            receiptOptions: { headerLine1Format: management.ReceiptOptions.HeaderLine1FormatEnum.Normal,
                headerLine2Format: management.ReceiptOptions.HeaderLine2FormatEnum.Emphasis },
            standalone: { merchantReference: "", showMerchantReference: false, showStandalonePaymentButton: true },
            showCalculatedPercentageTippingAmount: false, skipTipConfirmationOnTerminal: true,
            surcharge: { disclosureOnPresentCard: false }
        };
        expect(json(ObjectSerializer.serialize(input, "TerminalSettings"))).toEqual(responses.terminalSettings);
        expect(json(ObjectSerializer.deserialize(responses.terminalSettings, "TerminalSettings"))).toEqual(input);
    });

    test("preserves explicitly nullable settings and omits undefined fields in final JSON", () => {
        expect(json(ObjectSerializer.serialize(requests.nullableTerminalSettings, "TerminalSettings"))).toEqual(requests.nullableTerminalSettings);
        expect(json(ObjectSerializer.deserialize(requests.nullableTerminalSettings, "TerminalSettings"))).toEqual(requests.nullableTerminalSettings);
        const omitted: management.TerminalSettings = {
            hardware: { accessibility: { showAccessibilityButton: undefined }, volume: { normal: undefined } },
            connectivity: { sim2Apn: undefined }, passcodes: { screenLockEnabled: undefined },
            receiptOptions: { headerLine1Format: undefined }, standalone: { merchantReference: undefined },
            showCalculatedPercentageTippingAmount: undefined, skipTipConfirmationOnTerminal: undefined
        };
        const expected = { hardware: { accessibility: {}, volume: {} }, connectivity: {}, passcodes: {},
            receiptOptions: {}, standalone: {} };
        expect(json(ObjectSerializer.serialize(omitted, "TerminalSettings"))).toEqual(expected);
        expect(json(ObjectSerializer.deserialize(expected, "TerminalSettings"))).toEqual(expected);
    });

    test.each(["ja-Kana", "ja-Hani"])("constructs Japanese addresses for script %s", script => {
        const raw = responses.store.localizedInformation.localizedAddress.find(address => address.script === script)!;
        const input: management.JapaneseLocalizedAddress = {
            fields: raw.fields,
            script: script === "ja-Kana" ? management.JapaneseLocalizedAddress.ScriptEnum.JaKana :
                management.JapaneseLocalizedAddress.ScriptEnum.JaHani
        };
        expect(json(ObjectSerializer.serialize(input, "LocalizedInformationLocalizedAddressInner"))).toEqual(raw);
        const result = ObjectSerializer.deserialize(raw, "LocalizedInformationLocalizedAddressInner");
        expect(result).toBeInstanceOf(management.JapaneseLocalizedAddress);
        expect(json(result)).toEqual(raw);
    });

    test("preserves localized names, address fields and empty arrays", () => {
        const localizedInformation = responses.store.localizedInformation;
        expect(json(ObjectSerializer.serialize(requests.createStoreRequest.localizedInformation, "LocalizedInformation"))).toEqual(localizedInformation);
        const result = ObjectSerializer.deserialize(localizedInformation, "LocalizedInformation");
        expect(json(result)).toEqual(localizedInformation);
        expect(result.localizedAddress[0]).toBeInstanceOf(management.JapaneseLocalizedAddress);
        expect(result.localizedAddress[1]).toBeInstanceOf(management.JapaneseLocalizedAddress);
        const empty: management.LocalizedInformation = { localShopperStatement: [], localStoreName: [], localizedAddress: [] };
        expect(json(ObjectSerializer.serialize(empty, "LocalizedInformation"))).toEqual(empty);
        expect(json(ObjectSerializer.deserialize(empty, "LocalizedInformation"))).toEqual(empty);
    });

    test.each(["commercial", "consumer", "ANY"])("preserves card usage %s in rule and update models", value => {
        for (const type of ["SplitConfigurationRule", "UpdateSplitConfigurationRuleRequest"]) {
            expect(json(ObjectSerializer.serialize({ cardUsageType: value }, type))).toEqual({ cardUsageType: value });
            expect(json(ObjectSerializer.deserialize({ cardUsageType: value }, type))).toEqual({ cardUsageType: value });
            expect(json(ObjectSerializer.serialize({}, type))).toEqual({});
        }
    });

    test.each(["SplitConfigurationLogic", "UpdateSplitConfigurationLogicRequest"])("%s maps DCC percentage without losing zero", type => {
        const expected = { commission: { fixedAmount: 0 }, dcc: { accountHolderPercentage: 0 } };
        expect(json(ObjectSerializer.serialize(expected, type))).toEqual(responses.splitConfiguration.rules[0].splitLogic);
        expect(json(ObjectSerializer.deserialize(expected, type))).toEqual(expected);
        expect(json(ObjectSerializer.serialize({ commission: {} }, type))).toEqual({ commission: {} });
    });

    test("retains both firmware fields and their exact wire keys", () => {
        const input: management.Terminal = { id: "NYC1-123", applicationFirmwareVersion: "1.2.3", bluetoothFirmwareVersion: "4.5.6" };
        expect(json(ObjectSerializer.serialize(input, "Terminal"))).toEqual(responses.terminal);
        expect(json(ObjectSerializer.deserialize(responses.terminal, "Terminal"))).toEqual(input);
    });
});

const actionCases: Array<[management.ScheduleTerminalActionsRequestActionDetails, string, unknown]> = [
    [{ type: management.ForceRebootDetails.TypeEnum.ForceReboot }, "ForceRebootDetails", management.ForceRebootDetails],
    [{ type: management.InstallAndroidAppDetails.TypeEnum.InstallAndroidApp, appId: "app-1" }, "InstallAndroidAppDetails", management.InstallAndroidAppDetails],
    [{ type: management.InstallAndroidCertificateDetails.TypeEnum.InstallAndroidCertificate, certificateId: "cert-1" }, "InstallAndroidCertificateDetails", management.InstallAndroidCertificateDetails],
    [{ type: management.ReleaseUpdateDetails.TypeEnum.ReleaseUpdate, updateAtFirstMaintenanceCall: false }, "ReleaseUpdateDetails", management.ReleaseUpdateDetails],
    [{ type: management.UninstallAndroidAppDetails.TypeEnum.UninstallAndroidApp, appId: "app-1" }, "UninstallAndroidAppDetails", management.UninstallAndroidAppDetails],
    [{ type: management.UninstallAndroidCertificateDetails.TypeEnum.UninstallAndroidCertificate, certificateId: "cert-1" }, "UninstallAndroidCertificateDetails", management.UninstallAndroidCertificateDetails]
];

describe("Management terminal action discriminators", () => {
    test.each(actionCases)("maps %j to %s", (input, type, cls) => {
        const expected = { ...input };
        expect(ObjectSerializer.findCorrectType(input, "ScheduleTerminalActionsRequestActionDetails")).toBe(type);
        expect(json(ObjectSerializer.serialize({ ...input, ignored: "not a wire field" }, "ScheduleTerminalActionsRequestActionDetails"))).toEqual(expected);
        const result = ObjectSerializer.deserialize(expected, "ScheduleTerminalActionsRequestActionDetails");
        expect(result).toBeInstanceOf(cls);
        expect(json(result)).toEqual(expected);
    });

    test.each([{}, { type: "unknown", futureField: 0 }, { script: "unknown", futureField: false }])(
        "preserves an unknown or missing discriminator: %j", input => {
            const type = "script" in input ? "LocalizedInformationLocalizedAddressInner" : "ScheduleTerminalActionsRequestActionDetails";
            expect(ObjectSerializer.findCorrectType(input, type)).toBe(type);
            expect(json(ObjectSerializer.serialize(input, type))).toEqual(input);
            expect(json(ObjectSerializer.deserialize(input, type))).toEqual(input);
        }
    );
});

describe("Merged US debit request processingType optionality", () => {
    test.each(["AccelInfo", "NyceInfo", "PulseInfo", "StarInfo"])("%s omits absent processingType and retains all supported values", type => {
        expect(json(ObjectSerializer.serialize({}, type))).toEqual({});
        for (const value of ["pos", "billpay", "ecom"]) {
            expect(json(ObjectSerializer.serialize({ processingType: value }, type))).toEqual({ processingType: value });
            expect(json(ObjectSerializer.deserialize({ processingType: value }, type))).toEqual({ processingType: value });
        }
    });
});

const responseInfoCases: Array<[keyof typeof responses.paymentMethodEmptyResponseInfos, string, unknown]> = [
    ["accel", "AccelResponseInfo", management.AccelResponseInfo],
    ["applePay", "ApplePayResponseInfo", management.ApplePayResponseInfo],
    ["nyce", "NyceResponseInfo", management.NyceResponseInfo],
    ["payme", "PayMeResponseInfo", management.PayMeResponseInfo],
    ["paypal", "PayPalResponseInfo", management.PayPalResponseInfo],
    ["payto", "PayToResponseInfo", management.PayToResponseInfo],
    ["pulse", "PulseResponseInfo", management.PulseResponseInfo],
    ["sodexo", "SodexoResponseInfo", management.SodexoResponseInfo],
    ["sofort", "SofortResponseInfo", management.SofortResponseInfo],
    ["star", "StarResponseInfo", management.StarResponseInfo],
    ["svs", "SvsResponseInfo", management.SvsResponseInfo],
    ["swish", "SwishResponseInfo", management.SwishResponseInfo],
    ["twint", "TwintResponseInfo", management.TwintResponseInfo],
    ["valuelink", "ValuelinkResponseInfo", management.ValuelinkResponseInfo],
    ["vipps", "VippsResponseInfo", management.VippsResponseInfo],
    ["wechatpay_pos", "WeChatPayPosResponseInfo", management.WeChatPayPosResponseInfo],
    ["wechatpay", "WeChatPayResponseInfo", management.WeChatPayResponseInfo]
];

describe("Management payment method response contracts", () => {
    test.each(responseInfoCases)("%s permits missing and empty %s without defaults", (key, type, cls) => {
        const missing = ObjectSerializer.deserialize({ id: "payment-1" }, "PaymentMethod");
        expect(missing[key]).toBeUndefined();
        expect(ObjectSerializer.deserialize(undefined, type)).toBeUndefined();
        const empty = ObjectSerializer.deserialize(responses.paymentMethodEmptyResponseInfos, "PaymentMethod");
        expect(empty[key]).toBeInstanceOf(cls);
        expect(json(empty[key])).toEqual({});
        expect(json(ObjectSerializer.serialize({}, type))).toEqual({});
        expect(json(ObjectSerializer.serialize({ id: "payment-1", [key]: undefined }, "PaymentMethod"))).toEqual({ id: "payment-1" });
    });

    test.each(responseInfoCases)("%s preserves supplied %s fields and exact wire names", (key, type, cls) => {
        const wire = responses.paymentMethodPopulatedResponseInfos[key];
        const result = ObjectSerializer.deserialize(wire, type);
        expect(result).toBeInstanceOf(cls);
        expect(json(result)).toEqual(wire);
        expect(json(ObjectSerializer.serialize(wire, type))).toEqual(wire);
        const nested = ObjectSerializer.deserialize(responses.paymentMethodPopulatedResponseInfos, "PaymentMethod");
        expect(nested[key]).toBeInstanceOf(cls);
        expect(json(nested[key])).toEqual(wire);
    });

    test.each(["AccelResponseInfo", "NyceResponseInfo", "PulseResponseInfo", "StarResponseInfo"])(
        "%s preserves both network modes and all existing processing types", type => {
            for (const networkProcessingMode of ["auth", "sale"]) {
                expect(ObjectSerializer.serialize(networkProcessingMode, `${type}.NetworkProcessingModeEnum`)).toBe(networkProcessingMode);
                expect(ObjectSerializer.deserialize(networkProcessingMode, `${type}.NetworkProcessingModeEnum`)).toBe(networkProcessingMode);
                for (const processingType of ["pos", "billpay", "ecom"]) {
                    const wire = { networkProcessingMode, processingType };
                    expect(json(ObjectSerializer.serialize(wire, type))).toEqual(wire);
                    expect(json(ObjectSerializer.deserialize(wire, type))).toEqual(wire);
                }
            }
        }
    );

    test("preserves empty strings, empty domains and false without adding defaults", () => {
        const wire = {
            ...responses.paymentMethodPopulatedResponseInfos,
            applePay: { domains: [] },
            payme: { displayName: "", logo: "", supportEmail: "" },
            paypal: { payerId: "", subject: "", directCapture: false },
            valuelink: { alternateMerchantNumber: "", authorisationMid: "", pinSupport: "NO PIN" }
        };
        expect(json(ObjectSerializer.serialize(wire, "PaymentMethod"))).toEqual(wire);
        expect(json(ObjectSerializer.deserialize(wire, "PaymentMethod"))).toEqual(wire);
    });

    test.each(["ValuelinkInfo", "ValuelinkResponseInfo"])("%s maps replacement fields and drops both legacy fields", type => {
        for (const pinSupport of ["PIN", "NO PIN"]) {
            const wire = { alternateMerchantNumber: "alternate-1", authorisationMid: "value-mid", pinSupport };
            const legacy = { ...wire, submitterId: "legacy-submitter", terminalId: "legacy-terminal" };
            expect(json(ObjectSerializer.serialize(legacy, type))).toEqual(wire);
            expect(json(ObjectSerializer.deserialize(legacy, type))).toEqual(wire);
            expect(json(ObjectSerializer.serialize({ ...wire, alternateMerchantNumber: undefined }, type))).toEqual({ authorisationMid: "value-mid", pinSupport });
        }
        const cls = type === "ValuelinkInfo" ? management.ValuelinkInfo : management.ValuelinkResponseInfo;
        expect(cls.getAttributeTypeMap().map(attribute => attribute.baseName)).toEqual(["alternateMerchantNumber", "authorisationMid", "pinSupport"]);
    });
});


const donationModelCases: Array<[string, unknown, object]> = [
    ["DonationAmount", management.DonationAmount, { amounts: [0, 100], currencyCode: "EUR" }],
    ["DonationAmountUpdate", management.DonationAmountUpdate, { amounts: [], currencyCode: "" }],
    ["DonationCampaign", management.DonationCampaign, { id: "campaign/1", name: "Test campaign", nonprofitCause: {}, status: "inactive" }],
    ["DonationCampaignNonprofitCause", management.DonationCampaignNonprofitCause, responses.donationCampaign.nonprofitCause],
    ["DonationCampaignRequest", management.DonationCampaignRequest, responses.donationCampaignRequestBody],
    ["DonationCampaignUpdate", management.DonationCampaignUpdate, responses.donationCampaignUpdateBody],
    ["InPersonDonationSettings", management.InPersonDonationSettings, responses.donationCampaignRequestBody.inPerson],
    ["InPersonDonationSettingsResponse", management.InPersonDonationSettingsResponse, responses.donationCampaign.inPerson],
    ["InPersonDonationSettingsUpdate", management.InPersonDonationSettingsUpdate, responses.donationCampaignUpdateBody.inPerson],
    ["OnlineDonationSettings", management.OnlineDonationSettings, responses.donationCampaignRequestBody.online],
    ["OnlineDonationSettingsResponse", management.OnlineDonationSettingsResponse, responses.donationCampaign.online],
    ["OnlineDonationSettingsUpdate", management.OnlineDonationSettingsUpdate, responses.donationCampaignUpdateBody.online],
    ["ListDonationCampaignsResponse", management.ListDonationCampaignsResponse, { campaigns: [], itemsTotal: 0, pagesTotal: 0 }],
    ["ListNonprofitsRequest", management.ListNonprofitsRequest, { accountHolderIds: [] }],
    ["ListNonprofitsResponse", management.ListNonprofitsResponse, responses.listNonprofits],
    ["Nonprofit", management.Nonprofit, responses.nonprofit],
    ["NonprofitCause", management.NonprofitCause, responses.nonprofit.causes[0]]
];

const nullableDonationFields: Array<[string, string, unknown]> = [
    ["DonationCampaignUpdate", "accountHolderIds", []],
    ["DonationCampaignUpdate", "inPerson", {}],
    ["DonationCampaignUpdate", "online", {}],
    ["InPersonDonationSettingsUpdate", "defaultAmount", {}],
    ["InPersonDonationSettingsUpdate", "donationType", "roundup"],
    ["InPersonDonationSettingsUpdate", "merchantAccounts", []],
    ["InPersonDonationSettingsUpdate", "presentCardTimeoutMs", 0],
    ["InPersonDonationSettingsUpdate", "promptTimeoutMs", 0],
    ["InPersonDonationSettingsUpdate", "storeIds", []],
    ["OnlineDonationSettingsUpdate", "defaultAmount", {}],
    ["OnlineDonationSettingsUpdate", "donationType", "fixedAmounts"],
    ["OnlineDonationSettingsUpdate", "merchantAccounts", []],
    ["OnlineDonationSettingsUpdate", "storeIds", []]
];

describe("Management donation serialization", () => {
    test.each(donationModelCases)("%s preserves its independently specified wire fields", (type, cls, wire) => {
        const result = ObjectSerializer.deserialize({ ...wire, ignored: "not a wire field" }, type);
        expect(result).toBeInstanceOf(cls);
        expect(json(result)).toEqual(wire);
        expect(json(ObjectSerializer.serialize({ ...wire, ignored: "not a wire field" }, type))).toEqual(wire);
    });

    test.each(nullableDonationFields)("%s.%s preserves null, omission and a supplied value", (type, field, value) => {
        for (const supplied of [null, value]) {
            const wire = { [field]: supplied };
            expect(json(ObjectSerializer.serialize(wire, type))).toEqual(wire);
            expect(json(ObjectSerializer.deserialize(wire, type))).toEqual(wire);
        }
        expect(json(ObjectSerializer.serialize({ [field]: undefined }, type))).toEqual({});
        expect(json(ObjectSerializer.deserialize({}, type))).toEqual({});
    });

    test("maps typed create and update fixtures to independent JSON bodies", () => {
        expect(json(ObjectSerializer.serialize(requests.donationCampaignRequest, "DonationCampaignRequest")))
            .toEqual(responses.donationCampaignRequestBody);
        expect(json(ObjectSerializer.serialize(requests.donationCampaignUpdate, "DonationCampaignUpdate")))
            .toEqual(responses.donationCampaignUpdateBody);
        expect(json(ObjectSerializer.serialize(requests.nullableDonationCampaignUpdate, "DonationCampaignUpdate")))
            .toEqual(responses.nullableDonationCampaignUpdateBody);
    });

    test("converts both campaign timestamps to Date and serializes them as ISO timestamps", () => {
        const result = ObjectSerializer.deserialize(responses.donationCampaign, "DonationCampaign");
        expect(result.activatedAt).toBeInstanceOf(Date);
        expect(result.endedAt).toBeInstanceOf(Date);
        expect(result.activatedAt.toISOString()).toBe("2026-06-18T10:28:59.820Z");
        expect(result.endedAt.toISOString()).toBe("2026-06-19T11:30:00.000Z");
        expect(result.nonprofitCause).toBeInstanceOf(management.DonationCampaignNonprofitCause);
        expect(result.inPerson.amounts[0]).toBeInstanceOf(management.DonationAmount);
        expect(result.online.amounts[0]).toBeInstanceOf(management.DonationAmount);
        expect(json(ObjectSerializer.serialize(result, "DonationCampaign"))).toEqual(responses.donationCampaign);
        expect(json(ObjectSerializer.serialize({ activatedAt: undefined, endedAt: undefined }, "DonationCampaign"))).toEqual({});
    });

    test.each([
        ["CampaignStatusTransition", management.CampaignStatusTransition, ["activate", "end"]],
        ["DisplayTextField", management.DisplayTextField, ["causeName", "nonprofitName"]],
        ["DonationCampaignStatus", management.DonationCampaignStatus, ["active", "inactive", "ended"]],
        ["DonationFlow", management.DonationFlow, ["oneStep", "twoStep"]],
        ["DonationType", management.DonationType, ["roundup", "fixedAmounts", "fixedAmountsRoundup"]]
    ] as Array<[string, Record<string, string>, string[]]>)("%s exports and serializes every documented literal", (type, exported, values) => {
        expect(Object.values(exported)).toEqual(values);
        for (const value of values) {
            expect(ObjectSerializer.serialize(value, type)).toBe(value);
            expect(ObjectSerializer.deserialize(value, type)).toBe(value);
        }
    });

    test.each(["ListDonationCampaignsResponse", "ListNonprofitsResponse"])("%s keeps omitted collections and zero totals", type => {
        const wire = { itemsTotal: 0, pagesTotal: 0 };
        const result = ObjectSerializer.deserialize(wire, type);
        expect(json(result)).toEqual(wire);
        expect(json(ObjectSerializer.serialize(wire, type))).toEqual(wire);
        expect(result).not.toHaveProperty("data");
    });

    test.each(["InPersonDonationSettingsResponse", "OnlineDonationSettingsResponse", "DonationCampaignNonprofitCause",
        "DonationAmountUpdate", "DonationCampaignUpdate"])("%s permits an empty object without defaults", type => {
        expect(json(ObjectSerializer.deserialize({}, type))).toEqual({});
        expect(json(ObjectSerializer.serialize({}, type))).toEqual({});
    });
});

describe("Management terminal payment setting serialization", () => {
    test.each([
        ["ManualKeyEntry", management.ManualKeyEntry, { maxAmount: 1 }],
        ["PreAuthorization", management.PreAuthorization, { enabled: true, excludedFundingSources: ["debit", "prepaid"] }],
        ["TransactionLimits", management.TransactionLimits, { minAmount: 0, maxAmount: 999999999 }]
    ] as Array<[string, unknown, object]>)("%s maps its wire fields and drops unknown ones", (type, cls, wire) => {
        const result = ObjectSerializer.deserialize({ ...wire, ignored: true }, type);
        expect(result).toBeInstanceOf(cls);
        expect(json(result)).toEqual(wire);
        expect(json(ObjectSerializer.serialize({ ...wire, ignored: true }, type))).toEqual(wire);
    });

    test.each([
        ["ManualKeyEntry", "maxAmount"], ["PreAuthorization", "enabled"], ["PreAuthorization", "excludedFundingSources"],
        ["TransactionLimits", "minAmount"], ["TransactionLimits", "maxAmount"],
        ["Payment", "manualKeyEntry"], ["Payment", "preAuthorization"], ["Payment", "transactionLimits"]
    ])("%s.%s preserves null and omission", (type, field) => {
        expect(json(ObjectSerializer.serialize({ [field]: null }, type))).toEqual({ [field]: null });
        expect(json(ObjectSerializer.deserialize({ [field]: null }, type))).toEqual({ [field]: null });
        expect(json(ObjectSerializer.serialize({ [field]: undefined }, type))).toEqual({});
    });

    test("Payment keeps existing settings beside the new nested models", () => {
        const wire = { contactlessCurrency: "EUR", hideMinorUnitsInCurrencies: [], preferredAlternativePaymentMethod: "",
            manualKeyEntry: {}, preAuthorization: { excludedFundingSources: [] }, transactionLimits: { minAmount: 0 } };
        const result = ObjectSerializer.deserialize(wire, "Payment");
        expect(result.manualKeyEntry).toBeInstanceOf(management.ManualKeyEntry);
        expect(result.preAuthorization).toBeInstanceOf(management.PreAuthorization);
        expect(result.transactionLimits).toBeInstanceOf(management.TransactionLimits);
        expect(json(result)).toEqual(wire);
        expect(json(ObjectSerializer.serialize(wire, "Payment"))).toEqual(wire);
    });
});

describe("Management Klarna region serialization", () => {
    test.each(["NA", "EU", "CH", "AU", "US", "CA"])("KlarnaInfo and KlarnaResponseInfo preserve region %s", region => {
        const wire = { disputeEmail: "d@example.test", region, supportEmail: "s@example.test" };
        for (const type of ["KlarnaInfo", "KlarnaResponseInfo"]) {
            expect(json(ObjectSerializer.serialize(wire, type))).toEqual(wire);
            expect(json(ObjectSerializer.deserialize(wire, type))).toEqual(wire);
            expect(ObjectSerializer.serialize(region, `${type}.RegionEnum`)).toBe(region);
        }
    });
});
