import { z } from "zod";
import { CriteriaSchema } from "./criteria.schema.js";

export const SearchRequestSchema = z.object({
  query: z.string().trim().min(1).max(500)
});

export const ExtractResponseSchema = z.object({
  criteria: CriteriaSchema,
  warnings: z.array(z.string())
});

export const SearchResponseSchema = z.object({
  criteria: CriteriaSchema,
  warnings: z.array(z.string()),
  results: z.array(
    z.object({
      id: z.string().uuid(),
      title: z.string(),
      site_type: z.string(),
      area_sqft: z.number().int(),
      region: z.string(),
      price_gbp: z.number().int()
    })
  ),
  meta: z.object({
    took_ms: z.number().int().nonnegative()
  }),
  message: z.string().optional()
});

