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
      const tableId = process.env.AIRTABLE_TABLE_ID;
      const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
      const accessToken = accessTokenRaw?.trim();

      if (!baseId || !accessToken) {
        return res.status(500).json({ 
          error: "Airtable configuration missing. Please set AIRTABLE_BASE_ID and AIRTABLE_ACCESS_TOKEN." 
        });
      }

      // Log a masked token prefix for diagnostics (do not log full token)
      try {
        const masked = accessToken ? `${accessToken.slice(0,6)}…${accessToken.slice(-4)}` : "(none)";
        console.log(`Using Airtable token: ${masked}`);
      } catch (e) {
        // ignore masking errors
      }

      // Decide whether to use a table id or a table name. Prefer explicit table id if provided.
      const tableIdentifier = tableId && tableId.trim().length > 0 ? tableId.trim() : tableName;
      console.log(`Using Airtable table identifier: ${tableIdentifier}`);

      // Fetch data from Airtable
      const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableIdentifier)}`;
      
      const response = await fetch(airtableUrl, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        // Try to read the response body for a more helpful error message
        let bodyText: string | undefined;
        try {
          const clone = await response.clone().text();
          bodyText = clone;
        } catch (e) {
          bodyText = undefined;
        }

        console.error("Airtable API error:", response.status, response.statusText, bodyText || "");

        // If unauthorized, provide actionable message about token validity and scopes
        if (response.status === 401) {
          return res.status(401).json({
            error:
              `Airtable API error: Unauthorized. The authentication token is invalid or expired. Ensure AIRTABLE_ACCESS_TOKEN contains the raw token (no "Bearer " prefix), and that the PAT has the Data:Read scope and access to base ${baseId}.`,
            details: bodyText,
          });
        }

        // If forbidden, provide a more actionable message for PAT / API key issues
        if (response.status === 403) {
          return res.status(403).json({
            error:
              `Airtable API error: Forbidden. Check that your AIRTABLE_ACCESS_TOKEN (or PAT) has the correct scopes and access to base ${baseId} and table ${tableName}.`,
            details: bodyText,
          });
        }

        return res.status(response.status).json({
          error: `Airtable API error: ${response.statusText}`,
          details: bodyText,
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
          mode: record.fields.Mode || record.fields["Mode"] || record.fields["Delivery Mode"] || record.fields["Mode/Type"] || record.fields.Delivery || "",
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

  // Test prep API endpoint
  app.get("/api/test-prep", async (_req, res) => {
    try {
      const baseId = process.env.AIRTABLE_BASE_ID;
      const tableName = process.env.AIRTABLE_TEST_PREP_TABLE_NAME || "Test Prep";
      // Prefer an explicit test-prep table id, or fall back to the provided constant
      const tableId = process.env.AIRTABLE_TEST_PREP_TABLE_ID || "tbltOTk0VKV9VMiwL";
      const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
      const accessToken = accessTokenRaw?.trim();

      if (!baseId || !accessToken) {
        return res.status(500).json({
          error: "Airtable configuration missing. Please set AIRTABLE_BASE_ID and AIRTABLE_ACCESS_TOKEN."
        });
      }

      const tableIdentifier = tableId && tableId.trim().length > 0 ? tableId.trim() : tableName;
      console.log(`Using Airtable test-prep table identifier: ${tableIdentifier}`);

      const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableIdentifier)}`;
      const response = await fetch(airtableUrl, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        let bodyText: string | undefined;
        try {
          bodyText = await response.clone().text();
        } catch (e) {
          bodyText = undefined;
        }
        console.error("Airtable test-prep API error:", response.status, response.statusText, bodyText || "");
        return res.status(response.status).json({ error: response.statusText, details: bodyText });
      }

      const data = await response.json();

      const programs: Program[] = data.records.map((record: any) => ({
        id: record.id,
        // Map test-prep specific column names to the shared Program shape
        name: record.fields["Resource Name"] || record.fields["Program Name"] || record.fields.Name || "",
        field: record.fields["Test Type"] || record.fields.Test || record.fields.Field || "",
        // Test-prep resources don't have grade levels in the current sheet
        gradeLevel: [],
        // Keep location/mode/dates empty for these resources
        location: "",
        mode: "",
        dates: "",
        cost: record.fields["Cost"] || record.fields.Price || "",
        description: record.fields.Description || record.fields.Summary || "",
        link: record.fields["Website"] || record.fields.Link || record.fields.URL || "",
        image: undefined,
        duration: undefined,
      }));

      res.json(programs);
    } catch (error) {
      console.error("Error fetching test-prep resources:", error);
      res.status(500).json({ error: "Failed to fetch test-prep resources from Airtable" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
