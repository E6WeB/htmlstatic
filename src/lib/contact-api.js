// src/lib/contact-api.js - Spam-protected /api/contact handler for StaticStack
const MAX_BODY_BYTES = 32 * 1024;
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

const URL_REGEX =
  /(?:https?:\/\/|ftps?:\/\/|www\.)[^\s]+|(?:\b[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|org|net|io|co|ai|biz|info|xyz|me|ru|cn|top|online|site|shop|tech|club|store|app)\b(?:[/?#][^\s]*)?|\[url[=\]]|\[link[=\]]|\b(?:t\.me|wa\.me|bit\.ly|tinyurl\.com)\b/i;

const COMMERCIAL_REGEX =
  /(?:[$€£¥]\s*\d+|\b\d+\s*(?:usd|eur|gbp|dollars?|bucks)\b|\b(?:pricing|price|packages?|rates?|quote)\s*[:=]?\s*[$€£]?\d+|\b50\s*%|\b\d{1,3}\s*%\s*(?:off|discount|save|savings)\b)/i;

function isSpamSubmission({ name, name_2, email, message }) {
  const domain = (email.split('@')[1] || '').toLowerCase();
  if (DISPOSABLE_DOMAINS.has(domain)) {
    return 'Please use a non-disposable email address.';
  }
  const combined = `${name} ${name_2} ${message}`.toLowerCase();
  if (BLOCKED_PHRASES.some(phrase => combined.includes(phrase))) {
    return 'Your message was flagged by our spam filter.';
  }
  if (URL_REGEX.test(message) || COMMERCIAL_REGEX.test(message)) {
    return 'Links and promotional offers are not allowed in the contact form.';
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
  const fullName = [data.name, data.name_2].filter(Boolean).join(' ').trim();
  const subject = `[StaticStack] ${data.choice} — ${fullName}`;
  const textBody = [
    `New Contact Form Submission`,
    `---------------------------`,
    `Name: ${fullName}`,
    `Email: ${data.email}`,
    data.phone ? `Phone: ${data.phone}` : null,
    `Subject: ${data.choice}`,
    ``,
    `Message:`,
    data.message
  ].filter(v => v !== null).join('\n');

  const htmlBody = `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <tr>
    <td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;max-width:100%;">
        <tr>
          <td>
            <h2 style="margin:0 0 16px;font-size:20px;color:#0f172a;">New StaticStack Contact Message</h2>
            <p style="margin:0 0 8px;font-size:14px;color:#334155;"><strong>Name:</strong> ${escapeHtml(fullName)}</p>
            <p style="margin:0 0 8px;font-size:14px;color:#334155;"><strong>Email:</strong> ${escapeHtml(data.email)}</p>
            ${data.phone ? `<p style="margin:0 0 8px;font-size:14px;color:#334155;"><strong>Phone:</strong> ${escapeHtml(data.phone)}</p>` : ''}
            <p style="margin:0 0 16px;font-size:14px;color:#334155;"><strong>Subject:</strong> ${escapeHtml(data.choice)}</p>
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px;font-size:14px;line-height:1.6;color:#1e293b;white-space:pre-wrap;">${escapeHtml(data.message)}</div>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>`.trim();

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

async function sendViaEmailit({ mailFrom, mailTo, replyTo, subject, textBody, htmlBody }) {
  const res = await fetch('https://api.emailit.com/v2/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.EMAILIT_API_KEY}`,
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

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }

  // Silent honeypot & time-trap (< 2s)
  const botcheck = String(body.botcheck || '').trim();
  const loadedAt = Number(body.form_loaded_at || 0);
  if (botcheck || (loadedAt > 0 && Date.now() - loadedAt < 2000)) {
    return sendJson(res, 200, { ok: true });
  }

  const name = String(body.name || '').trim();
  const name_2 = String(body.name_2 || '').trim();
  const email = String(body.email || '').trim();
  const phone = String(body.phone || '').trim();
  const choice = String(body.choice || '').trim();
  const message = String(body.message || '').trim();

  if (!name || name.length > 80) {
    return sendJson(res, 400, { ok: false, error: 'Please enter your first name.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return sendJson(res, 400, { ok: false, error: 'Please enter a valid email address.' });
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
  const hasSmtp = Boolean(process.env.SMTP_HOST && mailFrom && mailTo);
  const hasEmailit = Boolean(process.env.EMAILIT_API_KEY && mailFrom && mailTo);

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
    if (hasSmtp) {
      await sendViaSmtp({ mailFrom, mailTo, replyTo, subject, textBody, htmlBody });
    } else {
      await sendViaEmailit({ mailFrom, mailTo, replyTo, subject, textBody, htmlBody });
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

