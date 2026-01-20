// Vercel Serverless Function: create and list subscribers in Airtable
export default async function handler(req, res) {
  const baseId = process.env.AIRTABLE_BASE_ID;
  const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
  const accessToken = accessTokenRaw ? accessTokenRaw.trim() : undefined;
  const tableName = process.env.AIRTABLE_SUBSCRIBERS_TABLE_NAME || 'Subscribers';
  const tableId = process.env.AIRTABLE_SUBSCRIBERS_TABLE_ID || process.env.AIRTABLE_SUBSCRIBERS_TABLE;

  if (!baseId || !accessToken) {
    return res.status(500).json({ error: 'Airtable configuration missing. Set AIRTABLE_BASE_ID and AIRTABLE_ACCESS_TOKEN.' });
  }

  const tableIdentifier = tableId && tableId.trim().length > 0 ? tableId.trim() : tableName;
  const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableIdentifier)}`;

  try {
    if (req.method === 'GET') {
      const resp = await fetch(`${airtableUrl}?maxRecords=100`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const text = await resp.text().catch(() => undefined);
      let data;
      try { data = text ? JSON.parse(text) : undefined; } catch (e) { data = undefined; }
      if (!resp.ok) return res.status(resp.status).json({ error: resp.statusText, details: data || text });
      return res.status(200).json({ ok: true, records: data?.records || [] });
    }

    if (req.method === 'POST') {
      const { name, email, grade } = req.body || {};
      if (!name || !email) return res.status(400).json({ error: 'Missing required fields: name and email' });

      // Try to guess field names minimally; default to common names
      const payload = { fields: { Name: name, Email: email } };
      if (grade) payload.fields.Grade = grade;

      const resp = await fetch(airtableUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const text = await resp.text().catch(() => undefined);
      let data;
      try { data = text ? JSON.parse(text) : undefined; } catch (e) { data = undefined; }
      if (!resp.ok) return res.status(resp.status).json({ error: resp.statusText, details: data || text });
      return res.status(201).json({ ok: true, record: data });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Error in /api/subscribers function:', err);
    return res.status(500).json({ error: 'Failed to handle subscribers request' });
  }
}
