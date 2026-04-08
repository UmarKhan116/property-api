import { AppDataSource } from "../db/dataSource.js";
import { Property } from "../db/entities/Property.js";
import type { Criteria } from "../schemas/criteria.schema.js";

export type PropertyDto = Pick<
  Property,
  "id" | "title" | "site_type" | "area_sqft" | "region" | "price_gbp"
>;

export async function searchProperties(criteria: Criteria): Promise<PropertyDto[]> {
  const repo = AppDataSource.getRepository(Property);
  const qb = repo.createQueryBuilder("p");

  if (criteria.site_type) {
    qb.andWhere("p.site_type = :site_type", { site_type: criteria.site_type });
  }
  if (criteria.region) {
    qb.andWhere("p.region ILIKE :region", { region: `%${criteria.region}%` });
  }
  if (criteria.min_area_sqft) {
    qb.andWhere("p.area_sqft >= :min_area_sqft", { min_area_sqft: criteria.min_area_sqft });
  }
  if (criteria.min_price_gbp) {
    qb.andWhere("p.price_gbp >= :min_price_gbp", { min_price_gbp: criteria.min_price_gbp });
  }
  if (criteria.max_price_gbp) {
    qb.andWhere("p.price_gbp <= :max_price_gbp", { max_price_gbp: criteria.max_price_gbp });
  }

  qb.orderBy("p.price_gbp", "ASC").addOrderBy("p.area_sqft", "DESC").limit(50);

  const rows = await qb.getMany();
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    site_type: r.site_type,
    area_sqft: r.area_sqft,
    region: r.region,
    price_gbp: r.price_gbp
  }));
}

