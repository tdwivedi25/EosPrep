// server/app.js (CommonJS Version)
const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const http = require("node:http");
const cors = require("cors"); // Add this line

// Initialize Express
const app = express();
app.use(express.json());

// Main function to register routes
async function registerRoutes(app2) {
  // --- /api/programs ---
  app2.get("/api/programs", async (req, res) => {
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

      const tableIdentifier = tableId && tableId.trim().length > 0 ? tableId.trim() : tableName;
      const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableIdentifier)}`;
      
      const response = await fetch(airtableUrl, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!response.ok) {
        const bodyText = await response.text().catch(() => "No details");
        return res.status(response.status).json({ error: `Airtable API error: ${response.statusText}`, details: bodyText });
      }

      const data = await response.json();
      const programs = data.records.map((record) => ({
        id: record.id,
        name: record.fields["Program Name"] || record.fields.Name || "",
        field: record.fields.Interest || record.fields.Field || record.fields.Category || "",
        gradeLevel: Array.isArray(record.fields["Grade Level"])
          ? record.fields["Grade Level"]
          : record.fields["Grade Level"]
          ? [record.fields["Grade Level"]]
          : [],
        location: record.fields.Location || "",
        mode: record.fields.Mode || record.fields["Mode"] || record.fields.Delivery || "",
        dates: record.fields.Dates || "",
        cost: record.fields.Cost || "",
        description: record.fields.Description || "",
        link: record.fields.Website || record.fields.Link || record.fields.URL || "",
        image: record.fields.Image?.[0]?.url || record.fields.Image || undefined,
        duration: record.fields.Duration || undefined
      }));

      res.json(programs);
    } catch (error) {
      console.error("Error fetching programs:", error);
      res.status(500).json({ error: "Failed to fetch programs from Airtable" });
    }
  });

  // --- /api/volunteering ---
  app2.get("/api/volunteering", async (_req, res) => {
    try {
      const baseId = process.env.AIRTABLE_BASE_ID;
      const tableName = process.env.AIRTABLE_VOLUNTEERING_TABLE_NAME || "Volunteering";
      const tableId = process.env.AIRTABLE_VOLUNTEERING_TABLE_ID || "";
      const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
      const accessToken = accessTokenRaw?.trim();

      if (!baseId || !accessToken) {
        return res.status(500).json({ error: "Airtable configuration missing. Please set AIRTABLE_BASE_ID and AIRTABLE_ACCESS_TOKEN." });
      }

      const tableIdentifier = tableId && tableId.trim().length > 0 ? tableId.trim() : tableName;
      console.log(`Using Airtable volunteering table identifier: ${tableIdentifier}`);

      const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableIdentifier)}`;
      const response = await fetch(airtableUrl, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!response.ok) {
        let bodyText = await response.text().catch(() => undefined);
        console.error("Airtable volunteering API error:", response.status, response.statusText, bodyText || "");
        return res.status(response.status).json({ error: response.statusText, details: bodyText });
      }

      const data = await response.json();

      const programs = data.records.map((record) => ({
        id: record.id,
        name: record.fields.Organization || record.fields["Organization Name"] || record.fields["Program Name"] || record.fields.Name || "",
        field: record.fields.Cause || record.fields.Field || record.fields.Interest || "",
        gradeLevel: Array.isArray(record.fields["Grade Level"])
          ? record.fields["Grade Level"]
          : record.fields["Grade Level"]
          ? [record.fields["Grade Level"]]
          : [],
        location: record.fields.Location || "",
        mode: record.fields.Mode || record.fields["Mode"] || record.fields["Delivery Mode"] || "",
        dates: record.fields.Dates || "",
        cost: record.fields.Cost || "",
        description: record.fields.Description || record.fields.Summary || "",
        link: record.fields.Website || record.fields.Link || record.fields.URL || record.fields["Website Link"] || "",
        image: record.fields.Image?.[0]?.url || record.fields.Image || undefined,
        duration: record.fields.Duration || undefined,
      }));

      res.json(programs);
    } catch (error) {
      console.error("Error fetching volunteering records:", error);
      res.status(500).json({ error: "Failed to fetch volunteering records from Airtable" });
    }
  });

  // --- /api/test-prep ---
  app2.get("/api/test-prep", async (_req, res) => {
    try {
      const baseId = process.env.AIRTABLE_BASE_ID;
      const tableId = process.env.AIRTABLE_TEST_PREP_TABLE_ID || "tbltOTk0VKV9VMiwL";
      const accessToken = (process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY)?.trim();

      const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}`;
      const response = await fetch(airtableUrl, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!response.ok) return res.status(response.status).json({ error: response.statusText });

      const data = await response.json();
      const programs = data.records.map((record) => ({
        id: record.id,
        name: record.fields["Resource Name"] || record.fields["Program Name"] || record.fields.Name || "",
        field: record.fields["Test Type"] || record.fields.Test || record.fields.Field || "",
        gradeLevel: [],
        location: "",
        mode: "",
        dates: "",
        cost: record.fields["Cost"] || record.fields.Price || "",
        description: record.fields.Description || record.fields.Summary || "",
        link: record.fields["Website"] || record.fields.Link || record.fields.URL || "",
      }));
      res.json(programs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch test-prep" });
    }
  });

  // --- /api/counseling ---
  app2.get("/api/counseling", async (req, res) => {
    try {
      const baseId = process.env.AIRTABLE_BASE_ID;
      const tableId = process.env.AIRTABLE_COUNSELING_TABLE_ID || "";
      const accessToken = (process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY)?.trim();

      if (!baseId || !accessToken) {
        return res.status(500).json({ error: "Airtable configuration missing" });
      }

      const tableIdentifier = tableId.trim() || "Counseling";
      const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableIdentifier)}`;

      const response = await fetch(airtableUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!response.ok) {
        const bodyText = await response.text().catch(() => "");
        return res.status(response.status).json({ error: response.statusText, details: bodyText });
      }

      const data = await response.json();

      const programs = data.records.map((record) => ({
         id: record.id,
  counselor: record.fields["Counselor"] || "No counselor listed",
  organization: record.fields["Organization"] || "N/A",
  description: record.fields["Description"] || "",
  website: record.fields["Website"] || "",

      }));

      res.json(programs);
    } catch (err) {
      console.error("Error fetching counseling records:", err);
      res.status(500).json({ error: "Failed to fetch counseling programs from Airtable" });
    }
  });
}

// Start the server
registerRoutes(app).then(() => {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});

module.exports = app;