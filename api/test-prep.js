// Vercel Serverless Function: proxies Airtable for /api/test-prep
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const baseId = process.env.AIRTABLE_BASE_ID;
  const tableName = process.env.AIRTABLE_TEST_PREP_TABLE_NAME || 'Test Prep';
  const tableId = process.env.AIRTABLE_TEST_PREP_TABLE_ID;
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
      name: record.fields['Resource Name'] || record.fields['Program Name'] || record.fields.Name || '',
      field: record.fields['Test Type'] || record.fields.Test || record.fields.Field || '',
      gradeLevel: [],
      location: '',
      mode: '',
      dates: '',
      cost: record.fields['Cost'] || record.fields.Price || '',
      description: record.fields.Description || record.fields.Summary || '',
      link: record.fields['Website'] || record.fields.Link || record.fields.URL || '',
      image: undefined,
      duration: undefined,
    }));

    return res.status(200).json(programs);
  } catch (err) {
    console.error('Error in /api/test-prep function:', err);
    return res.status(500).json({ error: 'Failed to fetch test-prep resources' });
  }
}
