import { DataSource } from "typeorm";
import { Property } from "./entities/Property.js";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return v;
}

export const AppDataSource = new DataSource({
  type: "postgres",
  url: requireEnv("DATABASE_URL"),
  entities: [Property],
  synchronize: true,
  logging: process.env.TYPEORM_LOGGING === "true"
});

