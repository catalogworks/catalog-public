export interface EmailNotificationData {
  to: string;
  subject: string;
  emailCopy: string;
  trackURL: string;
  coverArtURL: string;
}

interface EmailCommonData {
  trackTitle: string;
  coverArtURL: string;
  trackURL: string;
}

export interface EmailSellerBuyNowData extends EmailCommonData {
  sellerAddress: string;
  buyerHandle: string;
  askPrice: string;
  askCurrency: string;
}

export interface EmailSellerAuctionData extends EmailCommonData {
  sellerAddress: string;
  bidderHandle: string;
  lastBidAmount: string | number;
  auctionCurrency: string;
}

export interface EmailOutbidCollectorAucionData extends EmailCommonData {
  lastBidderAddress: string;
  lastBidAmount: string | number;
  auctionCurrency: string;
}

export interface UsersByPk {
  users_by_pk: {
    email?: string;
    accepts_system_emails: boolean;
    handle: string;
  };
}

export interface Track {
  title: string;
  trackUrl: string;
  coverArtUrl: string;
}

export interface EmailerConsumerJobData {
  event: {
    email: {
      marketEvent: EmailMarketEventType;
      seller: UsersByPk;
      track: Track;
      askPrice?: string | number;
      askCurrency?: string;
      prevHighestBidder?: UsersByPk;
      bidder?: UsersByPk;
      lastBidAmount?: string | number;
      auctionCurrency?: string;
      buyer?: UsersByPk;
    };
  };
}

export type EmailMarketEventType = "BUY_NOW" | "AUCTION";
