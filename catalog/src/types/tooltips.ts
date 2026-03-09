export interface TooltipType {
  id: string;
  message: string;
  title?: string;
  icon?: string;
  clickable?: boolean;
  learnMore?: {
    linkURL: string;
    anchorSelect: string;
    text: string;
  };
}
