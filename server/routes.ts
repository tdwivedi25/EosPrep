import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import type { Program } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Airtable API endpoint
  app.get("/api/programs", async (req, res) => {
    try {
      const baseId = process.env.AIRTABLE_BASE_ID;
      const tableName = process.env.AIRTABLE_TABLE_NAME || "Programs";
      const accessToken = process.env.AIRTABLE_ACCESS_TOKEN;

      if (!baseId || !accessToken) {
        return res.status(500).json({ 
          error: "Airtable configuration missing. Please set AIRTABLE_BASE_ID and AIRTABLE_ACCESS_TOKEN." 
        });
      }

      // Fetch data from Airtable
      const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`;
      
      const response = await fetch(airtableUrl, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        console.error("Airtable API error:", response.status, response.statusText);
        return res.status(response.status).json({ 
          error: `Airtable API error: ${response.statusText}` 
        });
      }

      const data = await response.json();

      // Log first record to debug field names
      if (data.records.length > 0) {
        console.log("First Airtable record fields:", Object.keys(data.records[0].fields));
        console.log("First record Grade Level value:", JSON.stringify(data.records[0].fields["Grade Level"]));
      }

      // Transform Airtable records to Program format
      const programs: Program[] = data.records.map((record: any) => ({
        id: record.id,
        name: record.fields["Program Name"] || record.fields.Name || "",
        field: record.fields.Interest || record.fields.Field || record.fields.Category || "",
        gradeLevel: Array.isArray(record.fields["Grade Level"]) 
          ? record.fields["Grade Level"]
          : record.fields["Grade Level"]
          ? [record.fields["Grade Level"]]
          : [],
        location: record.fields.Location || "",
        dates: record.fields.Dates || "",
        cost: record.fields.Cost || "",
        description: record.fields.Description || "",
        link: record.fields.Website || record.fields.Link || record.fields.URL || "",
        image: record.fields.Image?.[0]?.url || record.fields.Image || undefined,
        duration: record.fields.Duration || undefined,
      }));

      if (programs.length > 0) {
        console.log("First program gradeLevel:", JSON.stringify(programs[0].gradeLevel));
      }

      res.json(programs);
    } catch (error) {
      console.error("Error fetching programs:", error);
      res.status(500).json({ error: "Failed to fetch programs from Airtable" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
