const Airtable = require("airtable");

exports.handler = async function (event) {
  try {
    const apiKey = process.env.AIRTABLE_API_KEY;
    const baseId = process.env.AIRTABLE_BASE_ID;
    const tableName = process.env.AIRTABLE_TABLE_NAME;

    if (!apiKey || !baseId || !tableName) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Airtable not configured on server" }),
      };
    }

    const base = new Airtable({ apiKey }).base(baseId);
    const records = await base(tableName).select().all();
    const programs = records.map((r) => r.fields || {});

    return {
      statusCode: 200,
      body: JSON.stringify(programs),
      headers: { "Content-Type": "application/json" },
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message || String(err) }),
    };
  }
};
