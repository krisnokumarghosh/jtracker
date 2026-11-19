// File: src/lib/db/applications.ts
import { db } from "@/lib/db/mongodb";
import { AddApplicationPayload } from "@/lib/dataInterfase/application";

// Collection ekhane ekbar-i declare, shob jaygay eta import hobe
export const applications = db.collection("applications");

// Notun application save korar ekmatro jaygay
// (POST /api/applications ar MCP duitai eta use kore)
export async function insertApplication(userId: string, data: AddApplicationPayload) {
  return applications.insertOne({ ...data, userId, appliedAt: new Date() });
}