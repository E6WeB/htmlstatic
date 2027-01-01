/**
 * Minimal zero-dependency Google Sheets v4 API client using a Service Account JSON.
 * Reads GOOGLE_SERVICE_ACCOUNT_JSON from env (raw JSON string or file path).
 */

const crypto = require('crypto');
const fs = require('fs');

const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID || '17KpZfb3UoTXLOXdiNS9Pm2VPQHMGv9bB6k_-J9NZ_No';

function loadServiceAccount() {
  const raw = (process.env.GOOGLE_SERVICE_ACCOUNT_JSON || '').trim();
  if (!raw) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON environment variable is not set');
  }
  if (raw.startsWith('{')) return JSON.parse(raw);
  return JSON.parse(fs.readFileSync(raw, 'utf8'));
}

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getAccessToken() {
  const sa = loadServiceAccount();
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64Url(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    })
  );
  const unsigned = `${header}.${payload}`;
  const sign = crypto.createSign('RSA-SHA256');
  sign.update(unsigned);
  const signature = sign.sign(sa.private_key, 'base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const jwt = `${unsigned}.${signature}`;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Google OAuth error: ${JSON.stringify(data)}`);
  return data.access_token;
}

async function sheetsRequest(method, endpoint, body = null, token = null) {
  const accessToken = token || (await getAccessToken());
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}${endpoint}`;
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Sheets API ${method} ${endpoint} failed: ${JSON.stringify(data)}`);
  return data;
}

async function getValues(range, token) {
  const encoded = encodeURIComponent(range);
  const data = await sheetsRequest('GET', `/values/${encoded}`, null, token);
  return data.values || [];
}

async function updateValues(range, values, token) {
  const encoded = encodeURIComponent(range);
  return sheetsRequest(
    'PUT',
    `/values/${encoded}?valueInputOption=USER_ENTERED`,
    { values },
    token
  );
}

async function appendValues(range, values, token) {
  const encoded = encodeURIComponent(range);
  return sheetsRequest(
    'POST',
    `/values/${encoded}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    { values },
    token
  );
}

async function ensureSheet(title, headerRow, token) {
  const meta = await sheetsRequest('GET', '?fields=sheets.properties', null, token);
  const existing = (meta.sheets || []).find((s) => s.properties.title === title);
  if (existing) return existing.properties.sheetId;

  const created = await sheetsRequest(
    'POST',
    ':batchUpdate',
    { requests: [{ addSheet: { properties: { title } } }] },
    token
  );
  const sheetId = created.replies[0].addSheet.properties.sheetId;

  if (headerRow && headerRow.length > 0) {
    await updateValues(`${title}!A1`, [headerRow], token);
    await sheetsRequest(
      'POST',
      ':batchUpdate',
      {
        requests: [
          {
            repeatCell: {
              range: { sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: headerRow.length },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.118, green: 0.161, blue: 0.231 },
                  textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } },
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat)',
            },
          },
          {
            updateSheetProperties: {
              properties: { sheetId, gridProperties: { frozenRowCount: 1 } },
              fields: 'gridProperties.frozenRowCount',
            },
          },
        ],
      },
      token
    );
  }
  return sheetId;
}

module.exports = {
  SPREADSHEET_ID,
  getAccessToken,
  getValues,
  updateValues,
  appendValues,
  ensureSheet,
};
