import { NextResponse } from "next/server";
import { buildEstimatePrompt } from "@/lib/prompt";
import type {
  ApparelExtractionData,
  EstimateFormData,
  EstimateResultData,
  PrintLocation
} from "@/types/estimate";

const model = "gemini-2.5-flash-lite";
const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

const garmentCosts = {
  "Gildan 5000 T-Shirt": 3.25,
  "Bella Canvas 3001": 4.85,
  "Safety Green Work Shirt": 6.1,
  "Gildan 18500 Hoodie": 13.5,
  "Performance T-Shirt": 8.25,
  "Port Authority Polo": 12.5
} as const;

const printCosts: Record<PrintLocation, { base: number; extraColor: number }> = {
  "Left Chest": { base: 1.75, extraColor: 0.45 },
  "Full Front": { base: 2.25, extraColor: 0.6 },
  "Full Back": { base: 2.75, extraColor: 0.75 },
  Sleeve: { base: 1.5, extraColor: 0.4 }
};

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
};

function isValidEstimateRequest(value: unknown): value is EstimateFormData {
  if (!value || typeof value !== "object") return false;

  const data = value as Partial<EstimateFormData>;
  return typeof data.message === "string" && data.message.trim().length >= 10;
}

function extractJson(text: string) {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error("Gemini did not return JSON.");
  }

  return cleaned.slice(firstBrace, lastBrace + 1);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isValidExtraction(value: unknown): value is ApparelExtractionData {
  if (!value || typeof value !== "object") return false;

  const data = value as Partial<ApparelExtractionData>;
  return (
    (typeof data.quantity === "number" || data.quantity === null) &&
    (typeof data.garment_type === "string" || data.garment_type === null) &&
    (typeof data.garment_color === "string" || data.garment_color === null) &&
    isStringArray(data.print_locations) &&
    (typeof data.colors_front === "number" || data.colors_front === null) &&
    (typeof data.colors_back === "number" || data.colors_back === null) &&
    (typeof data.colors_sleeve === "number" || data.colors_sleeve === null) &&
    (typeof data.artwork_needed === "boolean" || data.artwork_needed === null) &&
    (typeof data.turnaround === "string" || data.turnaround === null) &&
    isStringArray(data.sizes) &&
    isStringArray(data.assumptions) &&
    isStringArray(data.missing_information) &&
    typeof data.confidence === "number"
  );
}

function normalizeGarment(value: string | null) {
  const raw = value?.toLowerCase() ?? "";

  if (raw.includes("hoodie")) return "Gildan 18500 Hoodie";
  if (raw.includes("polo")) return "Port Authority Polo";
  if (raw.includes("performance") || raw.includes("dry fit") || raw.includes("dri-fit")) {
    return "Performance T-Shirt";
  }
  if (raw.includes("safety") || raw.includes("work shirt") || raw.includes("hi-vis")) {
    return "Safety Green Work Shirt";
  }
  if (raw.includes("bella") || raw.includes("canvas") || raw.includes("soft")) {
    return "Bella Canvas 3001";
  }

  return "Gildan 5000 T-Shirt";
}

function normalizeLocations(locations: string[]) {
  const normalized = new Set<PrintLocation>();

  for (const location of locations) {
    const raw = location.toLowerCase();

    if (raw.includes("left") || raw.includes("chest") || raw.includes("logo")) {
      normalized.add("Left Chest");
    }
    if (raw.includes("front")) normalized.add("Full Front");
    if (raw.includes("back")) normalized.add("Full Back");
    if (raw.includes("sleeve")) normalized.add("Sleeve");
  }

  if (normalized.size === 0) normalized.add("Full Front");
  return Array.from(normalized);
}

function colorCountFor(location: PrintLocation, extraction: ApparelExtractionData) {
  const value =
    location === "Full Back"
      ? extraction.colors_back
      : location === "Sleeve"
        ? extraction.colors_sleeve
        : extraction.colors_front;

  if (!value || value < 1) return 1;
  return Math.max(1, Math.round(value));
}

function discountForQuantity(quantity: number) {
  if (quantity >= 500) return 0.32;
  if (quantity >= 250) return 0.25;
  if (quantity >= 100) return 0.18;
  if (quantity >= 72) return 0.12;
  if (quantity >= 36) return 0.08;
  return 0;
}

function calculateEstimate(extraction: ApparelExtractionData): EstimateResultData {
  const assumptions = [...extraction.assumptions];
  const missingInformation = [...extraction.missing_information];
  const garment = normalizeGarment(extraction.garment_type);
  const quantity = extraction.quantity && extraction.quantity > 0 ? Math.round(extraction.quantity) : 24;
  const color = extraction.garment_color?.trim() || "Standard Color";
  const printLocations = normalizeLocations(extraction.print_locations);
  const artworkNeeded = extraction.artwork_needed === true;
  const turnaround = extraction.turnaround?.trim() || "Standard Production";
  const discount = discountForQuantity(quantity);

  if (!extraction.quantity) {
    assumptions.push("Assumed 24 pieces based on a typical small crew order.");
    if (!missingInformation.includes("Quantity")) missingInformation.push("Quantity");
  }
  if (!extraction.garment_type) assumptions.push("Assumed Gildan 5000 T-Shirt.");
  if (!extraction.garment_color) assumptions.push("Assumed a standard in-stock garment color.");
  if (extraction.print_locations.length === 0) assumptions.push("Assumed full front print location.");
  if (extraction.artwork_needed === null) assumptions.push("Assumed customer has print-ready artwork.");
  if (!extraction.turnaround) assumptions.push("Assumed standard production turnaround.");

  const garmentUnit = garmentCosts[garment] * 1.65;
  const garments = garmentUnit * quantity;

  const printingBeforeDiscount = printLocations.reduce((total, location) => {
    const colors = colorCountFor(location, extraction);
    const locationCost = printCosts[location].base + (colors - 1) * printCosts[location].extraColor;
    return total + locationCost * quantity;
  }, 0);
  const printing = printingBeforeDiscount * (1 - discount);

  const setupColors = printLocations.reduce(
    (total, location) => total + colorCountFor(location, extraction),
    0
  );
  const setup = Math.max(50, setupColors * 25);
  const artwork = artworkNeeded ? 45 : 0;

  const subtotal = garments + printing + setup + artwork;
  const lowerTurnaround = turnaround.toLowerCase();
  const rushPercent = lowerTurnaround.includes("rush")
    ? 0.2
    : lowerTurnaround.includes("event") || lowerTurnaround.includes("deadline")
      ? 0.15
      : 0;
  const rushFee = subtotal * rushPercent;
  const estimatedTotal = subtotal + rushFee;

  return {
    priceRangeLow: Math.round(estimatedTotal * 0.9),
    priceRangeHigh: Math.round(estimatedTotal * 1.1),
    perPieceEstimate: Number((estimatedTotal / quantity).toFixed(2)),
    breakdown: {
      garments: Math.round(garments),
      printing: Math.round(printing),
      setup: Math.round(setup),
      artwork: Math.round(artwork),
      rushFee: Math.round(rushFee),
      estimatedTotal: Math.round(estimatedTotal)
    },
    orderSummary: {
      garment,
      quantity,
      color,
      printLocations,
      artwork: artworkNeeded ? "Design help needed" : "Provided",
      turnaround,
      sizes: extraction.sizes
    },
    assumptions: Array.from(new Set(assumptions)),
    missingInformation: Array.from(new Set(missingInformation)),
    confidence: Math.max(0, Math.min(1, extraction.confidence))
  };
}

export async function POST(request: Request) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Estimate service is not configured yet." },
      { status: 500 }
    );
  }

  try {
    const body: unknown = await request.json();

    if (!isValidEstimateRequest(body)) {
      return NextResponse.json(
        { error: "Describe the apparel order in at least a few words." },
        { status: 400 }
      );
    }

    const geminiResponse = await fetch(`${endpoint}?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: buildEstimatePrompt({ message: body.message.trim() }) }]
          }
        ],
        generationConfig: {
          temperature: 0.15,
          responseMimeType: "application/json"
        }
      })
    });

    if (!geminiResponse.ok) {
      throw new Error(`Gemini request failed with ${geminiResponse.status}.`);
    }

    const geminiJson = (await geminiResponse.json()) as GeminiResponse;
    const text = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const json = JSON.parse(extractJson(text));

    if (!isValidExtraction(json)) {
      throw new Error("Gemini returned an invalid extraction shape.");
    }

    return NextResponse.json(calculateEstimate(json));
  } catch (error) {
    console.error("Estimate generation failed:", error);
    return NextResponse.json(
      { error: "We could not generate an estimate. Please try again." },
      { status: 500 }
    );
  }
}
