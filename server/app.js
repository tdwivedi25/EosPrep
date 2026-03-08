// server/app.js (CommonJS Version)
const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const http = require("node:http");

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
        gradeLevel: Array.isArray(record.fields["Grade Level"]) ? record.fields["Grade Level"] : record.fields["Grade Level"] ? [record.fields["Grade Level"]] : [],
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
        // Map common volunteering fields: Organization, Description, Mode, Website
        name: record.fields.Organization || record.fields["Organization Name"] || record.fields["Program Name"] || record.fields.Name || "",
        field: record.fields.Cause || record.fields.Field || record.fields.Interest || "",
        gradeLevel: Array.isArray(record.fields["Grade Level"]) ? record.fields["Grade Level"] : record.fields["Grade Level"] ? [record.fields["Grade Level"]] : [],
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

  // --- /api/suggestions (UPDATED) ---
  app2.post("/api/suggestions", async (req, res) => {
    try {
      const baseId = process.env.AIRTABLE_BASE_ID;
      const accessToken = (process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY)?.trim();
      const tableId = process.env.AIRTABLE_SUGGESTIONS_TABLE_ID || "tblaZPYULiTTghY2Y";
      
      const b = req.body || {};

      // Flexible extraction to match frontend keys
      const name = b.name || b.programName || "";
      const category = b.category || "";
      const website = b.website || b.websiteLink || b.link || "";
      const submitterName = b.submitterName || b.submittedBy || "";
      const submitterEmail = b.submitterEmail || b.contactEmail || "";
      const gradeLevel = b.gradeLevel || "";

      if (!name || !category) {
        return res.status(400).json({ error: "Program Name and Category are required" });
      }

      const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}`;
      const response = await fetch(airtableUrl, {
        method: 'POST',
        headers: { 
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          fields: { 
            "Program Name": name,
            "Category": category,
            "Website link": website,
            "Submitted By": submitterName,
            "Contact Email": submitterEmail,
            "Grade Level": gradeLevel
          } 
        })
      });

      if (!response.ok) {
        const errBody = await response.json();
        console.error("Suggestion Save Error:", JSON.stringify(errBody));
        return res.status(response.status).json({ error: "Failed to save suggestion", details: errBody });
      }

      const result = await response.json();
      res.status(200).json({ message: "Suggestion submitted!", id: result.id });
    } catch (error) {
      console.error("Suggestion Route Failure:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  // --- /api/subscribers ---
  app2.post("/api/subscribers", async (req, res) => {
    try {
      const baseId = process.env.AIRTABLE_BASE_ID;
      const tableId = process.env.AIRTABLE_SUBSCRIBERS_TABLE_ID || "tblZHjvLf9fq4y8go";
      const accessToken = (process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY)?.trim();

      const { name, email, grade } = req.body || {};
      
      if (!email) return res.status(400).json({ error: "Email is required" });

      const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}`;
      const response = await fetch(airtableUrl, {
        method: 'POST',
        headers: { 
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fields: {
            "Name": name || "",     
            "Email": email,         
            "Grade": grade || ""    
          }
        })
      });

      if (!response.ok) {
        const errBody = await response.json();
        console.error("Airtable Error:", JSON.stringify(errBody));
        return res.status(response.status).json({ error: "Airtable save failed", details: errBody });
      }

      const result = await response.json();
      res.status(200).json({ message: "Subscribed!", id: result.id });
    } catch (error) {
      console.error("Subscriber Route Error:", error);
      res.status(500).json({ error: "Internal Server Error" });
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
