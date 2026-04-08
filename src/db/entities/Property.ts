import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

export type SiteType = "brownfield" | "greenfield" | "industrial" | "residential";

@Entity({ name: "properties" })
export class Property {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "text" })
  title!: string;

  @Column({ type: "text" })
  site_type!: SiteType;

  @Column({ type: "integer" })
  area_sqft!: number;

  @Column({ type: "text" })
  region!: string;

  @Column({ type: "integer" })
  price_gbp!: number;

  @CreateDateColumn({ type: "timestamptz" })
  created_at!: Date;
}

