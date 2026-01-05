// Vercel Serverless Function: accepts suggestion submissions and forwards to Airtable
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const baseId = process.env.AIRTABLE_BASE_ID;
  const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
  const accessToken = accessTokenRaw ? accessTokenRaw.trim() : undefined;
  const tableName = process.env.AIRTABLE_SUGGESTIONS_TABLE_NAME || 'Suggestions';
  const tableId = process.env.AIRTABLE_SUGGESTIONS_TABLE_ID || process.env.AIRTABLE_SUBMISSION_TABLE_ID || process.env.AIRTABLE_SUBMISSIONS_TABLE_ID;

  if (!baseId || !accessToken) {
    return res.status(500).json({ error: 'Airtable configuration missing. Set AIRTABLE_BASE_ID and AIRTABLE_ACCESS_TOKEN.' });
  }

  try {
    const { name, category, website, grades, submitterName, submitterEmail } = req.body || {};

    if (!name || !category) {
      return res.status(400).json({ error: 'Missing required fields: name and category' });
    }

    const tableIdentifier = tableId && tableId.trim().length > 0 ? tableId.trim() : tableName;
    const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableIdentifier)}`;

    const payload = {
      fields: {
        'Program Name': name,
        'Category': category,
        'Website link': website || '',
        'Grade Level': Array.isArray(grades) ? grades.join(', ') : (grades ? String(grades) : ''),
        'Submitted By': submitterName || '',
        'Contact Email': submitterEmail || '',
      },
    };

    const response = await fetch(airtableUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const text = await response.text().catch(() => undefined);
    let json;
    try { json = text ? JSON.parse(text) : undefined; } catch (e) { json = undefined; }

    if (!response.ok) {
      return res.status(response.status).json({ error: response.statusText, details: json || text });
    }

    return res.status(201).json({ ok: true, record: json });
  } catch (err) {
    console.error('Error in /api/suggestions function:', err);
    return res.status(500).json({ error: 'Failed to create suggestion' });
  }
}
