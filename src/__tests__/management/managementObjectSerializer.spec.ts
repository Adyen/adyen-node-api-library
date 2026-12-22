import { management } from "../../typings";
import * as requests from "../../__mocks__/management/requests";
import * as responses from "../../__mocks__/management/responses";

const { ObjectSerializer } = management;
const json = (value: unknown): unknown => JSON.parse(JSON.stringify(value));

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
