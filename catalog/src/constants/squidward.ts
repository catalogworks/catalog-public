// Auctions
// V2 auctions are ACTIVE once the split request is accepted (or after creation if there is no split)
// V3 auctions are ACTIVE after the first bid is placed
export const V2_AUCTION_PENDING = "PENDING";
export const V3_AUCTION_CREATED = "CREATED";
export const AUCTION_ACTIVE = "ACTIVE";
export const AUCTION_CANCELED = "CANCELED";
export const AUCTION_FINALIZED = "FINALIZED";

// Offers
export const OFFER_CREATED = "CREATED";
export const OFFER_FINALIZED = "FINALIZED";
export const OFFER_CANCELED = "REMOVED";

// Asks
export const ASK_CREATED = "CREATED";
export const ASK_CANCELED = "CANCELED";
export const ASK_FINALIZED = "FINALIZED";
