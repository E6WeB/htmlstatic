/**
 * Verified pricing tiers, free allowances, and key limits for Paid & Freemium tools.
 * Keyed by tool slug (matching filename without .md).
 */
const TOOL_PRICING = {
  // === Paid Tools (7; muse-ai has custom pricing in its markdown) ===
  'grok-xai': {
    freeTier: 'No free production tier; limited free web/X access only',
    paidFrom: 'API from $1.00–$2.00 / 1M input & $2.00–$6.00 / 1M output tokens; SuperGrok $30/mo (X tiers from $8/mo)',
    limits: 'Pay-as-you-go API token billing; higher context/reasoning models priced per 1M tokens'
  },
  'outseta': {
    freeTier: 'No free tier (7-day free trial)',
    paidFrom: 'Start $47/mo ($37/mo billed annually)',
    limits: 'Up to 1,000 CRM contacts + 2% transaction fee on Start; Scale $97/mo yrly (1% fee), Pro $197/mo yrly'
  },
  'bootstrap-studio': {
    freeTier: 'No free tier (live browser demo available)',
    paidFrom: 'Lifetime license $59 one-time (Standard license with 1 yr updates)',
    limits: 'Lifetime includes permanent updates, 5 hosting slots, and Smart Forms'
  },
  'brickstatic': {
    freeTier: 'No free tier',
    paidFrom: 'Paid WordPress-to-static license (individual or bundle; promotional pricing varies)',
    limits: 'Covers unlimited static site exports on licensed Bricks/WordPress installs'
  },
  'getboosh': {
    freeTier: 'No free tier',
    paidFrom: 'BooshSEO / BooshDESIGN £24.99/yr; FEWD Studio £9.99/mo (£79.99/yr); GenCSS £49.99 one-time',
    limits: 'Desktop web tools licensed per product or annual/one-time bundle'
  },
  'sitereal': {
    freeTier: '7-day free trial only',
    paidFrom: '€69/yr or ~€99 launch / €199 regular Lifetime license (50% student discount)',
    limits: 'License covers up to 3 machines'
  },
  'logrocket': {
    freeTier: '$0/mo (1,000 sessions/mo, 1-month retention, 3 seats)',
    paidFrom: 'Core ~$69–$83/mo (~10K sessions/mo); Pro ~$292–$350+/mo (14-day trial)',
    limits: 'Session volume, data retention, and error/performance replay quotas scale by tier'
  },

  // === Freemium Tools (64) ===
  'chatgpt': {
    freeTier: '$0/mo (standard ChatGPT web access with usage caps)',
    paidFrom: 'Go $8/mo, Plus $20/mo, Pro $100–$500/mo; API pay-as-you-go from $0.05–$2.50 / 1M input tokens',
    limits: 'Free tier caps flagship model messages, file uploads, and image generation'
  },
  'chatgpt-openai': {
    freeTier: '$0/mo consumer access; API requires prepaid credits (pay-as-you-go)',
    paidFrom: 'API: GPT-4o-mini $0.15/$0.60, GPT-5-nano $0.05/$0.40, GPT-4o $2.50/$10.00 per 1M in/out tokens',
    limits: 'Token rate limits (RPM/TPM) scale by usage tier; ChatGPT Plus $20/mo'
  },
  'claude': {
    freeTier: '$0/mo (limited daily messages on Claude web/mobile)',
    paidFrom: 'Pro $20/mo, Max $100/mo; API pay-as-you-go from $0.10 / 1M input tokens',
    limits: 'Session message caps reset every few hours on Free; 5x+ higher usage on Pro/Max'
  },
  'claude-anthropic': {
    freeTier: '$0/mo web access; API uses prepaid pay-as-you-go credits',
    paidFrom: 'API: Haiku 5.5 $0.10/$0.50, Sonnet 5.5 $2.00/$10.00, Opus 5.5 $4.00/$20.00 per 1M in/out tokens',
    limits: 'Tiered RPM/TPM rate limits; prompt caching and batch API discounts available'
  },
  'google-gemini': {
    freeTier: '$0/mo (Gemini web app + rate-limited Free API tier in AI Studio)',
    paidFrom: 'Google AI Pro ~$19.99/mo; API pay-as-you-go from ~$0.25–$0.30 / 1M input tokens',
    limits: 'Free API tier is rate-limited and prompts may be used for product improvement'
  },
  'google-gemini-model': {
    freeTier: '$0/mo Free API tier (rate-limited RPM/TPM/RPD)',
    paidFrom: 'API: Flash-Lite ~$0.25–$0.30/$1.50–$2.50, Flash ~$0.75/$3.75, Pro ~$2.00/$10–$12 per 1M in/out tokens',
    limits: 'Higher context (>200K tokens) billed at higher per-token rates; paid tier excludes prompts from training'
  },
  'perplexity': {
    freeTier: '$0/mo (unlimited quick searches, 3 Pro searches/day)',
    paidFrom: 'Pro $20/mo ($200/yr); Education Pro $10/mo; Max $200/mo',
    limits: 'Free tier caps daily Pro/file-upload searches; API billed per request & token'
  },
  'recraft': {
    freeTier: '$0/mo (limited daily credits, public gallery, non-commercial use)',
    paidFrom: 'Basic $12/mo ($10/mo billed annually, 1,000 credits/mo); Pro from $20/mo; Teams from $22/seat/mo',
    limits: 'Free outputs are public and non-commercial; paid plans grant full commercial rights & private generations'
  },
  'cohere-command': {
    freeTier: '$0/mo Trial API key (20 req/min, 1,000 calls/mo, non-commercial)',
    paidFrom: 'Production API: Command R7B ~$0.0375/$0.15, Command R ~$0.15/$0.60, Command R+/A ~$0.80–$2.50 in per 1M tokens',
    limits: 'Trial keys cannot be used in commercial production'
  },
  'imgmov': {
    freeTier: 'Free watermarked previews + free browser Last Frame Extractor',
    paidFrom: 'Starter $9.99/mo, Pro ~$29/mo, or non-expiring credit packs from $4.99',
    limits: 'Free video/motion renders include watermarks and lower resolution caps'
  },
  'statcounter': {
    freeTier: '$0/mo Basic (tracks most recent 500 pageviews + 30-day paid trial)',
    paidFrom: 'Premium from $9/mo (100K+ pageviews, no ads, API access)',
    limits: 'Free tier logs only the last 500 pageviews'
  },
  'clerk': {
    freeTier: '$0/mo (50,000 Monthly Retained Users, unlimited apps, 100 orgs)',
    paidFrom: 'Pro from $20–$25/mo (removes Clerk branding, adds MFA & domain allow/deny lists)',
    limits: 'Free includes up to 50K MRUs and basic social/email auth'
  },
  'calendly': {
    freeTier: '$0/mo (1 active event type, 1 calendar connection, unlimited bookings)',
    paidFrom: 'Standard ~$10–$12/seat/mo; Teams ~$16–$20/seat/mo',
    limits: 'Free tier restricts you to 1 event type and Calendly branding'
  },
  'fireshot': {
    freeTier: '$0/mo FireShot Lite (visible area, selection, or full-page capture to PNG/JPEG/single-page PDF)',
    paidFrom: 'FireShot Pro ~$39.95/yr or Lifetime license ~$60–$99.95',
    limits: 'Lite shows upgrade prompts and locks annotation editor, multi-page PDFs, and batch capture'
  },
  'disqus': {
    freeTier: '$0/mo Basic (unlimited pageviews, ad-supported)',
    paidFrom: 'Plus ~$11–$12/mo (ad-free under 50K–100K views); Pro ~$105–$115/mo',
    limits: 'Free tier displays ads unless site qualifies for non-commercial ad-free exemptions'
  },
  'basin': {
    freeTier: '$0/mo (50 submissions/mo, 1 form, 30-day retention, 100 MB storage)',
    paidFrom: 'Starter $15/mo ($12.50/mo billed annually at $150/yr for 250 submissions/mo & 3 forms)',
    limits: 'Free plan limited to 1 form and 50 submissions/mo'
  },
  'craftforms': {
    freeTier: '$0/mo forever (unlimited forms & responses)',
    paidFrom: 'Pro ~$9/mo (custom domains, branding removal, analytics)',
    limits: 'Free tier includes CraftForms branding and standard notifications'
  },
  'formspree': {
    freeTier: '$0/mo (50 submissions/mo, unlimited forms, 30-day archive, 2 team emails)',
    paidFrom: 'Personal $15/mo ($10/mo billed annually at $120/yr for 200 submissions/mo)',
    limits: 'Free tier excludes file uploads and caps submissions at 50/mo'
  },
  'splitform': {
    freeTier: '$0/mo (500 total lifetime submissions, unlimited forms, email alerts, honeypot)',
    paidFrom: 'Pro from $5/mo (5,000/mo) or $49/yr (15,000/mo)',
    limits: 'Free tier caps at 500 lifetime submissions'
  },
  'web3forms': {
    freeTier: '$0/mo (250 submissions/mo, unlimited forms & access keys, 30-day history, CSV export)',
    paidFrom: 'Pro $12/mo billed annually ($149/yr for 10,000/mo); $49/yr student/non-profit plan',
    limits: 'Free tier caps at 250 submissions/mo and excludes file uploads'
  },
  'phantom-studio': {
    freeTier: '30-day risk-free trial / free preview',
    paidFrom: 'One-time Lifetime license (no recurring SaaS subscription)',
    limits: 'Single-purchase desktop/studio license'
  },
  'stacki': {
    freeTier: '100% Free & Open Source (MIT-licensed desktop visual builder for Astro)',
    paidFrom: 'None (no paid tiers or SaaS fees)',
    limits: 'Runs locally on your machine against your own Git/Astro repo'
  },
  'instatic': {
    freeTier: '$0 (MIT-licensed web editor, unlimited sites & users, collaboration, CLI)',
    paidFrom: 'Pro $19/mo ($190/yr or $570 one-time); Team starts at 3 seats ($156/seat/yr or $468/seat one-time)',
    limits: 'Pro tier (Desktop app, templates, support, premium plugins) is very expensive — not recommended'
  },
  'firebase-firestore': {
    freeTier: '$0/mo Spark (1 GiB storage, 50K reads/day, 20K writes/day, 20K deletes/day, 10 GiB/mo egress)',
    paidFrom: 'Blaze pay-as-you-go above free daily quotas',
    limits: 'Daily read/write/delete quotas reset every 24h on Spark'
  },
  'jsonbin': {
    freeTier: '$0/mo (~100 bins, ~1,000 daily API requests)',
    paidFrom: 'Starter/Pro ~$9.99–$19.99/mo',
    limits: 'Free tier caps total bins and daily request rate'
  },
  'cursor': {
    freeTier: '$0/mo Hobby (limited AI agent requests & tab completions)',
    paidFrom: 'Plus/Pro ~$8–$20/mo; higher tiers $30–$200+/mo; Teams ~$40/user/mo',
    limits: 'Fast premium model requests capped on Hobby'
  },
  'cloudflare-pages': {
    freeTier: '$0/mo (unlimited bandwidth/requests, 500 builds/mo, 30 projects, 5 custom domains/project, 100K Workers req/day)',
    paidFrom: 'Pro $20/domain/mo (5,000 builds/mo, 50 projects, unlimited domains); Workers Paid $5/mo',
    limits: '1 concurrent build and 500 builds/mo on Free'
  },
  'deno-deploy': {
    freeTier: '$0/mo (1M requests/mo, 100 GB bandwidth, 50ms CPU/req, 1 GiB KV, 5 members, 20 deployments)',
    paidFrom: 'Pro from $20/mo',
    limits: 'Free plan caps CPU time per request and monthly invocations'
  },
  'firebase-hosting': {
    freeTier: '$0/mo Spark (1 GB storage, 10 GB/mo data transfer, custom domains & SSL)',
    paidFrom: 'Blaze pay-as-you-go above free storage/transfer quotas',
    limits: '10 GB/mo bandwidth cap on Spark'
  },
  'fleek': {
    freeTier: '$0/mo Free tier (basic static/edge deployments & custom domains)',
    paidFrom: 'Paid tiers from ~$20/mo',
    limits: 'Bandwidth, build minutes, and edge compute quotas scale by plan'
  },
  'netlify': {
    freeTier: '$0/mo (300 credits/mo ~15 GB bandwidth or ~20 prod deploys, 1 member, commercial use allowed)',
    paidFrom: 'Pro from $20/mo (unlimited seats, 3,000+ credits/mo)',
    limits: 'Monthly credit pool covers bandwidth, builds, and compute'
  },
  'render': {
    freeTier: '$0/mo (5 GB bandwidth, 500 build mins; static sites free; web services sleep after 15m)',
    paidFrom: 'Pro Workspace $25/mo + compute (services from $7/mo, Postgres from $6/mo)',
    limits: 'Free Postgres expires after 30 days; free web services spin down on idle'
  },
  'stormkit': {
    freeTier: '$0/mo Self-hosted (unlimited on own infra)',
    paidFrom: 'Managed/Premium from $20/mo',
    limits: 'Managed tier meters deployments, seats, and bandwidth'
  },
  'surge': {
    freeTier: '$0/mo (unlimited static projects, custom domains, free SSL via CLI)',
    paidFrom: 'Surge Pro $30/mo (password protection, custom redirects, unlimited publishing)',
    limits: 'Free tier lacks password protection and custom redirect rules'
  },
  'vercel': {
    freeTier: '$0/mo Hobby (non-commercial only, 100 GB transfer, 1M function invocations, 4h Active CPU, 1 GB Blob)',
    paidFrom: 'Pro $20/seat/mo (commercial use, includes $20 credit, 1 TB transfer)',
    limits: 'Hobby plan is strictly non-commercial and single-seat'
  },
  'wasmer': {
    freeTier: '$0/mo Hobby (1 app, 100K visits/mo, 1 GB storage, 150 GB bandwidth, 100 MB DB, 6h CPU/mo)',
    paidFrom: 'Pro from $10/mo',
    limits: 'Hobby limited to 1 app and 6h CPU/mo'
  },
  'cruip': {
    freeTier: '$0/mo selection of free Tailwind CSS templates (e.g., Simple Light)',
    paidFrom: 'Individual templates $49–$129 one-time; All-Access Bundle ~$79–$89 one-time',
    limits: 'Free templates have limited variety; paid bundle includes 20+ templates & Figma files'
  },
  'themewagon': {
    freeTier: '$0/mo (1,600+ free Bootstrap/Tailwind/React templates; commercial use allowed)',
    paidFrom: 'Premium templates priced individually by Standard, Multisite, or Extended license',
    limits: 'Some free templates require footer attribution; cannot resell raw templates'
  },
  'pic2svg': {
    freeTier: '$0/mo (free previews & small free trace allowance, e.g., 12 free traces on sign-in)',
    paidFrom: 'Pro $79/yr',
    limits: 'Batch ZIP downloads and CAD/vector formats (PDF, EPS, AI, DXF) require Pro'
  },
  'site-shot': {
    freeTier: '$0/mo (100 API screenshot captures/mo, no credit card required)',
    paidFrom: 'X-Lite $5/mo (2,000 captures/mo); Lite $15/mo (10,000/mo); Optimal $50/mo',
    limits: 'Free tier capped at 100/mo from default/US locations without scheduled captures'
  },
  'tinypng': {
    freeTier: '$0/mo (500 API compressions per calendar month; free web drag-and-drop)',
    paidFrom: 'Pay-as-you-go $0.009/image (501–10K), $0.002/image (10K+); prepaid packs from $9 (1,000 credits)',
    limits: 'Web UI caps batch size/file size; API free tier resets at 500/mo'
  },
  'unsplash': {
    freeTier: '$0/mo (free stock photos; API Demo mode 50 req/hr, Production 5,000 req/hr)',
    paidFrom: 'Unsplash+ ~$7–$10+/mo (unlimited exclusive assets + legal warranty, no attribution required)',
    limits: 'API starts at 50 req/hr until approved for Production (5,000 req/hr)'
  },
  'umami': {
    freeTier: '$0/mo Cloud Hobby (100K events/mo, 1 website, 6-mo retention) or 100% Free Self-Hosted (MIT)',
    paidFrom: 'Cloud Pro $20/mo (1M events/mo, 20 websites, 10 seats, 2-yr retention, API access)',
    limits: 'Cloud Hobby excludes API access and caps at 1 site / 100K events/mo'
  },
  'creattie': {
    freeTier: '$0/mo (1,500+ free Lottie/static items)',
    paidFrom: 'Pro ~$19.99/mo (~600 animated icons & 50 illustrations/mo) or ~$4.99 single-item purchases',
    limits: 'Free tier restricts library access and customization downloads'
  },
  'iconking': {
    freeTier: '$0/mo (free Lottie/SVG library + editor/converters + 3 free AI animation tries)',
    paidFrom: 'AI Pro $16.67/mo billed annually ($200/yr, 800 AI credits/mo + Premium Library)',
    limits: 'AI generation costs 25–45 credits; free library downloads consume 0 credits'
  },
  'icons8-animated-icons': {
    freeTier: '$0/mo (free animated Lottie/GIF icons with mandatory visible attribution link)',
    paidFrom: 'AI & Graphics ~$19–$24/mo (removes attribution, ~100 icons/mo); Unlimited ~$159–$199/mo',
    limits: 'Free downloads require attribution link and limit format/resolution options'
  },
  'iconscout-lottie': {
    freeTier: '$0/mo (subset of free Lottie/SVG assets + Daily Freebies; attribution required)',
    paidFrom: 'Individual plans ~$9.99–$15/mo (unlimited downloads, no attribution)',
    limits: 'Free tier requires attribution; Student Developer Pack unlocks select pro perks'
  },
  'jitter': {
    freeTier: '$0/mo (unlimited drafts, 3 active workspace files, 720p @ 30fps exports, Lottie/GIF/video)',
    paidFrom: 'Pro $19/editor/mo ($15/mo billed annually; 1080p @ 60fps, watermark-free, WebM/ProRes)',
    limits: 'Free tier caps active files at 3 and export resolution at 720p 30fps'
  },
  'lordicon': {
    freeTier: '$0/mo (~9,700+ free animated icons, 1 collection, attribution required)',
    paidFrom: 'PRO $16/mo ($96/yr = $8/mo; 38,300+ icons, no attribution); PRO API from $149/mo',
    limits: 'Free tier requires visible attribution and limits to 1 collection'
  },
  'lottiefiles': {
    freeTier: '$0/mo Starter (free public community animations under Lottie Simple License)',
    paidFrom: 'Individual/Pro ~$19.99/user/mo billed annually; Team ~$24.99/user/mo',
    limits: 'Private files, CDN hosting, and commercial client workflows require paid Individual/Team plans'
  },
  'lottielab': {
    freeTier: '$0/mo Starter (unlimited files/folders, Figma import, core keyframe & SVG/Lottie tools)',
    paidFrom: 'Pro $18/editor/mo ($12/editor/mo billed annually; watermark-free, 4K, CDN hosting)',
    limits: 'Free exports may include watermarks; team libraries & CDN require Pro'
  },
  'motionelements': {
    freeTier: 'Free account to browse & download occasional free samples; no permanent free subscription',
    paidFrom: 'Pay-per-item ~$1–$30+ each; Pro Unlimited ~$16.50/mo ($198/yr + 1,000 AI coins/mo)',
    limits: 'Daily download/bandwidth caps apply to prevent scraping on Pro'
  },
  'crisp': {
    freeTier: '$0/mo (2 seats, website chat widget, shared inbox, mobile apps)',
    paidFrom: 'Mini $45/mo per workspace (4 seats, triggers, $5 AI credits); Essentials $95/mo (10 seats, CRM)',
    limits: 'Free tier excludes CRM, automations, and AI/Hugo credits'
  },
  'mapbox-gl-js': {
    freeTier: '$0/mo (50,000 web map loads/mo free)',
    paidFrom: 'Pay-as-you-go ~$5.00 per 1,000 map loads (50K–100K), scaling down to $3–$4/1,000 at higher volume',
    limits: 'Each Map initialization counts as 1 load (session capped at 12h); Geocoding/Directions metered separately'
  },
  'brevo': {
    freeTier: '$0/mo (300 emails/day, up to 100K contacts, Brevo branding)',
    paidFrom: 'Starter $9/mo (~$8.08/mo annually; 5,000 emails/mo, no daily cap)',
    limits: 'Free tier caps daily sends at 300/day and includes Brevo logo'
  },
  'buttondown': {
    freeTier: '$0/mo (up to 100 subscribers, Markdown editor, custom sending domain, API)',
    paidFrom: 'Paid tiers from $9/mo (>100 subscribers); modular feature add-ons from $9–$79/mo; 0% revenue cut',
    limits: 'Free tier caps at 100 subscribers; paid subscriptions/analytics/automations are add-ons'
  },
  'emailit': {
    freeTier: '$0/mo (3,000 credits/mo, 100 emails/day before first purchase, 3 sending domains)',
    paidFrom: 'PAYG $2 per 10K extra credits (lifts cap to 5,000/day); Pro $25/mo ($20/mo annually, 100K credits/mo)',
    limits: 'Campaign emails cost 2 credits/send; transactional sends cost 1 credit'
  },
  'smtp2go': {
    freeTier: '$0/mo (1,000 emails/mo, max 200/day, 5-day reporting, 2 users, 1 webhook)',
    paidFrom: 'Starter $15/mo ($150/yr; 10,000 emails/mo, overage ~$1.20/1,000, 30-day history)',
    limits: 'Free tier caps at 200 emails/day and 25/hr until sender domain is verified'
  },
  'paymentform': {
    freeTier: '$0/mo (unlimited forms/submissions/transactions, 0% platform fee, custom domain, ~2 GB storage)',
    paidFrom: 'Pro ~$5–$9/mo (0% platform fee, removes branding, advanced analytics & team access)',
    limits: 'Standard Stripe/PayPal gateway processing fees still apply'
  },
  'reflow': {
    freeTier: '$0/mo (up to 100 products, 100 registered users, Stripe/PayPal, 0% Reflow fee)',
    paidFrom: 'Pro $9.99/mo (1,000 products, 10,000 users, digital downloads, subscriptions, API/webhooks, 5 seats)',
    limits: 'Free tier caps at 100 products and 100 users; digital downloads & subscriptions require Pro'
  },
  'algolia': {
    freeTier: '$0/mo Build (10,000 search requests/mo, 50,000 records, 5,000 crawls/mo, max 10 indices)',
    paidFrom: 'Grow pay-as-you-go ($0 base with 10K searches & 100K records; ~$0.50/1K extra searches, ~$0.40/1K records)',
    limits: 'Build plan caps 1 GB index size and 10 KB per record; no overage billing on Build'
  },
  'google-recaptcha': {
    freeTier: '$0/mo Essentials (up to 10,000 assessments/mo per org without billing enabled)',
    paidFrom: 'Standard: $8 flat (10,001–100,000 assessments/mo), then $1.00 per 1,000 assessments',
    limits: 'Exceeding 10K assessments without billing returns 429 quota errors'
  },
  'hcaptcha': {
    freeTier: '$0/mo Basic (up to 10,000 requests/mo, standard visual challenge)',
    paidFrom: 'Pro $139/mo ($99/mo annually; 100K evaluations/mo, 99.9% passive mode, $0.99/1K extra)',
    limits: 'Free tier shows visual challenges and excludes passive/invisible mode & custom themes'
  },
  'sleekplan': {
    freeTier: '$0/mo Indie (1 admin, unlimited feedback items/subscribers, 1,000 announcement views/mo, 500 emails/mo)',
    paidFrom: 'Starter $13/mo billed annually (3 seats, Roadmap, CSAT/NPS, API/webhooks, SSO, 10K views/mo)',
    limits: 'Free tier excludes Roadmap, API/webhooks, SSO, and AI credits'
  },
  'tally': {
    freeTier: '$0/mo forever (unlimited forms & submissions, Stripe payments, conditional logic, 10 MB/file uploads)',
    paidFrom: 'Pro $29/mo ($24/mo or $290/yr; removes Tally branding, custom domains, partial submissions, custom CSS)',
    limits: 'Free tier includes "Made with Tally" badge and 10 MB per-file upload cap (~50K/mo fair-use policy)'
  },

  // === Scanned & Verified Pricing Update (2026-12-20) ===
  'deepseek': {
    freeTier: 'Free consumer web chat; API is pay-as-you-go (no free recurring API quota)',
    paidFrom: 'API: DeepSeek-Flash $0.15–$0.30/1M in & $0.60–$1.20/1M out; V4 Pro $0.66–$1.32/1M in & $1.98–$3.96/1M out (50% off-peak)',
    limits: 'Peak hours billed at 2x off-peak; automatic context caching reduces input hits substantially'
  },
  'mistral-ai': {
    freeTier: 'Limited free Le Chat access; API billed per token',
    paidFrom: 'Pro $14.99/mo; Team $24.99/user/mo; API e.g. Mistral Large $0.50/1M in & $1.50/1M out',
    limits: 'Fair usage limits apply to chat plans; batch API and taxes billed separately'
  },
  'fathom-analytics': {
    freeTier: 'No free tier (7-day free trial)',
    paidFrom: '$15/mo (up to 100K monthly pageviews); $25/mo (200K); $45/mo (500K); $60/mo (1M)',
    limits: 'Paid subscription required after 7-day trial; unlimited team members included'
  },
  'plausible': {
    freeTier: 'No free cloud tier (free trial available; free if self-hosted Community Edition)',
    paidFrom: 'Starter $9/mo (1 site, 10K pageviews); Growth $14/mo (3 sites); Business $19/mo (10 sites)',
    limits: 'Hosted plans scale steeply with monthly pageview volume'
  },
  'simple-analytics': {
    freeTier: '$0/mo Free for hobby sites (1 user, 5 websites, 1-month retention)',
    paidFrom: 'From $20/mo (100K monthly pageviews; +$20/mo per extra user; 2 months free annually)',
    limits: 'Free tier restricted to hobby/non-commercial sites with 1-month data retention'
  },
  'swetrix': {
    freeTier: 'Free trial available; free if self-hosted (open source)',
    paidFrom: 'Standard $19/mo (10 websites, 10 members); Pro $39/mo (+VAT if applicable)',
    limits: 'Cloud plans require paid subscription after trial'
  },
  'beampipe': {
    freeTier: '$0/mo (5 domains, 10K pageviews/mo)',
    paidFrom: '$10/mo (10 domains, 100K pageviews/mo, free trial)',
    limits: 'Free plan caps at 10K monthly pageviews across 5 domains'
  },
  'goatcounter': {
    freeTier: '$0/mo free for personal/non-commercial hosted use & 100% free self-hosted (open source)',
    paidFrom: 'Donation/sponsor-funded (heavy commercial users expected to self-host)',
    limits: 'Hosted service is intended for reasonable personal/small-site traffic'
  },
  'posthog': {
    freeTier: '$0/mo generous monthly allowance (1M analytics events, 5K session replays, feature flags)',
    paidFrom: 'Pay-as-you-go above monthly free quotas (credit card optional until overage)',
    limits: 'Separate usage meters for events, replays, flags, and AI credits'
  },
  'auth0': {
    freeTier: '$0/mo (free starter allowance; no credit card required)',
    paidFrom: 'Essentials $35/mo; Professional $240/mo',
    limits: 'System limitations on Free; SSO/SCIM and higher security controls on paid plans'
  },
  'firebase-auth': {
    freeTier: '$0/mo Spark (50,000 MAUs/mo for email, social & anonymous auth; 50 MAUs SAML/OIDC)',
    paidFrom: 'Blaze pay-as-you-go above 50K MAUs (~$0.0055/MAU for 50K–100K, scaling down); SAML/OIDC $0.015/MAU',
    limits: 'Phone/SMS auth requires Blaze and is billed per SMS (first 10/day free for testing)'
  },
  'supabase-auth': {
    freeTier: '$0/mo (included in Supabase Free project; pauses after 1 week of inactivity)',
    paidFrom: 'Pro from $25/mo (100K MAUs included, then $0.00325/MAU; extra projects from $10/mo)',
    limits: 'Free projects pause after 7 days of inactivity'
  },
  'kinde': {
    freeTier: '$0/mo forever (10,500 monthly active users, no credit card required)',
    paidFrom: '$25/mo (10.5K MAU included); Scale $75/mo; Enterprise $250/mo',
    limits: 'Advanced org/enterprise features and higher quotas require paid tiers'
  },
  'logto': {
    freeTier: '$0/mo Cloud Free (or free self-hosted open source)',
    paidFrom: 'Pro from $24/mo (50K tokens included; $0.08 per 100 extra tokens)',
    limits: 'MAU, app count, and token usage metered on Cloud Pro'
  },
  'stytch': {
    freeTier: '$0/mo Consumer (10,000 monthly active users always free)',
    paidFrom: 'Pay-as-you-go beyond 10K MAUs; add-ons like custom email branding $99/mo',
    limits: 'Branding removal and enterprise SSO/SCIM connections billed as add-ons'
  },
  'cal-com': {
    freeTier: '$0/mo Individuals forever',
    paidFrom: 'Teams $12/user/mo (billed yearly); Organizations $28/user/mo (billed yearly)',
    limits: 'Shared team scheduling, routing analytics, and custom APIs require Teams+'
  },
  'coolors': {
    freeTier: '$0/mo ad-supported palette generator & basic tools',
    paidFrom: 'Pro $3/mo (removes ads & unlocks extra palettes/features)',
    limits: 'Free web app displays ads and limits saved palettes/advanced exports'
  },
  'remarkbox': {
    freeTier: '$0/mo pay-what-you-can (1 moderator on a few domains)',
    paidFrom: 'Optional pay-what-you-can monthly/yearly contribution',
    limits: 'Free/minimal tier intended for single moderator across a few domains'
  },
  'formspark': {
    freeTier: '$0/mo (250 total submissions, 10 forms, 5 team members)',
    paidFrom: 'One-time Upgrade pack $25–$50 (50,000 submissions; promotional pricing varies)',
    limits: 'Free plan caps at 250 lifetime submissions'
  },
  'herotofu': {
    freeTier: '$0/mo Free plan (spam protection & email notifications)',
    paidFrom: 'Pro $8.33/mo billed annually ($99.90/yr, 14-day trial); Business $20.83/mo billed annually',
    limits: 'Integrations and API access require Pro or higher'
  },
  'kwesforms': {
    freeTier: 'Free trial available',
    paidFrom: 'Bronze $19/mo (5 forms); Silver $39/mo (20 forms); Gold $99/mo (100 forms); Platinum $249/mo',
    limits: 'Paid subscription required after trial; forms and submissions capped by tier'
  },
  'pageclip': {
    freeTier: '$0/mo (1 site, 1 form, 1,000 submissions)',
    paidFrom: 'Basic $9/mo (1 site, 20K submissions); Pro $19/mo (unlimited sites, 100K); Agency $49/mo',
    limits: 'Free tier restricted to 1 site and 1 form'
  },
  'staticforms': {
    freeTier: '$0/mo forever (250 submissions every 30 days)',
    paidFrom: 'Starter $6/mo (3,000 submissions, file uploads, integrations); Pro $9/mo (25,000 submissions)',
    limits: 'Free tier caps at 250 submissions/30 days and excludes file uploads'
  },
  'form-taxi': {
    freeTier: '$0/mo (3 registered forms)',
    paidFrom: 'Standard $15/mo annual ($18.50/mo monthly); Premium $57/mo annual ($69/mo monthly)',
    limits: 'Free tier limited to 3 forms; webhooks/API/autoresponders require paid plans'
  },
  'formcake': {
    freeTier: 'No permanent free tier shown',
    paidFrom: 'Personal $25/yr (5 forms, 100 submissions/mo); Developer $59/yr (unlimited forms, 1,000/mo)',
    limits: 'Annual billing saves vs monthly; submission volume scales by plan'
  },
  'formcarry': {
    freeTier: '$0/mo Baby (1 form, 50 submissions/mo, 1 team member)',
    paidFrom: 'Starter $5/mo billed annually (unlimited forms, 500/mo); Basic $15/mo annually (2,000/mo)',
    limits: 'Free plan limited to 1 form and 50 submissions/mo'
  },
  'getform': {
    freeTier: '$0/mo Free (250 submissions/mo)',
    paidFrom: 'Pro $16/mo annual ($190/yr, or $19/mo monthly; 5,000/mo); Business $50/mo annual ($594/yr; 50,000/mo)',
    limits: 'Free plan caps at 250 submissions/mo (rebranded to Forminit)'
  },
  'contentful': {
    freeTier: '$0/mo forever (1 space, 10 users, 2 roles, 2 locales, 100K API calls/mo, 50 GB bandwidth, 10K records)',
    paidFrom: 'Lite from ~$300/mo (20 users, 3 roles, 3 locales, 1M API calls/mo, 100 GB bandwidth)',
    limits: 'Large pricing jump between Free sandbox and entry paid Lite tier'
  },
  'datocms': {
    freeTier: 'Free Developer/sandbox tier available',
    paidFrom: 'Professional €149/mo billed yearly (€199/mo monthly; 10 collaborators); extra projects €39/mo',
    limits: 'Soft limits and commercial quotas scale steeply beyond starter usage'
  },
  'hygraph': {
    freeTier: '$0/mo Hobby forever (hard limit)',
    paidFrom: 'Growth from $199/mo (with overages); Enterprise custom',
    limits: 'Hobby enforces hard usage limits; big jump to Growth tier'
  },
  'prismic': {
    freeTier: '$0/mo per repository (1 user)',
    paidFrom: 'Starter $10/mo per repo (billed annually); Small $25/mo per repo (annually); overages $0.30/GB',
    limits: 'Free tier restricted to 1 user per repository'
  },
  'sanity': {
    freeTier: '$0/mo forever (up to 20 user seats, 2 permission roles)',
    paidFrom: 'Growth $15/seat/mo (up to 50 seats, 5 roles); add-ons e.g. extra datasets or quota packs',
    limits: 'Higher API/bandwidth quotas, extra datasets, and enterprise support cost extra'
  },
  'storyblok': {
    freeTier: 'Free trial / starter options vary',
    paidFrom: 'Growth $90.75/mo billed annually ($99/mo monthly); Growth Plus $319.91/mo annual ($349/mo monthly)',
    limits: 'Optional add-ons increase monthly cost beyond base plan'
  },
  'tinacms': {
    freeTier: '$0/mo forever (visual editing, 100 GB bandwidth/mo, community support)',
    paidFrom: 'Team $24/project/mo ($290/yr; 3 users included, up to 10; extra seats $90/yr)',
    limits: 'Editorial workflow, AI features, and multi-user roles require Team plan'
  },
  'buttercms': {
    freeTier: '$0/mo (50K API calls/mo, 100 GB bandwidth, 2 roles, 2 templates)',
    paidFrom: 'Basic $71/mo (100K API calls, 250 GB); Advanced $224/mo (500K calls); higher tiers $359+/mo',
    limits: 'API call and bandwidth limits scale by plan (10% off yearly)'
  },
  'cosmic': {
    freeTier: '$0/mo forever (hard stop at free limits)',
    paidFrom: 'Builder $99/mo ($1,069/yr; 5,000 objects); Team $299/mo ($3,229/yr)',
    limits: 'API requests, media storage, and AI tokens are metered on paid plans'
  },
  'siteleaf': {
    freeTier: 'Free Developer tier for public repos (14-day trial on paid plans)',
    paidFrom: 'Starter/Personal from ~$9/mo; Team ~$39/mo (1 GB storage); Business ~$99/mo (10 GB storage)',
    limits: 'Private repos, user roles, and third-party Jekyll plugins require paid plans'
  },
  'appwrite': {
    freeTier: '$0 fixed serverless fee (plan quota included)',
    paidFrom: 'Dedicated compute from $10/mo (1 vCPU, 1 GB RAM); Standard $20/mo; Standard Plus $49/mo',
    limits: 'Reads, writes, and dedicated compute scale by tier'
  },
  'convex': {
    freeTier: '$0/mo Free & Starter (1–6 devs, 1M function calls/mo)',
    paidFrom: 'Professional $25/dev/mo ($2.20 per extra 1M function calls); Enterprise $2,500/mo min',
    limits: 'Developer seats and function calls metered above included quota'
  },
  'supabase': {
    freeTier: '$0/mo (projects pause after 1 week of inactivity)',
    paidFrom: 'Pro from $25/mo (first project included, extra from $10/mo; 8 GB disk, 250 GB egress)',
    limits: 'Free projects pause on inactivity; extra MAUs $0.00325 & disk $0.125/GB on Pro'
  },
  'turso': {
    freeTier: '$0/mo (100 databases, 5 GB storage, 500M row reads, 10M writes, 3 GB egress)',
    paidFrom: 'Developer $4.99/mo billed yearly (unlimited DBs, 9 GB storage, 2.5B reads, 25M writes)',
    limits: 'Overages billed per extra GB ($0.75) and per billion reads ($1) / million writes ($1)'
  },
  'neon': {
    freeTier: '$0/mo forever (no time limits, no credit card required)',
    paidFrom: 'Launch usage-based (est. ~$16/mo for side project; $0.106/CU-hr, $0.35/GB-mo, 500 GB egress)',
    limits: 'Compute hours and storage scale dynamically with usage'
  },
  'upstash': {
    freeTier: '$0/mo (250 MB data size, 500K commands/mo)',
    paidFrom: 'Pay-as-you-go $0.20 per 100K commands; Fixed tiers from $10/mo',
    limits: 'Free tier caps at 250 MB and 500K monthly Redis commands'
  },
  'antigravity-cli': {
    freeTier: '$0/mo for individuals (no subscription required)',
    paidFrom: 'Google AI Pro $19.99/mo; Google AI Ultra from $99.99/mo; Team from $20/seat/mo (annual)',
    limits: 'Higher usage allowances and multi-workspace features require paid AI plans'
  },
  'antigravity-ide': {
    freeTier: '$0/mo for individuals (no subscription required)',
    paidFrom: 'Google AI Pro $19.99/mo; Google AI Ultra from $99.99/mo; Team from $20/seat/mo (annual)',
    limits: 'Higher usage allowances and multi-workspace features require paid AI plans'
  },
  'cloudns': {
    freeTier: '$0/mo Free DNS (basic zones & records)',
    paidFrom: 'Premium DNS from $2.95/mo (DNS failover, DNSSEC, 4 Anycast servers); DDoS Protected from $5.95/mo',
    limits: 'Advanced failover, Anycast servers, and DDoS protection require paid tiers'
  },
  'luadns': {
    freeTier: '$0/mo Free plan',
    paidFrom: '$29/yr (entry); $39/yr (mid); $50/yr (Bulk)',
    limits: 'Health checks and zone limits scale by annual tier'
  },
  'gitlab-pages': {
    freeTier: '$0/user/mo Free (individuals & open source, no credit card)',
    paidFrom: 'Premium $29/user/mo billed annually (includes $8/user/mo GitLab AI credits)',
    limits: 'Enterprise compliance, advanced CI/CD minutes, and AI credits require paid plans'
  },
  'kinsta': {
    freeTier: '$0/mo Static Site Hosting available (WordPress hosting starts at $35/mo)',
    paidFrom: 'Managed WordPress from $35/mo (Single 20 GB; annual saves 2 months)',
    limits: 'Static hosting is free within platform limits; dynamic WP/app hosting is paid'
  },
  'digitalocean-app-platform': {
    freeTier: 'Free static site tier (up to 3 static sites)',
    paidFrom: 'Pay-as-you-go dynamic apps, inference from $0.05/1M tokens, runtimes from $0.0535/hr',
    limits: 'Dynamic containers, databases, and extra bandwidth billed by resource usage'
  },
  'harvis-dev': {
    freeTier: '$0/mo forever for small sites (1 GB storage/mo)',
    paidFrom: '$5/mo (20 GB); $15/mo (100 GB); $40/mo (300 GB); $100/mo (800 GB)',
    limits: 'Automatic tier scaling across 4 usage meters'
  },
  'neocities': {
    freeTier: '$0/mo (1 GB storage, 200 GB bandwidth/mo, ad-free subdomain + SSL, 90-day stats)',
    paidFrom: 'Supporter $5/mo (50 GB storage, 3 TB bandwidth/mo, custom domains, multiple sites, WebDAV/SFTP)',
    limits: 'Free tier restricts file types and excludes custom domains'
  },
  'shipstatic': {
    freeTier: '$0/mo forever (1 ShipStatic domain, no credit card)',
    paidFrom: 'Pro $4.99/mo ($49.90/yr, custom domains); Team $19.99/mo ($199.90/yr)',
    limits: 'Custom domains require Pro; team collaboration requires Team'
  },
  'start-bootstrap': {
    freeTier: '$0/mo for free open-source Bootstrap templates (MIT)',
    paidFrom: 'Pro themes ~$29–$69 each; Bundles ~$39–$99; Commercial Dev $99 / Startup $249 / Enterprise $1,049',
    limits: 'Pro source files, UI kits, and multi-member licenses require one-time purchase'
  },
  'cloudinary': {
    freeTier: '$0/mo forever (3 users, 1 account, no credit card)',
    paidFrom: 'Plus $89/mo billed yearly ($99/mo monthly; 225 monthly credits, 3 users/2 accounts)',
    limits: 'Monthly transformation/bandwidth credits cap usage on Free'
  },
  'imagekit': {
    freeTier: '$0/mo forever for low-traffic sites',
    paidFrom: 'Lite $9/mo + PAYG (40 GB bandwidth then $0.50/GB; 10 GB storage then $0.10/GB)',
    limits: 'Bandwidth, storage, and video processing units metered above free/Lite allowances'
  },
  'microlink': {
    freeTier: '$0/mo (25 API requests/day, no card required)',
    paidFrom: 'Pro from $49/mo (46,000 requests/mo ≈ $1.07/1K)',
    limits: 'Free plan strictly capped at 25 requests/day'
  },
  'chatwoot': {
    freeTier: '$0/agent/mo Hacker (up to 2 agents, 500 conversations/mo, 30-day retention; or free self-hosted)',
    paidFrom: 'Startups $19/agent/mo (1-yr retention); Business $39/agent/mo; Enterprise $99/agent/mo',
    limits: 'Cloud Hacker caps at 2 agents and 500 conversations/mo'
  },
  'jivochat': {
    freeTier: '$0/mo Free (up to 5 agents, basic widget & messaging)',
    paidFrom: 'Basic ~$28/agent/mo (annual); Professional ~$42/agent/mo; Enterprise ~$56/agent/mo',
    limits: 'AI assistant and advanced integrations require paid plans or add-ons'
  },
  'tawk-to': {
    freeTier: '$0/mo forever (live chat widget with "Powered by tawk.to" branding)',
    paidFrom: 'Remove branding $29/mo; hired live chat agents from $1/hr',
    limits: 'Free tier keeps visible tawk.to branding on the widget'
  },
  'glitchtip': {
    freeTier: '$0/mo Free (or free self-hosted open source)',
    paidFrom: 'Small $15/mo; Medium $50/mo; Large $250/mo',
    limits: 'Higher event quotas, priority support, and BAA require paid plans'
  },
  'sentry': {
    freeTier: '$0/mo Developer tier (limited error/event quota)',
    paidFrom: 'Team $29/mo (unlimited users, $5/mo AI Seer credit); Business $89/mo',
    limits: 'Monthly event volume and retention scale by plan'
  },
  'instatus': {
    freeTier: '$0/mo (1 status page, 15 monitors, 2 people on call)',
    paidFrom: 'Pro $20/mo (custom domain, 50 monitors, 20 on-call); Business $300/mo (SSO, 3 pages)',
    limits: 'Custom domains and higher check frequency require Pro'
  },
  'linkok': {
    freeTier: 'Limited free check/trial',
    paidFrom: '$5–$10/mo (up to 100 pages); $10–$20/mo (up to 500 pages)',
    limits: 'Pricing scales by max crawled pages and report frequency'
  },
  'pulsetic': {
    freeTier: '$0/mo (10 monitors/heartbeats/domains)',
    paidFrom: 'Solo $9/mo ($90/yr); Team $19/mo ($190/yr); Organization $49/mo ($490/yr)',
    limits: 'Extra monitors $0.20 each; RUM pageviews $5 per 100K'
  },
  'ahasend': {
    freeTier: '€0/mo (1,000 emails/mo, 1–7 day retention, no card)',
    paidFrom: 'Pro €9/mo (25,000 emails/mo); Max €72/mo (100,000 emails/mo)',
    limits: 'EU-hosted; retention windows and sending quotas scale by tier'
  },
  'resend': {
    freeTier: '$0/mo Free tier (includes 3 inboxes)',
    paidFrom: 'Pro/Scale plans available; add-ons: extra domains $20/mo, dedicated IP $30/mo, SSO $150/mo',
    limits: 'Extra inboxes ($1/mo), domains, and dedicated IPs billed as add-ons'
  },
  'fluentcart': {
    freeTier: 'No free Pro license shown (WordPress plugin)',
    paidFrom: '1 Site $159/yr (reg. $199); 5 Sites $399/yr (reg. $499); 15 Sites $559/yr (reg. $699)',
    limits: 'Annual licensing scaled by active site count'
  },
  'gumroad': {
    freeTier: '$0/mo subscription (pay per sale only)',
    paidFrom: 'Direct sales 10% + $0.50 (drops to 5% + $0.50 above $20K/mo); Discover marketplace 30% flat',
    limits: 'Stripe/PayPal processing (~2.9% + $0.30) applies on top of direct sales'
  },
  'ko-fi': {
    freeTier: '$0/mo (0% fee on one-time tips; 5% fee on shop, memberships & commissions)',
    paidFrom: 'Ko-fi Gold $12/mo (0% platform fee across all payment types)',
    limits: 'Standard Stripe/PayPal processing (~3% + $0.30) applies on top'
  },
  'paddle': {
    freeTier: '$0/mo subscription (Merchant of Record pay-as-you-go)',
    paidFrom: '5% + $0.50 per transaction (all-inclusive global tax/VAT & fraud protection)',
    limits: 'Custom enterprise rates for high-volume or low-ticket (<$10) items'
  },
  'payhip': {
    freeTier: '$0/mo Free Forever + 5% transaction fee',
    paidFrom: 'Plus $29/mo (+2% fee); Pro $99/mo (0% platform fee)',
    limits: 'Stripe/PayPal gateway processing (~2.9% + $0.30) applies on all plans'
  },
  'polar': {
    freeTier: '$0/mo Starter + 5% + $0.50 per transaction',
    paidFrom: 'Pro $20/mo (3.8% + $0.40); Growth $100/mo (3.6% + $0.35); Scale $400/mo (3.4% + $0.30)',
    limits: '+1.5% on international cards; $15 dispute fee & standard Stripe payout fees apply'
  },
  'snipcart': {
    freeTier: 'Free test mode only',
    paidFrom: '2% of monthly sales (min $20/mo when sales are under $1,000/mo)',
    limits: 'Minimum $20/mo fee applies below $1,000 in monthly sales'
  },
  'square': {
    freeTier: '$0/mo per location (pay per transaction only)',
    paidFrom: 'Plus $49/mo per location (30-day trial); Premium $149/mo per location',
    limits: 'Standard card processing fees apply (e.g., 2.6%+ in-person)'
  },
  'stripe-payment-links': {
    freeTier: '$0/mo subscription (pay per transaction only)',
    paidFrom: '2.9% + $0.30 per successful domestic card transaction',
    limits: 'Extra fees for international cards, currency conversion, and disputes'
  },
  'surecart': {
    freeTier: '$0/mo (+2.9% platform transaction fee)',
    paidFrom: 'Pro $199/yr (0% platform transaction fee); Lifetime one-time option available',
    limits: 'Free plan charges a 2.9% transaction fee on top of payment processor fees'
  },
  'cartql': {
    freeTier: '$0/mo forever (GraphQL & MCP APIs)',
    paidFrom: 'Pro $29/mo (webhooks, analytics, priority support)',
    limits: 'Webhooks and analytics require Pro'
  },
  'saleor': {
    freeTier: 'Free sandbox / free open-source self-hosting',
    paidFrom: 'Cloud Select $1,599/mo ($15,990/yr, up to $200K GMV/mo); Volume $3,999/mo ($39,990/yr)',
    limits: '0.8% overage fee on orders exceeding monthly GMV cap'
  },
  'concord': {
    freeTier: '$0/mo (up to 5K sessions/mo, 1 domain, 1 user, 1,000 actions/mo)',
    paidFrom: 'Essentials $7/mo annual ($9/mo monthly, 5K sessions); Pro $29/mo annual ($35/mo monthly, 20K sessions)',
    limits: 'Free plan excludes automated monthly cookie scans'
  },
  'cookiefirst': {
    freeTier: '€0/mo Free (2-week trial on paid plans)',
    paidFrom: 'Basic €9/mo (€99/yr, ~250K–300K pageviews soft limit); Plus €19/mo (€209/yr)',
    limits: 'Pricing is per domain with pageview soft limits'
  },
  'iubenda': {
    freeTier: 'Free starter/limited policy options',
    paidFrom: 'Essentials €4.99–$5.99/site/mo (billed yearly); higher tiers up to €19.99–$24.99/site/mo',
    limits: 'Overages charged at €0.05 per 1,000 pageviews past plan quota'
  },
  'meilisearch': {
    freeTier: 'Free open-source self-hosted; 14-day Cloud trial',
    paidFrom: 'Cloud from $14.88–$20/mo (XS instance, varies by region)',
    limits: 'Managed Cloud scales by RAM, vCPU, and region'
  },
  'typesense': {
    freeTier: 'Free open-source self-hosted',
    paidFrom: 'Managed Cloud clusters from ~$21.60/mo (scales by RAM, vCPU, bandwidth & nodes)',
    limits: 'Production HA clusters cost substantially more (~$120+/mo)'
  },
  'cloudflare-turnstile': {
    freeTier: '$0/mo forever (unlimited challenges/verifications, 20 widgets, 10 hostnames/widget, 7-day analytics)',
    paidFrom: 'Enterprise custom pricing (removes branding, adds Ephemeral IDs & any-hostname widgets)',
    limits: 'Free tier retains Cloudflare branding and 7-day analytics history'
  },
  'blocs': {
    freeTier: 'No free tier',
    paidFrom: 'One-time: Standard $112.99 (1 Mac); Plus $179.99 (2 Macs); Pro $249.99 (3 Macs)',
    limits: 'Mac desktop app; license count scales by edition'
  },
  'carrd': {
    freeTier: '$0/mo (up to 3 basic sites on .carrd.co)',
    paidFrom: 'Pro from $19/yr (custom domains, forms, embeds, more sites)',
    limits: 'Custom domains, forms, and Google Analytics require Pro'
  },
  'dorik': {
    freeTier: 'Free preview / trial options',
    paidFrom: 'Essential $20.75/mo billed annually ($249/yr, 1 custom domain, 25 pages); Plus $41.50/mo ($498/yr)',
    limits: 'Lifetime deal options appear periodically; pages/domains capped by tier'
  },
  'mobirise': {
    freeTier: '$0/mo core desktop builder',
    paidFrom: 'All-in-One KIT $149/yr (220+ premium themes & extensions)',
    limits: 'Free version shows Mobirise branding unless removed with paid extensions'
  },
  'nicepage': {
    freeTier: '$0/mo Starter',
    paidFrom: 'Personal $6.75/mo; Business $12.75/mo; Pro $18.75/mo; Ultimate $31.75/mo (all billed annually)',
    limits: 'Export formats, themes, and client features require paid tiers'
  },
  'pinegrow': {
    freeTier: 'Free trial available',
    paidFrom: 'Perpetual one-time license (1 yr updates) or monthly/annual subscription (includes Interactions/AI)',
    limits: 'Exact pricing varies by edition (PRO, WP Builder) and seasonal promotions'
  },
  'rapidweaver': {
    freeTier: 'Free trial available',
    paidFrom: 'Elements Base / Classic from $99 (includes 1 year of updates)',
    limits: 'macOS desktop app; annual update renewal optional'
  },
  'sitely': {
    freeTier: 'Free limited preview',
    paidFrom: 'One-time: Personal $79.99; Pro $119.99 (v8 updates, commercial/e-commerce/bookings)',
    limits: 'macOS desktop app (formerly Sparkle); major version upgrades priced separately'
  },
  'siter-io': {
    freeTier: '7-day free trial',
    paidFrom: 'Solo $7/mo billed yearly ($8/mo monthly; 1 website, 2 seats; extra sites $4/mo)',
    limits: 'Seats and additional websites billed separately'
  },
  'teleporthq': {
    freeTier: '$0/mo Free (7-day Pro trial, no card required)',
    paidFrom: 'Pro $14/mo; Premium $28/mo (billed yearly, 33% savings)',
    limits: 'E-commerce and web app slots require Premium'
  },
  'tilda': {
    freeTier: '$0/mo Free (1 website)',
    paidFrom: 'Personal $10/mo annual ($15/mo monthly); Business $20/mo annual ($25/mo monthly; 5 sites + code export)',
    limits: 'Static HTML code export requires the Business plan'
  },
  'webflow': {
    freeTier: '$0/mo Starter workspace (webflow.io staging)',
    paidFrom: 'Basic $15/mo billed yearly (300 static pages, 10 GB); CMS $25/mo billed yearly',
    limits: 'Custom domains, CMS items, and bandwidth scale steeply by plan'
  },
  'plasmic': {
    freeTier: '$0/mo forever (3 collaborators)',
    paidFrom: 'Starter $39/mo billed yearly; Pro $103/mo yearly (4–10 collabs); Scale $399/mo yearly',
    limits: 'Collaborator counts and production features scale by tier'
  },
  'formbricks': {
    freeTier: '$0/mo forever (1 workspace, 100–250 responses/mo, unlimited seats; or free self-hosted)',
    paidFrom: 'Pro $59/mo billed annually ($79/mo monthly; 1,000 responses/mo, ~$49/1K extra)',
    limits: 'Branding removal, email follow-ups, and extra workspaces require Pro'
  }
};

module.exports = { TOOL_PRICING };

