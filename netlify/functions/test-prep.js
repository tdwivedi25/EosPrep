const Airtable = require("airtable");

exports.handler = async function (event) {
  try {
    const apiKey = process.env.AIRTABLE_API_KEY || process.env.AIRTABLE_ACCESS_TOKEN;
    const baseId = process.env.AIRTABLE_BASE_ID;
    const tableId = process.env.AIRTABLE_TEST_PREP_TABLE_ID;
    const tableName = process.env.AIRTABLE_TEST_PREP_TABLE_NAME || "Test Prep";

    if (!apiKey || !baseId) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Airtable not configured on server" }),
      };
    }

    const base = new Airtable({ apiKey }).base(baseId);
    // Use explicit table ID if provided, otherwise fall back to table name
    const tableIdentifier = tableId || tableName;
    const records = await base(tableIdentifier).select().all();
    
    const programs = records.map((r) => ({
      id: r.id,
      name: r.fields["Resource Name"] || r.fields["Program Name"] || r.fields.Name || "",
      field: r.fields["Test Type"] || r.fields.Test || r.fields.Field || "",
      gradeLevel: [],
      location: "",
      mode: "",
      dates: "",
      cost: r.fields["Cost"] || r.fields.Price || "",
      description: r.fields.Description || r.fields.Summary || "",
      link: r.fields["Website"] || r.fields.Link || r.fields.URL || "",
      image: undefined,
      duration: undefined,
    }));

    return {
      statusCode: 200,
      body: JSON.stringify(programs),
      headers: { "Content-Type": "application/json" },
    };
  } catch (err) {
    console.error("Error in test-prep function:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message || String(err) }),
    };
  }
};
