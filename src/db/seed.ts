import "reflect-metadata";
import "dotenv/config";
import { AppDataSource } from "./dataSource.js";
import { Property } from "./entities/Property.js";

type SeedRow = Pick<Property, "title" | "site_type" | "area_sqft" | "region" | "price_gbp">;

// A handful of hand-picked rows to ensure common demo queries produce matches.
const FIXTURES: SeedRow[] = [
  {
    title: "Midlands Brownfield 6 acres (261k sqft) under £2m",
    site_type: "brownfield",
    area_sqft: 6 * 43_560,
    region: "Midlands",
    price_gbp: 1_950_000
  },
  {
    title: "Midlands Brownfield 5.5 acres (240k sqft) under £2m",
    site_type: "brownfield",
    area_sqft: Math.round(5.5 * 43_560),
    region: "Midlands",
    price_gbp: 1_650_000
  },
  {
    title: "Midlands Brownfield 60k sqft",
    site_type: "brownfield",
    area_sqft: 60_000,
    region: "Midlands",
    price_gbp: 1_800_000
  },
  {
    title: "Midlands Brownfield 120k sqft over £2m",
    site_type: "brownfield",
    area_sqft: 120_000,
    region: "Midlands",
    price_gbp: 2_400_000
  },
  {
    title: "Midlands Industrial 90k sqft",
    site_type: "industrial",
    area_sqft: 90_000,
    region: "Midlands",
    price_gbp: 1_250_000
  },
  {
    title: "London Brownfield 40k sqft",
    site_type: "brownfield",
    area_sqft: 40_000,
    region: "London",
    price_gbp: 3_100_000
  },
  {
    title: "London Industrial 12 acres (523k sqft) over £10m",
    site_type: "industrial",
    area_sqft: 12 * 43_560,
    region: "London",
    price_gbp: 12_500_000
  },
  {
    title: "Midlands Greenfield 15 acres (653k sqft) over £10m",
    site_type: "greenfield",
    area_sqft: 15 * 43_560,
    region: "Midlands",
    price_gbp: 10_800_000
  }
];

const REGIONS = [
  "Midlands",
  "London",
  "North West",
  "North East",
  "Yorkshire",
  "South West",
  "South East",
  "East of England",
  "Wales",
  "Scotland"
] as const;

const SITE_TYPES: SeedRow["site_type"][] = ["brownfield", "greenfield", "industrial", "residential"];

function makeGeneratedRow(i: number): SeedRow {
  const region = REGIONS[i % REGIONS.length]!;
  const site_type = SITE_TYPES[i % SITE_TYPES.length]!;

  // Deterministic variety: ~20k–450k sqft
  const area_sqft = 20_000 + ((i * 17_000) % 430_000);

  // Price loosely tied to size, with region/type noise, ~350k–4.5m
  const base = 300_000 + Math.round(area_sqft * 8.5);
  const regionBump = (i % 3 === 0 && region === "London") ? 1_200_000 : 0;
  const typeBump = site_type === "brownfield" ? -150_000 : site_type === "greenfield" ? 150_000 : 0;
  const jitter = ((i * 97_000) % 600_000) - 300_000;
  const price_gbp = Math.max(350_000, base + regionBump + typeBump + jitter);

  return {
    title: `${region} ${site_type} ${Math.round(area_sqft / 1000)}k sqft`,
    site_type,
    area_sqft,
    region,
    price_gbp
  };
}

// Total: 50 rows
const GENERATED: SeedRow[] = Array.from({ length: 50 }, (_, i) => makeGeneratedRow(i))
  // avoid exact duplicates of fixtures by changing title/values in fixtures only
  .slice(0, 50 - FIXTURES.length);

const SEED: SeedRow[] = [...FIXTURES, ...GENERATED];

async function main() {
  await AppDataSource.initialize();
  const repo = AppDataSource.getRepository(Property);

  await repo.clear();
  await repo.insert(SEED);

  // eslint-disable-next-line no-console
  console.log(`Seeded ${SEED.length} properties`);
  await AppDataSource.destroy();
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exitCode = 1;
});

