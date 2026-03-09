export interface PayPalWebhookEvent {
    id: string;
    create_time: string;
    resource_type: string;
    event_type: string;
    summary: string;
    resource: PayPalOrderResource;
    links: PayPalLink[];
    event_version: string;
    resource_version: string;
}

export interface PayPalOrderResource {
    supplementary_data?: {
        related_ids: {
            order_id?: string;
        }
    }
    update_time: string;
    create_time: string;
    purchase_units: PayPalPurchaseUnit[];
    links: PayPalLink[];
    id: string;
    intent: "CAPTURE" | "AUTHORIZE";
    payer: PayPalPayer;
    status: "CREATED" | "SAVED" | "APPROVED" | "VOIDED" | "COMPLETED" | "PAYER_ACTION_REQUIRED";
    seller_receivable_breakdown?: PayPalOrderSellerReceivableBreakdown;
}

export interface PayPalOrderSellerReceivableBreakdown {
    gross_amount: {
        value: string;
        currency?: string;
        currency_code?: string;
    },
    paypal_fee: {
        value: string;
        currency?: string;
        currency_code?: string;
    },
    net_amount: {
        value: string;
        currency?: string;
        currency_code?: string;
    },
    receivable_amount: {
        currency_code: string;
        currency?: string;
        value: string;
    },
    paypal_fee_in_receivable_currency: {
        currency_code: string;
        currency?: string;
        value: string;
    },
    exchange_rate?: {
        source_currency: string;
        target_currency: string;
        value: string;
    }
}

export interface PayPalPurchaseUnit {
    reference_id: string;
    amount: {
        currency_code: string;
        value: string;
    };
    payee: {
        email_address: string;
    };
    shipping: {
        method: string;
        address: PayPalAddress;
    };
    custom_id?: string;
}

export interface PayPalAddress {
    address_line_1: string;
    address_line_2?: string;
    admin_area_2: string;
    admin_area_1: string;
    postal_code: string;
    country_code: string;
}

export interface PayPalPayer {
    name: {
        given_name: string;
        surname: string;
    };
    email_address: string;
    payer_id: string;
}

export interface PayPalLink {
    href: string;
    rel: string;
    method: string;
    encType?: string;
}


export interface PayPalPurchaseMetadata {
    purchaseType: "release" | "track" | "cosign" | "batch";
    buyerAddress: string | `0x${string}`;
    chainId?: 84532 | 8453 | "84532" | "8453";
    recipientAddress?: string | `0x${string}`;
    trackId?: string;
    releaseId?: string;
    batchData?: {
        trackIds?: Array<string>;
        releaseIds?: Array<string>;
    };
    referralAddress0?: string | `0x${string}`;
    referralAddress1?: string | `0x${string}`;
    jobId?: string;
}

export type PayPalPurchaseType = PayPalPurchaseMetadata['purchaseType'];