import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import nodemailer from "nodemailer";
import { randomBytes } from "crypto";
import type { Program } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // In-memory pending subscriber tokens for double opt-in
  type Pending = { name: string; email: string; grade?: string | null; expires: number };
  const pendingSubscribers = new Map<string, Pending>();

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

  // Volunteering API endpoint
  app.get("/api/volunteering", async (_req, res) => {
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
        console.error("Airtable volunteering API error:", response.status, response.statusText, bodyText || "");
        return res.status(response.status).json({ error: response.statusText, details: bodyText });
      }

      const data = await response.json();

      const programs: Program[] = data.records.map((record: any) => ({
        id: record.id,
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

  

  // Verification endpoint for double opt-in subscription tokens
  app.get("/api/subscribers/verify", async (req, res) => {
    try {
      const token = String(req.query.token || "");
      // @ts-ignore
      const pending = pendingSubscribers.get(token) as Pending | undefined;
      if (!pending) return res.status(400).send("Invalid or expired token.");
      if (pending.expires < Date.now()) {
        // @ts-ignore
        pendingSubscribers.delete(token);
        return res.status(400).send("Token expired.");
      }

      const baseId = process.env.AIRTABLE_BASE_ID;
      const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
      const accessToken = accessTokenRaw?.trim();
      const tableName = process.env.AIRTABLE_SUBSCRIBERS_TABLE_NAME || "Subscribers";
      const tableId = process.env.AIRTABLE_SUBSCRIBERS_TABLE_ID || process.env.AIRTABLE_SUBSCRIBERS_TABLE || "";

      if (!baseId || !accessToken) {
        return res.status(500).send("Airtable configuration missing on server.");
      }

      const tableIdentifier = tableId && tableId.trim().length > 0 ? tableId.trim() : tableName;
      const airtableUrlBase = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableIdentifier)}`;

      // Try to detect field names
      let availableFields: string[] = [];
      try {
        const sampleResp = await fetch(`${airtableUrlBase}?maxRecords=1`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (sampleResp.ok) {
          const sampleJson = await sampleResp.json().catch(() => undefined);
          if (sampleJson?.records?.[0]?.fields) {
            availableFields = Object.keys(sampleJson.records[0].fields || {});
            console.log("Detected subscriber table fields:", availableFields);
          }
        }
      } catch (e) {
        console.warn("Error fetching sample subscriber record:", e);
      }

      const findField = (terms: string[]) => {
        const lower = availableFields.map((f) => f.toLowerCase());
        for (const t of terms) {
          const idx = lower.findIndex((f) => f.includes(t));
          if (idx >= 0) return availableFields[idx];
        }
        return undefined;
      };

      const nameField = findField(["name", "full name", "full"]) || "Name";
      const emailField = findField(["email"]) || "Email";
      const gradeField = findField(["grade"]) || "Grade";

      const fieldsToSend: Record<string, any> = {};
      fieldsToSend[nameField] = pending.name;
      fieldsToSend[emailField] = pending.email;
      if (pending.grade) fieldsToSend[gradeField] = pending.grade;

      const payload = { fields: fieldsToSend };
      console.log("Creating verified subscriber", { tableIdentifier, airtableUrlBase, payload });

      const response = await fetch(airtableUrlBase, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const respText = await response.text().catch(() => undefined);
      let respJson: any = undefined;
      try {
        respJson = respText ? JSON.parse(respText) : undefined;
      } catch (e) {}

      if (!response.ok) {
        console.error("Airtable create subscriber error:", response.status, response.statusText, respText || "");
        return res.status(response.status).send("Failed to create subscriber record.");
      }

      // cleanup pending token
      // @ts-ignore
      pendingSubscribers.delete(token);

      // simple confirmation page
      return res.send(`<html><body><h1>Subscription confirmed</h1><p>Thanks, ${pending.name}! Your email ${pending.email} has been verified and added to our list.</p></body></html>`);
    } catch (err) {
      console.error("Error verifying subscriber:", err);
      return res.status(500).send("Verification failed");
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

  // Suggestions POST endpoint - store submitted suggestions into Airtable
  app.post("/api/suggestions", async (req, res) => {
    try {
      const baseId = process.env.AIRTABLE_BASE_ID;
      const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
      const accessToken = accessTokenRaw?.trim();
      const tableName = process.env.AIRTABLE_SUGGESTIONS_TABLE_NAME || "Suggestions";
      // Support multiple possible env var names for the submissions table id
      const tableId = process.env.AIRTABLE_SUGGESTIONS_TABLE_ID || process.env.AIRTABLE_SUBMISSION_TABLE_ID || process.env.AIRTABLE_SUBMISSIONS_TABLE_ID || "tblaZPYULiTTghY2Y";

      if (!baseId || !accessToken) {
        return res.status(500).json({ error: "Airtable configuration missing. Please set AIRTABLE_BASE_ID and AIRTABLE_ACCESS_TOKEN." });
      }

      const { name, category, website, grades, submitterName, submitterEmail } = req.body || {};

      if (!name || !category) {
        return res.status(400).json({ error: "Missing required fields: name and category" });
      }

      const tableIdentifier = tableId && tableId.trim().length > 0 ? tableId.trim() : tableName;
      const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableIdentifier)}`;

      const payload = {
        fields: {
          "Program Name": name,
          "Category": category,
          "Website link": (req.body.websiteLink as string) || "",
          // Airtable 'Grade Level' expects a single value in this base; send as comma-separated string
          "Grade Level": Array.isArray(grades) ? grades.join(", ") : (grades ? String(grades) : ""),
          "Submitted By": submitterName || "",
          "Contact Email": submitterEmail || "",
        },
      };

      const response = await fetch(airtableUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const bodyText = await response.text().catch(() => undefined);
        console.error("Airtable create error:", response.status, response.statusText, bodyText || "");
        return res.status(response.status).json({ error: response.statusText, details: bodyText });
      }

      const data = await response.json();
      res.status(201).json({ ok: true, record: data });
    } catch (error) {
      console.error("Error creating suggestion:", error);
      res.status(500).json({ error: "Failed to create suggestion" });
    }
  });

  // Subscribers POST endpoint - store subscriber info into Airtable
  app.post("/api/subscribers", async (req, res) => {
    try {
      const baseId = process.env.AIRTABLE_BASE_ID;
      const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
      const accessToken = accessTokenRaw?.trim();
      const tableName = process.env.AIRTABLE_SUBSCRIBERS_TABLE_NAME || "Subscribers";
      const tableId = process.env.AIRTABLE_SUBSCRIBERS_TABLE_ID || process.env.AIRTABLE_SUBSCRIBERS_TABLE || "";

      if (!baseId || !accessToken) {
        return res.status(500).json({ error: "Airtable configuration missing. Please set AIRTABLE_BASE_ID and AIRTABLE_ACCESS_TOKEN." });
      }

      let { name, email, grade } = req.body || {};

      name = typeof name === "string" ? name.trim() : "";
      email = typeof email === "string" ? email.trim() : "";

      const validateEmail = (e: string) => {
        if (!e) return false;
        if (e.length > 254) return false;
        const parts = e.split("@");
        if (parts.length !== 2) return false;
        const [local, domain] = parts;
        if (!local || !domain) return false;
        if (local.length > 64) return false;
        const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
        return emailRegex.test(e);
      };

      if (!name || !email) {
        return res.status(400).json({ error: "Missing required fields: name and email" });
      }

      if (!validateEmail(email)) {
        return res.status(400).json({ error: "Invalid email format" });
      }

      // Optionally skip email verification and create the subscriber immediately
      const skipVerification = process.env.SKIP_SUBSCRIBE_VERIFICATION === "true";
      if (skipVerification) {
        const tableIdentifier = tableId && tableId.trim().length > 0 ? tableId.trim() : tableName;
        const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableIdentifier)}`;
        const payload = {
          fields: {
            "Name": name,
            "Email": email,
            "Grade": grade || ""
          }
        };

        const createResp = await fetch(airtableUrl, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const createText = await createResp.text().catch(() => undefined);
        if (!createResp.ok) {
          console.error("Airtable create subscriber (skip verification) error:", createResp.status, createResp.statusText, createText || "");
          return res.status(createResp.status).json({ error: "Failed to create subscriber record", details: createText });
        }

        const created = await createResp.json().catch(() => undefined);
        return res.status(201).json({ ok: true, record: created });
      }
      // Instead of immediately creating a subscriber record, issue a verification email
      const smtpHost = process.env.SMTP_HOST;
      const smtpPort = parseInt(process.env.SMTP_PORT || "0", 10) || undefined;
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;

      if (!smtpHost || !smtpPort || !smtpUser || !smtpPass) {
        return res.status(500).json({ error: "SMTP configuration missing. Set SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS to enable verification emails." });
      }

      // generate token and store pending subscriber
      const token = randomBytes(20).toString("hex");
      const expires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
      // pendingSubscribers map is declared above when registerRoutes runs
      // @ts-ignore
      pendingSubscribers.set(token, { name, email, grade, expires });

      const baseUrl = (process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`).replace(/\/$/, "");
      const verifyUrl = `${baseUrl}/api/subscribers/verify?token=${token}`;

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: (process.env.SMTP_SECURE === "true") || smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });

      const from = process.env.SUBSCRIBE_FROM || `EosPrep <no-reply@${process.env.DOMAIN || 'localhost'}>`;
      const mailOptions = {
        from,
        to: email,
        subject: "Confirm your EosPrep subscription",
        text: `Hi ${name},\n\nPlease confirm your subscription by visiting the link below:\n${verifyUrl}\n\nIf you didn't request this, you can ignore this message.\n`,
        html: `<p>Hi ${name},</p><p>Please confirm your subscription by clicking <a href="${verifyUrl}">this link</a>.</p><p>If you didn't request this, you can ignore this message.</p>`,
      };

      try {
        await transporter.sendMail(mailOptions);
        return res.status(202).json({ ok: true, message: "Verification email sent" });
      } catch (err) {
        console.error("Error sending verification email:", err);
        // cleanup pending
        // @ts-ignore
        pendingSubscribers.delete(token);
        return res.status(500).json({ error: "Failed to send verification email" });
      }
    } catch (error) {
      console.error("Error creating subscriber:", error);
      res.status(500).json({ error: "Failed to create subscriber" });
    }
  });

  // Diagnostic route: list subscribers from Airtable to verify access
  app.get("/api/subscribers", async (_req, res) => {
    try {
      const baseId = process.env.AIRTABLE_BASE_ID;
      const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
      const accessToken = accessTokenRaw?.trim();
      const tableName = process.env.AIRTABLE_SUBSCRIBERS_TABLE_NAME || "Subscribers";
      const tableId = process.env.AIRTABLE_SUBSCRIBERS_TABLE_ID || process.env.AIRTABLE_SUBSCRIBERS_TABLE || "";

      if (!baseId || !accessToken) {
        return res.status(500).json({ error: "Airtable configuration missing. Please set AIRTABLE_BASE_ID and AIRTABLE_ACCESS_TOKEN." });
      }

      const tableIdentifier = tableId && tableId.trim().length > 0 ? tableId.trim() : tableName;
      const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableIdentifier)}`;

      console.log(`Fetching subscribers from Airtable table: ${tableIdentifier}`);

      const response = await fetch(airtableUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      const text = await response.text().catch(() => undefined);
      let data: any = undefined;
      try {
        data = text ? JSON.parse(text) : undefined;
      } catch (e) {
        data = undefined;
      }

      if (!response.ok) {
        console.error("Airtable subscribers fetch error:", response.status, response.statusText, text || "");
        return res.status(response.status).json({ error: response.statusText, details: data || text });
      }

      res.json({ ok: true, records: data?.records || [] });
    } catch (err) {
      console.error("Error fetching subscribers:", err);
      res.status(500).json({ error: "Failed to fetch subscribers" });
    }
  });
  // Counseling API endpoint
app.get("/api/counseling", async (_req, res) => {
  try {
    const baseId = process.env.AIRTABLE_BASE_ID;
    const tableId = process.env.AIRTABLE_COUNSELING_TABLE_ID;
    const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
    const accessToken = accessTokenRaw?.trim();

    if (!baseId || !accessToken || !tableId) {
      return res.status(500).json({
        error: "Airtable configuration missing. Please set AIRTABLE_BASE_ID, AIRTABLE_ACCESS_TOKEN, and AIRTABLE_COUNSELING_TABLE_ID.",
      });
    }

    const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}`;
    console.log("Fetching counseling data from Airtable:", airtableUrl);

    const response = await fetch(airtableUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      let bodyText: string | undefined;
      try {
        bodyText = await response.clone().text();
      } catch (e) {
        bodyText = undefined;
      }
      console.error("Airtable counseling API error:", response.status, response.statusText, bodyText || "");
      return res.status(response.status).json({ error: response.statusText, details: bodyText });
    }

    const data = await response.json();

    if (!Array.isArray(data.records)) {
      console.warn("Unexpected Airtable response:", data);
      return res.status(500).json({ error: "Invalid data structure from Airtable" });
    }

    const counselors = data.records.map((record: any) => ({
      id: record.id,
      counselor: record.fields["Counselor"] || "No counselor listed",
      organization: record.fields["Organization"] || "N/A",
      description: record.fields["Description"] || "",
      website: record.fields["Website"] || "",
    }));

    console.log(`Fetched ${counselors.length} counselors from Airtable`);

    res.json(counselors);
  } catch (error) {
    console.error("Error fetching counseling records:", error);
    res.status(500).json({ error: "Failed to fetch counseling records from Airtable" });
  }
});
  // Contact form endpoint
  app.post("/api/contact", async (req, res) => {
    try {
      const { name, email, subject, message } = req.body;

      // Validate required fields
      if (!name || !email || !message) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const baseId = process.env.AIRTABLE_BASE_ID;
      const contactTableId = process.env.AIRTABLE_CONTACT_TABLE_ID || "tblQQxITvoSw6De2W";
      const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
      const accessToken = accessTokenRaw?.trim();

      if (!baseId || !accessToken) {
        return res.status(500).json({ error: "Airtable configuration missing" });
      }

      // Save contact form to Airtable
      const airtableUrl = `https://api.airtable.com/v0/${baseId}/${contactTableId}`;
      
      const airtableResponse = await fetch(airtableUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          records: [
            {
              fields: {
                Name: name,
                Email: email,
                Subject: subject,
                Message: message,
              },
            },
          ],
        }),
      });

      if (!airtableResponse.ok) {
        const errorBody = await airtableResponse.text();
        console.error("Airtable contact save error:", airtableResponse.status, errorBody);
        return res.status(airtableResponse.status).json({ error: "Failed to save message" });
      }

      return res.status(200).json({ ok: true, message: "Message saved successfully" });
    } catch (error) {
      console.error("Error processing contact form:", error);
      res.status(500).json({ error: "Failed to process contact form" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
  
