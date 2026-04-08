import OpenAI from "openai";
import { CriteriaSchema, type Criteria } from "../schemas/criteria.schema.js";

type ExtractResult = {
  criteria: Criteria;
  warnings: string[];
};

const MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing required environment variable: OPENAI_API_KEY");
  }
  return new OpenAI({ apiKey });
}

function buildSystemPrompt() {
  return [
    "You extract structured property search criteria from a single user query.",
    "Return ONLY valid JSON matching this TypeScript shape:",
    "{ site_type: 'brownfield'|'greenfield'|'industrial'|'residential'|null, min_area_sqft: number|null, region: string|null, min_price_gbp: number|null, max_price_gbp: number|null }",
    "",
    "Rules:",
    "- If a field is not explicitly present, set it to null. Do not guess.",
    "- min_area_sqft must be an integer (square feet).",
    "- If the query specifies acres, convert: 1 acre = 43560 sq ft.",
    "- If the query specifies price in pounds with 'k' or 'm' (e.g. £750k, £2m), convert to an integer GBP amount.",
    "- Price direction is critical:",
    "  - 'under', 'below', 'less than', 'at most', '<=' MUST set max_price_gbp and MUST set min_price_gbp to null unless also explicitly stated.",
    "  - 'over', 'above', 'more than', 'at least', '>=' MUST set min_price_gbp and MUST set max_price_gbp to null unless also explicitly stated.",
    "  - If the query gives a range (e.g. 'between £2m and £5m'), set BOTH min_price_gbp and max_price_gbp.",
    "",
    "Examples (follow exactly):",
    "Query: brownfield sites over 5 acres in the Midlands under £2m",
    "JSON: {\"site_type\":\"brownfield\",\"min_area_sqft\":217800,\"region\":\"Midlands\",\"min_price_gbp\":null,\"max_price_gbp\":2000000}",
    "Query: brownfield sites over 2 acres in the Midlands under £5m",
    "JSON: {\"site_type\":\"brownfield\",\"min_area_sqft\":87120,\"region\":\"Midlands\",\"min_price_gbp\":null,\"max_price_gbp\":5000000}",
    "Query: industrial sites in London over £10m",
    "JSON: {\"site_type\":\"industrial\",\"min_area_sqft\":null,\"region\":\"London\",\"min_price_gbp\":10000000,\"max_price_gbp\":null}",
    "- Output must be JSON only, no markdown, no extra keys."
  ].join("\n");
}

function parseAndValidate(jsonText: string): ExtractResult {
  const parsed = JSON.parse(jsonText) as unknown;
  const criteria = CriteriaSchema.parse(parsed);

  const warnings: string[] = [];
  if (criteria.site_type === null) warnings.push("No site type found; site_type filter not applied.");
  if (criteria.region === null) warnings.push("No region found; region filter not applied.");
  if (criteria.min_area_sqft === null) warnings.push("No minimum area found; area filter not applied.");
  if (criteria.min_price_gbp === null) warnings.push("No minimum price found; min price filter not applied.");
  if (criteria.max_price_gbp === null) warnings.push("No maximum price found; price filter not applied.");

  return { criteria, warnings };
}

async function runOnce(client: OpenAI, query: string, retry: boolean) {
  const completion = await client.chat.completions.create({
    model: MODEL,
    temperature: 0,
    messages: [
      { role: "system", content: buildSystemPrompt() },
      {
        role: "user",
        content: retry
          ? `Return JSON only. Fix your output to match the schema.\n\nQuery: ${query}`
          : `Query: ${query}`
      }
    ],
    response_format: { type: "json_object" }
  });

  const text = completion.choices[0]?.message?.content;
  if (!text) {
    throw new Error("LLM returned empty content");
  }
  return text;
}

export async function extractCriteria(query: string): Promise<ExtractResult> {
  const client = getClient();

  try {
    const text = await runOnce(client, query, false);
    return parseAndValidate(text);
  } catch {
    const text = await runOnce(client, query, true);
    return parseAndValidate(text);
  }
}

