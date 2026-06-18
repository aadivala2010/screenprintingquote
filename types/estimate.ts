export type EstimateFormData = {
  message: string;
};

export type PrintLocation = "Left Chest" | "Full Front" | "Full Back" | "Sleeve";

export type ApparelExtractionData = {
  quantity: number | null;
  garment_type: string | null;
  garment_color: string | null;
  print_locations: string[];
  colors_front: number | null;
  colors_back: number | null;
  colors_sleeve: number | null;
  artwork_needed: boolean | null;
  turnaround: string | null;
  sizes: string[];
  assumptions: string[];
  missing_information: string[];
  confidence: number;
};

export type PriceBreakdown = {
  garments: number;
  printing: number;
  setup: number;
  artwork: number;
  rushFee: number;
  estimatedTotal: number;
};

export type EstimateResultData = {
  priceRangeLow: number;
  priceRangeHigh: number;
  perPieceEstimate: number;
  breakdown: PriceBreakdown;
  orderSummary: {
    garment: string;
    quantity: number;
    color: string;
    printLocations: PrintLocation[];
    artwork: string;
    turnaround: string;
    sizes: string[];
  };
  assumptions: string[];
  missingInformation: string[];
  confidence: number;
};

export type ApiError = {
  error: string;
};
