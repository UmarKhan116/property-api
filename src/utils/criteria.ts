import type { Criteria } from "../schemas/criteria.schema.js";

export function isAllNullCriteria(criteria: Criteria): boolean {
  return Object.values(criteria).every((v) => v === null);
}

