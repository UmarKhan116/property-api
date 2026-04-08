import { Router } from "express";
import { extractCriteria } from "../services/extractCriteria.js";
import { searchProperties } from "../services/searchProperties.js";
import { SearchRequestSchema } from "../schemas/search.schema.js";
import { isAllNullCriteria } from "../utils/criteria.js";

export const searchRouter = Router();

searchRouter.post("/search", async (req, res, next) => {
  const started = Date.now();

  try {
    const { query } = SearchRequestSchema.parse(req.body);
    const { criteria, warnings } = await extractCriteria(query);

    if (isAllNullCriteria(criteria)) {
      return res.status(400).json({
        error: {
          code: "NO_USABLE_CRITERIA",
          message:
            "Query was too vague. Please include at least one of: site type, region, minimum area, or maximum price."
        }
      });
    }

    const results = await searchProperties(criteria);
    return res.json({
      criteria,
      warnings,
      results,
      ...(results.length === 0
        ? { message: "No results found for the extracted criteria." }
        : {}),
      meta: { took_ms: Date.now() - started }
    });
  } catch (err) {
    next(err);
  }
});

