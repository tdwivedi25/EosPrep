// Vercel Serverless Function: proxies Airtable for /api/programs
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const baseId = process.env.AIRTABLE_BASE_ID;
  const tableName = process.env.AIRTABLE_TABLE_NAME || 'EosPrep Database';
  const tableId = process.env.AIRTABLE_TABLE_ID;
  const accessTokenRaw = process.env.AIRTABLE_ACCESS_TOKEN ?? process.env.AIRTABLE_API_KEY;
  const accessToken = accessTokenRaw ? accessTokenRaw.trim() : undefined;

  if (!baseId || !accessToken) {
    return res.status(500).json({ error: 'Airtable configuration missing. Set AIRTABLE_BASE_ID and AIRTABLE_ACCESS_TOKEN.' });
  }

  try {
    const tableIdentifier = tableId && tableId.trim().length > 0 ? tableId.trim() : tableName;
    const airtableUrl = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableIdentifier)}`;

    const response = await fetch(airtableUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const body = await response.text().catch(() => undefined);
      return res.status(response.status).json({ error: response.statusText, details: body });
    }

    const data = await response.json();

    const programs = (data.records || []).map((record) => ({
      id: record.id,
      name: record.fields['Program Name'] || record.fields.Name || '',
      field: record.fields.Interest || record.fields.Field || record.fields.Category || '',
      gradeLevel: Array.isArray(record.fields['Grade Level'])
        ? record.fields['Grade Level']
        : record.fields['Grade Level']
        ? [record.fields['Grade Level']]
        : [],
      location: record.fields.Location || '',
      mode: record.fields.Mode || record.fields['Mode'] || record.fields.Delivery || '',
      dates: record.fields.Dates || '',
      cost: record.fields.Cost || '',
      description: record.fields.Description || '',
      link: record.fields.Website || record.fields.Link || record.fields.URL || '',
      image: record.fields.Image?.[0]?.url || record.fields.Image || undefined,
      duration: record.fields.Duration || undefined,
    }));

    return res.status(200).json(programs);
  } catch (err) {
    console.error('Error in /api/programs function:', err);
    return res.status(500).json({ error: 'Failed to fetch programs' });
  }
}
