import { TooltipType } from "@/types/tooltips";

export const RESALE_ROYALTY: TooltipType = {
  id: "resale-royalty-tip",
  message:
    "Artists set a resale royalty before they press a record. The resale royalty is a percentage that goes back to the artist every time their record is resold.",
  title: "Resale royalty",
};

export const RESALE_ROYALTY_UPLOAD_DETAILS: TooltipType = {
  id: "resale-royalty-upload-details-tip",
  message:
    "Your royalty will always be honored on Catalog, but not all secondary markets support royalties.",
  title: "Resale royalty",
  clickable: true,
  learnMore: {
    linkURL:
      "https://www.notion.so/catalogworks/Catalog-FAQ-98ee85092bad441daa1ee9426daa4be8#53adf8481f5a49c281aec7e872243640",
    anchorSelect: "resale-royalty-upload-details-learn-more",
    text: "Learn more.",
  },
};

export const ADD_SPLIT: TooltipType = {
  id: "add-split",
  message:
    "All revenue from your primary sale and resale royalty will accrue to this split.",
  title: "Add a split",
  clickable: true,
  learnMore: {
    linkURL:
      "https://www.notion.so/catalogworks/Catalog-FAQ-98ee85092bad441daa1ee9426daa4be8#53adf8481f5a49c281aec7e872243640",
    anchorSelect: "add-split-learn-more",
    text: "Learn more.",
  },
};

export const SLICE: TooltipType = {
  id: "slice-tip",
  message:
    "The percentage of the next sale that the current owner will receive if they accept this offer.",
  title: "Slice",
};

export const APPROVED: TooltipType = {
  id: "approved-tip",
  message:
    "ERC20 tokens must be approved in order to interact with a smart contract. You only have to do this once per token.",
  title: "Approve ERC20 token",
};

export const APPROVE_AUCTION_HOUSE: TooltipType = {
  id: "approve-auction-house-tip",
  message:
    "To create a reserve auction, you need to allow the Zora Auction House smart contract to handle your NFTs. You only have to do this once.",
  title: "Approve auction house",
};

export const WETH: TooltipType = {
  id: "weth-tip",
  message:
    "WETH, or Wrapped Ether, is an ERC20 version of ETH used to place offers on Catalog.",
  title: "WETH",
};
export const SPLIT_REQUEST: TooltipType = {
  id: "split-request-tip",
  message:
    "Use split requests to share revenue with another account on a single sale. The recipient will need to approve the split before the auction goes live.",
  title: "Split requests",
};

export const ACCEPT_OFFER_AMOUNT_RECEIVED: TooltipType = {
  id: "accept-offer-amt-received",
  message:
    "You receive the remainder after the resale royalty and slice (if you offered one to the previous owner) are taken out.",
  title: "Amount received",
};

export const LEGACY_CATALOG_RECORDS: TooltipType = {
  id: "legacy-catalog-records",
  message:
    "Legacy Catalog records are the original version of Catalog records minted using Catalog's signature and metadata schema on the Zora media contract.",
  title: "Legacy Catalog records",
};

export const COPY: TooltipType = {
  id: "copy",
  message: "Copy",
};

export const COPIED: TooltipType = {
  id: "copied",
  message: "Copied!",
};

export const AUCTION_SPLIT: TooltipType = {
  id: "auction-split",
  message:
    "Use an auction split to share revenue with another account on this sale.",
  title: "Auction split",
};

export const SELLER_FUNDS_RECIPIENT: TooltipType = {
  id: "seller-funds-recipient",
  message:
    "Use this field to specify an alternative or split address to receive funds from this sale. Otherwise, the funds will go to you.",
  title: "Funds Recipient Address",
};

export const NOT_CONTROLLER_OF_SPLIT: TooltipType = {
  id: "not-controller-of-split",
  title: "You don't control this split",
  message:
    "This split is controlled by another account. Only the controller can make changes to it. Proceed with caution.",
  icon: "/assets/icons/misc/warning.svg",
};

export const COSIGNS: TooltipType = {
  id: "cosigns",
  title: "Cosigns",
  message:
    "Cosigns are a new form of supporting music on Catalog Radio. If enabled, this record will automatically be cosignable once pressed.",
  clickable: true,
  learnMore: {
    linkURL: "https://cosigns.catalog.wtf",
    anchorSelect: "cosigns-learn-more",
    text: "Learn more.",
  },
};
