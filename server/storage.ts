import { db } from "./db";
import { identifications, type InsertIdentification, type Identification } from "@shared/schema";

export interface IStorage {
  createIdentification(identification: InsertIdentification): Promise<Identification>;
}

export class DatabaseStorage implements IStorage {
  async createIdentification(identification: InsertIdentification): Promise<Identification> {
    const [created] = await db.insert(identifications)
      .values(identification)
      .returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
