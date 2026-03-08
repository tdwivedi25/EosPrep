exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  try {
    const { name, email, subject, message } = JSON.parse(event.body);

    // Validate required fields
    if (!name || !email || !message) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing required fields" }),
      };
    }

    const baseId = process.env.AIRTABLE_BASE_ID;
    const contactTableId = process.env.AIRTABLE_CONTACT_TABLE_ID || "tblQQxITvoSw6De2W";
    const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN || process.env.AIRTABLE_API_KEY;
    const accessToken = accessTokenRaw ? accessTokenRaw.trim() : undefined;

    if (!baseId || !accessToken) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Airtable configuration missing" }),
      };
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
      return {
        statusCode: airtableResponse.status,
        body: JSON.stringify({ error: "Failed to save message" }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ ok: true, message: "Message saved successfully" }),
      headers: { "Content-Type": "application/json" },
    };
  } catch (err) {
    console.error("Error in contact function:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message || String(err) }),
    };
  }
};
