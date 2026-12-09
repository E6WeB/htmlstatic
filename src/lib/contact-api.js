// src/lib/contact-api.js - Spam-protected /api/contact handler for StaticStack
const MAX_BODY_BYTES = 32 * 1024;
const MIN_FORM_TIME_MS = 2000;
const MAX_FORM_TIME_MS = 24 * 60 * 60 * 1000;
const COOLDOWN_MS = 60 * 1000;
const HOURLY_WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_HOUR = 5;

const ipSubmissions = new Map();

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'guerrillamail.com',
  'guerrillamail.info',
  'tempmail.com',
  'temp-mail.org',
  '10minutemail.com',
  'yopmail.com',
  'trashmail.com',
  'sharklasers.com',
  'throwawaymail.com',
  'maildrop.cc',
  'getnada.com',
  'dispostable.com'
]);

const BLOCKED_PHRASES = [
  'first page of google',
  'rank on google',
  'google ranking',
  'seo audit',
  'seo service',
  'seo services',
  'increase traffic',
  'boost your rank',
  'search engine optimization',
  'serp',
  'backlink',
  'backlinks',
  'link building',
  'dofollow',
  'high da',
  'high dr',
  'domain authority',
  'pbn',
  'backlink building',
  'guest post',
  'guest posting',
  'guest article',
  'write for us',
  'sponsored post',
  'content placement',
  'collaborate on an article',
  'editorial link',
  'crypto',
  'bitcoin',
  'btc',
  'ethereum',
  'eth',
  'usdt',
  'airdrop',
  'token presale',
  'binance',
  'metamask',
  'trading signals',
  'web3 investment',
  'lead generation',
  'b2b leads',
  'cold email',
  'whitelabel',
  'grow your revenue',
  'guaranteed sales',
  'dear webmaster',
  'dear website owner',
  'dear site owner',
  'noticed some errors on your website',
  'quick question regarding your site',
  'whatsapp me',
  'telegram @',
  'free shipping',
  'order yours now'
];

const HTML_REGEX = /<\/?[a-z!\/][^>]*>/i;

const URL_REGEX =
  /(?:https?:\/\/|ftps?:\/\/|mailto:|www\.)[^\s]+|(?:\b[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|org|net|io|co|ai|biz|info|xyz|me|ru|cn|top|online|site|shop|tech|club|store|app)\b(?:[/?#][^\s]*)?|\[url[=\]]|\[link[=\]]|\b(?:t\.me|wa\.me|bit\.ly|tinyurl\.com|t\.co|rb\.gy|is\.gd)\b/i;

const COMMERCIAL_REGEX =
  /(?:[$€£¥]\s*\d+|\b\d+\s*(?:usd|eur|gbp|dollars?|bucks)\b|\b(?:pricing|price|packages?|rates?|quote)\s*[:=]?\s*[$€£]?\d+|\b50\s*%|\b\d{1,3}\s*%\s*(?:off|discount|save|savings)\b)/i;

const REPEATED_CHAR_REGEX = /(.)\1{9,}/;

function isAllowedOrigin(req) {
  const origin = req.headers.origin || req.headers.referer || '';
  if (!origin) return true;
  try {
    const host = new URL(origin).hostname.toLowerCase();
    return (
      host === 'staticstack.app' ||
      host === 'www.staticstack.app' ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.wasmer.app')
    );
  } catch {
    return false;
  }
}

function hasHeaderInjection(...values) {
  return values.some(v => /[\r\n]/.test(String(v || '')));
}

function isSpamSubmission({ name, name_2, email, message }) {
  const domain = (email.split('@')[1] || '').toLowerCase();
  if (DISPOSABLE_DOMAINS.has(domain)) {
    return 'Please use a non-disposable email address.';
  }
  if (/(?:https?:|www\.|@)/i.test(name) || /(?:https?:|www\.|@)/i.test(name_2)) {
    return 'Names cannot contain URLs or email addresses.';
  }
  const combined = `${name} ${name_2} ${message}`.toLowerCase();
  if (BLOCKED_PHRASES.some(phrase => combined.includes(phrase))) {
    return 'Your message was flagged by our spam filter.';
  }
  if (/[$%]/.test(combined) || HTML_REGEX.test(message) || URL_REGEX.test(message) || COMMERCIAL_REGEX.test(message)) {
    return 'HTML, links, currency symbols ($), percentage signs (%), and promotional offers are not allowed in the contact form.';
  }
  if (REPEATED_CHAR_REGEX.test(message) || (message.length > 40 && !/\s/.test(message))) {
    return 'Please enter a valid, readable message.';
  }
  return null;
}

async function verifyTurnstile(token, clientIp) {
  const secret = process.env.TURNSTILE_SECRET_KEY || '';
  if (!secret || process.env.SKIP_TURNSTILE === 'true') return true;
  if (!token) return false;
  const form = new URLSearchParams();
  form.set('secret', secret);
  form.set('response', token);
  if (clientIp && clientIp !== 'unknown') form.set('remoteip', clientIp);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString()
  });
  const data = await res.json().catch(() => ({}));
  return Boolean(data && data.success);
}

function getClientIp(req) {
  const cf = req.headers['cf-connecting-ip'];
  if (cf) return String(cf).split(',')[0].trim();
  const xff = req.headers['x-forwarded-for'];
  if (xff) return String(xff).split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate'
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks = [];
    req.on('data', chunk => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function checkRateLimit(ip) {
  const now = Date.now();
  const recent = (ipSubmissions.get(ip) || []).filter(ts => now - ts < HOURLY_WINDOW_MS);
  if (recent.length > 0 && now - recent[recent.length - 1] < COOLDOWN_MS) {
    return { allowed: false, error: 'Please wait a minute before sending another message.' };
  }
  if (recent.length >= MAX_PER_HOUR) {
    return { allowed: false, error: 'Too many messages sent recently. Please try again later.' };
  }
  recent.push(now);
  ipSubmissions.set(ip, recent);
  return { allowed: true };
}

function buildEmailContent(data) {
  const fullName = [data.name, data.name_2].filter(Boolean).join(' ').replace(/[\r\n]+/g, ' ').trim();
  const safeChoice = String(data.choice || '').replace(/[\r\n]+/g, ' ').trim();
  const subject = `[StaticStack] ${safeChoice} — ${fullName}`;
  const now = new Date();
  const submittedAt = now.toISOString();
  const submittedReadable = now.toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Chicago'
  });
  const telHref = String(data.phone || '').replace(/[^\d+]/g, '');

  const textBody = [
    'New Contact Form Submission — StaticStack',
    '-------------------------------------------------------',
    `Name:      ${fullName}`,
    `Email:     ${data.email}`,
    `Phone:     ${data.phone}`,
    `Subject:   ${safeChoice}`,
    `Submitted: ${submittedReadable} CT (${submittedAt})`,
    '',
    'Message:',
    data.message,
    '',
    '-------------------------------------------------------',
    `© ${now.getFullYear()} StaticStack`,
    'Contact: https://www.staticstack.app/contact',
    'Community: https://www.staticstack.app/community',
    'Archive: https://www.staticstack.app/archive'
  ].join('\n');

  const htmlBody = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <div style="display:none;font-size:1px;color:#f1f5f9;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
    New message from ${escapeHtml(fullName)} — ${escapeHtml(safeChoice)}
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background-color:#f1f5f9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;max-width:600px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
          <tr>
            <td align="center" style="padding:26px 28px 22px;background-color:#0f172a;color:#f8fafc;text-align:center;">
              <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#1e293b;border:1px solid #334155;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#38bdf8;margin-bottom:10px;">
                StaticStack
              </div>
              <div style="font-size:22px;font-weight:800;line-height:1.25;color:#ffffff;letter-spacing:-0.01em;">
                New Contact Message
              </div>
              <div style="font-size:12px;color:#94a3b8;margin-top:4px;">
                Static Website Toolkit &amp; Community
              </div>
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;color:#e2e8f0;margin-top:14px;padding-top:12px;border-top:1px solid #1e293b;">
                <span style="color:#94a3b8;font-weight:400;">Subject:</span> ${escapeHtml(safeChoice)}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
                <tr>
                  <td style="padding:10px 16px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;width:96px;vertical-align:top;">From</td>
                  <td style="padding:10px 16px 10px 0;font-size:14px;font-weight:600;color:#0f172a;">${escapeHtml(fullName)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 16px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;border-top:1px solid #e2e8f0;vertical-align:top;">Email</td>
                  <td style="padding:10px 16px 10px 0;font-size:14px;border-top:1px solid #e2e8f0;overflow-wrap:break-word;word-break:break-word;">
                    <a href="mailto:${escapeHtml(data.email)}" style="color:#0284c7;text-decoration:underline;">${escapeHtml(data.email)}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 16px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;border-top:1px solid #e2e8f0;vertical-align:top;">Phone</td>
                  <td style="padding:10px 16px 10px 0;font-size:14px;color:#0f172a;border-top:1px solid #e2e8f0;">
                    <a href="tel:${escapeHtml(telHref)}" style="color:#0284c7;text-decoration:underline;">${escapeHtml(data.phone)}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 16px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;border-top:1px solid #e2e8f0;vertical-align:top;">Received</td>
                  <td style="padding:10px 16px 10px 0;font-size:13px;color:#475569;border-top:1px solid #e2e8f0;">${escapeHtml(submittedReadable)} CT</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px 24px;">
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#64748b;margin-bottom:8px;">
                Message
              </div>
              <div style="padding:16px 18px;background-color:#ffffff;border-left:4px solid #0284c7;border-top:1px solid #e2e8f0;border-right:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;border-radius:0 8px 8px 0;font-size:15px;line-height:1.65;color:#1e293b;white-space:pre-wrap;overflow-wrap:break-word;word-break:break-word;">${escapeHtml(data.message)}</div>
            </td>
          </tr>
          <tr>
            <td align="right" style="padding:0 28px 26px;text-align:right;">
              <a href="mailto:${escapeHtml(data.email)}?subject=${encodeURIComponent(`Re: ${safeChoice} — StaticStack`)}" style="display:inline-block;padding:11px 20px;background-color:#0284c7;color:#ffffff;text-decoration:none;border-radius:8px;font-size:14px;font-weight:600;">
                Reply to ${escapeHtml(data.name)} &rarr;
              </a>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:18px 28px;background-color:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.6;color:#64748b;text-align:center;">
              <div style="margin-bottom:6px;">
                <a href="https://www.staticstack.app/community" style="color:#0284c7;text-decoration:none;font-weight:600;">Community</a>
                &nbsp;&middot;&nbsp;
                <a href="https://www.staticstack.app/archive" style="color:#0284c7;text-decoration:none;font-weight:600;">Archive</a>
                &nbsp;&middot;&nbsp;
                <a href="https://www.staticstack.app/contact" style="color:#0284c7;text-decoration:none;font-weight:600;">Contact</a>
              </div>
              <div>
                &copy; ${now.getFullYear()} <a href="https://www.staticstack.app" style="color:#475569;text-decoration:none;font-weight:600;">StaticStack</a>. All rights reserved.
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { fullName, subject, textBody, htmlBody };
}

async function sendViaSmtp({ mailFrom, mailTo, replyTo, subject, textBody, htmlBody }) {
  let nodemailer;
  try {
    nodemailer = require('nodemailer');
  } catch {
    throw new Error('SMTP transport requires nodemailer to be installed.');
  }
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' }
      : undefined
  });

  await transporter.sendMail({
    from: mailFrom,
    to: mailTo,
    replyTo,
    subject,
    text: textBody,
    html: htmlBody
  });
}

async function sendViaEmailit({ apiKey, mailFrom, mailTo, replyTo, subject, textBody, htmlBody }) {
  const res = await fetch('https://api.emailit.com/v2/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify({
      from: mailFrom,
      to: mailTo,
      reply_to: replyTo,
      subject,
      text: textBody,
      html: htmlBody
    })
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Emailit API error (${res.status}): ${errText}`);
  }
}

async function handleContact(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }
  if (!isAllowedOrigin(req)) {
    return sendJson(res, 403, { ok: false, error: 'Forbidden origin' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }

  // Silent honeypot & time-trap (< 2s or > 24h)
  const botcheck = String(body.botcheck || '').trim();
  const loadedAt = Number(body.form_loaded_at || 0);
  const elapsed = loadedAt > 0 ? Date.now() - loadedAt : MIN_FORM_TIME_MS;
  if (botcheck || elapsed < MIN_FORM_TIME_MS || elapsed > MAX_FORM_TIME_MS) {
    return sendJson(res, 200, { ok: true });
  }

  const name = String(body.name || '').trim();
  const name_2 = String(body.name_2 || '').trim();
  const email = String(body.email || '').trim();
  const phone = String(body.phone || '').trim();
  const choice = String(body.choice || '').trim();
  const message = String(body.message || '').trim();

  if (hasHeaderInjection(name, name_2, email, phone, choice)) {
    return sendJson(res, 400, { ok: false, error: 'Invalid characters in submission.' });
  }

  if (!name || name.length > 80) {
    return sendJson(res, 400, { ok: false, error: 'Please enter your first name.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return sendJson(res, 400, { ok: false, error: 'Please enter a valid email address.' });
  }
  if (!/^[0-9+\-\s().]{7,20}$/.test(phone) || phone.replace(/\D/g, '').length < 7) {
    return sendJson(res, 400, { ok: false, error: 'Please enter a valid phone number (at least 7 digits).' });
  }
  if (!choice || choice.length > 100) {
    return sendJson(res, 400, { ok: false, error: 'Please select a subject.' });
  }
  if (message.length < 10 || message.length > 5000) {
    return sendJson(res, 400, { ok: false, error: 'Message must be between 10 and 5000 characters.' });
  }

  const spamReason = isSpamSubmission({ name, name_2, email, message });
  if (spamReason) {
    return sendJson(res, 400, { ok: false, error: spamReason });
  }

  const clientIp = getClientIp(req);
  const turnstileOk = await verifyTurnstile(String(body['cf-turnstile-response'] || ''), clientIp);
  if (!turnstileOk) {
    return sendJson(res, 400, { ok: false, error: 'Verification failed. Please try again.' });
  }

  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return sendJson(res, 429, { ok: false, error: rate.error });
  }

  const mailFrom = process.env.MAIL_FROM || process.env.SMTP_USER || '';
  const mailTo = process.env.MAIL_TO || '';
  const emailitApiKey =
    process.env.EMAILIT_API_KEY ||
    (process.env.SMTP_HOST === 'smtp.emailit.com' && (process.env.SMTP_PASS || '').startsWith('secret_')
      ? process.env.SMTP_PASS
      : '');
  const hasSmtp = Boolean(process.env.SMTP_HOST && mailFrom && mailTo);
  const hasEmailit = Boolean(emailitApiKey && mailFrom && mailTo);

  if (!hasSmtp && !hasEmailit) {
    return sendJson(res, 503, {
      ok: false,
      error: 'Email delivery is not configured yet. Please reach out via Facebook or GitHub.'
    });
  }

  const { fullName, subject, textBody, htmlBody } = buildEmailContent({
    name,
    name_2,
    email,
    phone,
    choice,
    message
  });
  const replyTo = `"${fullName.replace(/"/g, '')}" <${email}>`;

  try {
    if (hasEmailit) {
      await sendViaEmailit({ apiKey: emailitApiKey, mailFrom, mailTo, replyTo, subject, textBody, htmlBody });
    } else {
      await sendViaSmtp({ mailFrom, mailTo, replyTo, subject, textBody, htmlBody });
    }
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    console.error('Contact email error:', err);
    return sendJson(res, 500, {
      ok: false,
      error: 'Failed to send message. Please try again later.'
    });
  }
}

module.exports = { handleContact };

