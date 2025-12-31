import express from "express";
import Airtable from "airtable";

const router = express.Router();

// Load Airtable config from environment
const apiKey = process.env.AIRTABLE_API_KEY;
const baseId = process.env.AIRTABLE_BASE_ID;
const tableName = process.env.AIRTABLE_TABLE_NAME;

if (!apiKey || !baseId || !tableName) {
  throw new Error(
    "Airtable configuration missing. Please set API key, base ID, and table name."
  );
}

// Connect to Airtable
const base = new Airtable({ apiKey }).base(baseId);

// GET /api/programs
router.get("/programs", async (_req, res) => {
  try {
    const records = await base(tableName).select().all();
    const programs = records.map(r => r.fields);
    res.json(programs);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
