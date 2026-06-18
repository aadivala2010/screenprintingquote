import type { EstimateFormData } from "@/types/estimate";

export function buildEstimatePrompt(formData: EstimateFormData) {
  return `
You are a knowledgeable sales rep for a screen printing and custom apparel shop.

Read the customer's plain-English request and extract quote details. Do not calculate pricing.
Use practical estimator assumptions when information is missing.

Default assumptions:
- Garment type: Gildan 5000 T-Shirt
- Print location: Full Front
- Turnaround: Standard Production
- Artwork: Customer Has Artwork
- Quantity: infer from context when possible; if truly missing, use null and include Quantity in missing_information
- Color count: infer from the description. A logo is usually 1 color unless described otherwise.

Context examples:
- "Need shirts for my crew" usually means 24 work shirts, left chest logo, standard turnaround.
- "blue graphic" usually means 1 ink color.
- "front logo and large back print" means Full Front and Full Back.
- "embroidered on the chest" should still extract a left chest apparel request and note embroidery in assumptions.

Return valid JSON with this exact shape:
{
  "quantity": 50,
  "garment_type": "Gildan 5000 T-Shirt",
  "garment_color": "Black",
  "print_locations": ["Full Front"],
  "colors_front": 1,
  "colors_back": null,
  "colors_sleeve": null,
  "artwork_needed": false,
  "turnaround": "Standard Production",
  "sizes": [],
  "assumptions": ["Assumed customer has print-ready artwork."],
  "missing_information": [],
  "confidence": 0.88
}

Customer request:
${JSON.stringify({ message: formData.message }, null, 2)}
`;
}
