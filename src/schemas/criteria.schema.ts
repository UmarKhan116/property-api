import { z } from "zod";

export const SiteTypeSchema = z.enum(["brownfield", "greenfield", "industrial", "residential"]);

export const CriteriaSchema = z.object({
  site_type: SiteTypeSchema.nullable(),
  min_area_sqft: z.number().int().positive().nullable(),
  region: z.string().min(1).nullable(),
  min_price_gbp: z.number().int().positive().nullable(),
  max_price_gbp: z.number().int().positive().nullable()
});

export type Criteria = z.infer<typeof CriteriaSchema>;

