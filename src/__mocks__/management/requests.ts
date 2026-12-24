import { management } from "../../typings";

export const createMerchantRequest = {
    "companyId": "YOUR_COMPANY_ACCOUNT",
    "legalEntityId": "YOUR_LEGAL_ENTITY_ID",
    "businessLineId": "YOUR_BUSINESS_LINE_ID",
    "description": "YOUR_DESCRIPTION",
    "reference": "YOUR_OWN_REFERENCE"
};

export const allowedOrigin = {
    "_links": { "self": { "href": "string" } },
    "domain": "string",
    "id": "string"
};

export const createMerchantApiCredentialRequest = {
    "roles": [
        "Checkout webservice role"
    ],
    "allowedOrigins": [
        "https://www.mystore.com"
    ]
};

export const updateMerchantApiCredentialRequest = {
    "active": false,
    "allowedOrigins": ["string"],
    "description": "string",
    "roles": ["string"]
};

export const paymentMethodSetupInfo = {
    "type": "visa",
    "currencies": [
        "USD"
    ],
    "countries": [
        "US"
    ]
};

export const updatePaymentMethodInfo = {
    "countries": ["string"],
    "currencies": ["string"],
    "enabled": false
};

export const payoutSettingsRequest = {
    "enabled": false,
    "enabledFromDate": "string",
    "transferInstrumentId": "string"
};

export const updatePayoutSettingsRequest = { "enabled": false };

export const shippingLocation = {
    "name": "YOUR_MERCHANT_ACCOUNT Barcelona depot",
    "address": {
        "companyName": "YOUR_COMPANY",
        "streetAddress": "El quinto pino 42",
        "postalCode": "08012",
        "city": "Barcelona",
        "stateOrProvince": "",
        "country": "ES"
    },
    "contact": {
        "firstName": "Rita",
        "lastName": "Perengano",
        "phoneNumber": "+34 93 1234567",
        "email": "Rita.Perengano@company.com"
    }
};

export const terminalOrderRequest = {
    "shippingLocation": "S2-73536B20665526704F30792642212044452F714622375D477270",
    "items": [
        {
            "id": "TBOX-V400m-684-EU",
            "name": "V400m Package",
            "quantity": 1
        },
        {
            "id": "PART-287001-EU",
            "name": "Bluetooth Charging Base - V400m",
            "quantity": 2
        },
        {
            "id": "PART-620222-EU",
            "name": "Receipt Roll",
            "quantity": 20
        }
    ]
};

export const logo = {
    "data": ""
};

export const terminalSettings = {
    "hardware": {
        "accessibility": {
            "showAccessibilityButton": false,
            "supportAccessibility": true
        },
        "maintenanceInterval": 180,
        "volume": {
            "contactless": 25,
            "error": null,
            "normal": 80
        }
    },
    "connectivity": {
        "sim2Apn": ""
    },
    "passcodes": {
        "screenLockEnabled": false
    },
    "payment": {
        "preferredAlternativePaymentMethod": "twint_pos"
    },
    "receiptOptions": {
        "headerLine1Format": management.ReceiptOptions.HeaderLine1FormatEnum.Normal,
        "headerLine2Format": management.ReceiptOptions.HeaderLine2FormatEnum.Emphasis
    },
    "standalone": {
        "merchantReference": "",
        "showMerchantReference": false,
        "showStandalonePaymentButton": true
    },
    "showCalculatedPercentageTippingAmount": false,
    "skipTipConfirmationOnTerminal": true,
    "surcharge": {
        "disclosureOnPresentCard": false
    },
    "wifiProfiles": {
        "profiles": [
            {
                "authType": "wpa-eap",
                "autoWifi": false,
                "bssType": "infra",
                "channel": 0,
                "defaultProfile": true,
                "eap": "peap",
                "eapCaCert": {
                    "data": "MD1rKS05M2JqRVFNQ...RTtLH1tLWo=",
                    "name": "eap-peap-ca.pem"
                },
                "eapIdentity": "admin",
                "eapIntermediateCert": {
                    "data": "PD3tUS1CRDdJTiGDR...EFoLS0tLQg=",
                    "name": "eap-peap-client.pem"
                },
                "eapPwd": "EAP_PEAP_PASSWORD",
                "hiddenSsid": false,
                "name": "Profile-eap-peap-1",
                "ssid": "your-network",
                "wsec": "ccmp"
            },
            {
                "authType": "wpa-psk",
                "autoWifi": false,
                "bssType": "infra",
                "channel": 0,
                "defaultProfile": false,
                "hiddenSsid": false,
                "name": "Profile-guest-wifi",
                "psk": "WIFI_PASSWORD",
                "ssid": "your-network",
                "wsec": "ccmp"
            }
        ],
        "settings": {
            "band": "2.4GHz",
            "roaming": true,
            "timeout": 5
        }
    }
};

export const nullableTerminalSettings = {
    "hardware": {
        "accessibility": {
            "showAccessibilityButton": null,
            "supportAccessibility": null
        },
        "volume": {
            "contactless": null,
            "error": null,
            "normal": null
        }
    },
    "connectivity": {
        "sim2Apn": null
    },
    "passcodes": {
        "screenLockEnabled": null
    },
    "receiptOptions": {
        "headerLine1Format": null,
        "headerLine2Format": null
    },
    "standalone": {
        "showMerchantReference": null
    },
    "showCalculatedPercentageTippingAmount": null,
    "skipTipConfirmationOnTerminal": null
};

export const createCompanyUserRequest = {
    "username": "sdk-user",
    "email": "sdk@example.test",
    "name": {
        "firstName": "SDK",
        "lastName": "Test"
    },
    "accountAccess": {
        "accountGroups": [],
        "company": false,
        "merchantAccounts": ["merchant-1"]
    }
};

export const createStoreRequest = {
    "address": {
        "country": "JP"
    },
    "description": "Tokyo store",
    "phoneNumber": "+81312345678",
    "shopperStatement": "SDK Store",
    "localizedInformation": {
        "localShopperStatement": [],
        "localStoreName": [
            { "script": "ja-Kana", "value": "ﾄｳｷｮｳ" },
            { "script": "ja-Hani", "value": "東京" }
        ],
        "localizedAddress": [
            {
                "script": management.JapaneseLocalizedAddress.ScriptEnum.JaKana,
                "fields": {
                    "building": "",
                    "city": "ﾄｳｷｮｳ",
                    "district": "ﾁﾖﾀﾞ",
                    "line1": "1-1",
                    "postalCode": "1000001",
                    "prefecture": "ﾄｳｷｮｳ"
                }
            },
            {
                "script": management.JapaneseLocalizedAddress.ScriptEnum.JaHani,
                "fields": {
                    "city": "東京",
                    "line1": "1-1",
                    "prefecture": "東京"
                }
            }
        ]
    }
};

export const splitConfiguration = {
    "description": "Card usage splits",
    "rules": [
        {
            "cardUsageType": management.SplitConfigurationRule.CardUsageTypeEnum.Commercial,
            "currency": "EUR",
            "fundingSource": management.SplitConfigurationRule.FundingSourceEnum.Credit,
            "paymentMethod": "visa",
            "shopperInteraction": management.SplitConfigurationRule.ShopperInteractionEnum.Pos,
            "splitLogic": {
                "commission": {
                    "fixedAmount": 0
                },
                "dcc": {
                    "accountHolderPercentage": 0
                }
            }
        }
    ]
};

export const createMerchantUserRequest = {
    "name": {
        "firstName": "John",
        "lastName": "Smith"
    },
    "username": "johnsmith",
    "email": "john.smith@example.com",
    "timeZoneCode": "Europe/Amsterdam",
    "roles": [
        "Merchant standard role"
    ],
    "associatedMerchantAccounts": [
        "YOUR_MERCHANT_ACCOUNT"
    ]
};

export const createMerchantUserRequestInvalidEmail = {
    "name": {
        "firstName": "John",
        "lastName": "Smith"
    },
    "username": "johnsmith",
    "email": "invalidemail",
    "timeZoneCode": "Europe/Amsterdam",
    "roles": [
        "Merchant standard role"
    ],
    "associatedMerchantAccounts": [
        "YOUR_MERCHANT_ACCOUNT"
    ]
};

export const updateMerchantUserRequest = {
    "accountGroups": ["string"],
    "active": false,
    "email": "string",
    "name": {
        "firstName": "string",
        "lastName": "string"
    },
    "roles": ["string"],
    "timeZoneCode": "string"
};

export const createMerchantWebhookRequest = {
    "acceptsExpiredCertificate": false,
    "acceptsSelfSignedCertificate": false,
    "acceptsUntrustedRootCertificate": false,
    "active": false,
    "additionalSettings": {
        "includeEventCodes": ["string"],
        "properties": { "sample": false }
    },
    "communicationFormat": "HTTP",
    "description": "string",
    "networkType": "LOCAL",
    "password": "string",
    "populateSoapActionHeader": false,
    "sslVersion": "HTTP",
    "type": "string",
    "url": "string",
    "username": "string"
};

export const updateMerchantWebhookRequest = {
    "acceptsExpiredCertificate": false,
    "acceptsSelfSignedCertificate": false,
    "acceptsUntrustedRootCertificate": false,
    "active": false,
    "additionalSettings": {
        "includeEventCodes": ["string"],
        "properties": { "sample": false }
    },
    "communicationFormat": "HTTP",
    "description": "string",
    "networkType": "LOCAL",
    "password": "string",
    "populateSoapActionHeader": false,
    "sslVersion": "HTTP",
    "url": "string",
    "username": "string"
};

export const testWebhookRequest = {
    "notification": {
        "amount": {
            "currency": "string",
            "value": 0
        },
        "eventCode": "string",
        "eventDate": "string",
        "merchantReference": "string",
        "paymentMethod": "string",
        "reason": "string",
        "success": false
    },
    "types": ["string"]
};

export const additionalPaymentMethodSetups = {
    ancv: { type: management.PaymentMethodSetupInfo.TypeEnum.Ancv, ancv: { shopId: "shop-1" } },
    boncard: { type: management.PaymentMethodSetupInfo.TypeEnum.Boncard, boncard: { terminalId: "terminal-1" } },
    ebt: { type: management.PaymentMethodSetupInfo.TypeEnum.Ebt, ebt: { fnaNumber: "1234567" } },
    pix: { type: management.PaymentMethodSetupInfo.TypeEnum.Pix, pix: { allowPayByBank: false, allowRecurring: true } },
    canadianPayByBank: { type: management.PaymentMethodSetupInfo.TypeEnum.PaybybankPlaidCa,
        paybybank_plaid_ca: { transactionDescription: { doingBusinessAsName: "Test store" } } },
    carnet: { type: management.PaymentMethodSetupInfo.TypeEnum.Carnet,
        carnet: { addMccAcronym: false, transactionDescription: { doingBusinessAsName: "Test store" } } },
    alipayPlus: { type: management.PaymentMethodSetupInfo.TypeEnum.AlipayPlusTruemoney,
        alipayPlus: { branchName: "Test branch", merchantMobileAppName: "", productServiceDescription: "Books",
            settlementCurrencyCode: "THB" } },
    cashapp: { type: management.PaymentMethodSetupInfo.TypeEnum.Cashapp },
    directDebitAu: { type: management.PaymentMethodSetupInfo.TypeEnum.DirectdebitAu },
    wero: { type: management.PaymentMethodSetupInfo.TypeEnum.Wero }
} satisfies Record<string, management.PaymentMethodSetupInfo>;

export const additionalPaymentMethodUpdates = {
    boncard: { boncard: { terminalId: "terminal-2" } },
    cashapp: { cashapp: { logoUrl: "https://example.com/logo.png", merchantName: "" } },
    ebt: { ebt: { fnaNumber: "7654321" } },
    canadianPayByBank: { paybybank_plaid_ca: { transactionDescription: { doingBusinessAsName: "Updated store" } } }
} satisfies Record<string, management.UpdatePaymentMethodInfo>;

// Inert strings for SDK mapping tests, not a real CSR or certificate.
export const clientCertificateRequest: management.ClientCertificateRequest = {
    apiCredential: "credential-1",
    certificateSigningRequest: "TEST-ONLY-CERTIFICATE-SIGNING-REQUEST"
};

export const createThemeRequest: management.CreateThemeRequest = {
    mode: management.ThemeMode.Dark,
    name: "Night theme"
};

export const themeUpdateRequest: management.ThemeUpdateRequest = {
    mode: management.ThemeUpdateRequest.ModeEnum.Light,
    name: ""
};

export const valuelinkPaymentMethod: management.PaymentMethodSetupInfo = {
    type: management.PaymentMethodSetupInfo.TypeEnum.Valuelink,
    valuelink: {
        alternateMerchantNumber: "alternate-1",
        authorisationMid: "value-mid",
        pinSupport: management.ValuelinkInfo.PinSupportEnum.Pin
    }
};


export const donationCampaignRequest: management.DonationCampaignRequest = {
    accountHolderIds: ["holder/1"], name: "Test campaign", nonprofitCauseId: "cause/1",
    inPerson: {
        defaultAmount: { amounts: [100, 200], currencyCode: "EUR" },
        displayTextField: management.DisplayTextField.CauseName,
        donationFlow: management.DonationFlow.TwoStep,
        donationType: management.DonationType.FixedAmounts,
        merchantAccounts: ["merchant-1"], presentCardTimeoutMs: 5000, promptTimeoutMs: 15000,
        storeIds: ["store/1"]
    },
    online: {
        defaultAmount: { amounts: [50, 100], currencyCode: "EUR" },
        donationType: management.DonationType.FixedAmountsRoundup,
        merchantAccounts: ["merchant-1"], storeIds: []
    }
};

export const donationCampaignUpdate: management.DonationCampaignUpdate = {
    accountHolderIds: [], name: "Updated campaign",
    inPerson: {
        defaultAmount: { amounts: [], currencyCode: "USD" },
        displayTextField: management.DisplayTextField.NonprofitName,
        donationFlow: management.DonationFlow.OneStep,
        donationType: management.DonationType.Roundup,
        merchantAccounts: [], presentCardTimeoutMs: 15000, promptTimeoutMs: 5000, storeIds: []
    },
    online: { defaultAmount: {}, donationType: management.DonationType.Roundup, merchantAccounts: [], storeIds: [] }
};

export const nullableDonationCampaignUpdate: management.DonationCampaignUpdate = {
    accountHolderIds: null,
    inPerson: { defaultAmount: null, donationType: null, merchantAccounts: null,
        presentCardTimeoutMs: null, promptTimeoutMs: null, storeIds: null },
    online: { defaultAmount: null, donationType: null, merchantAccounts: null, storeIds: null }
};

export const listNonprofitsRequest: management.ListNonprofitsRequest = { accountHolderIds: ["holder/1"] };
