/**
 * StaticStack Blog Articles Registry
 * Stores metadata, categorization, and related tool links for all blog posts.
 */

const BLOG_CATEGORIES = [
  { slug: 'guides', label: 'Static Guides' },
  { slug: 'comparisons', label: 'Comparisons & Lists' },
  { slug: 'cms-alternatives', label: 'CMS Alternatives' },
  { slug: 'integrations', label: 'Integrations & Tools' },
  { slug: 'updates', label: 'Updates & Community' }
];

const BLOG_POSTS = [
  {
    slug: '55-new-tools-3-new-categories-on-staticstack',
    title: 'From 210 to Over 300 Static HTML Tools (and 7 New Categories)',
    description: 'StaticStack just passed 300 curated static HTML tools—adding 96 new tools and 7 brand-new categories including CDNs, Icons, Favicons, Colors, Free DNS, Privacy, and Stock Illustrations.',
    excerpt: 'Our biggest expansion yet: 96 new tools and 7 new categories, bringing StaticStack from 210 to 306 curated static HTML tools across 36 active categories.',
    category: 'Updates & Community',
    categorySlug: 'tutorials',
    blogCategory: 'Updates & Community',
    blogCategorySlug: 'updates',
    date: '2026-12-20',
    dateFormatted: 'December 20, 2026',
    readTime: '4 min read',
    author: 'StaticStack',
    authorRole: 'Static Web Architecture',
    coverAlt: 'StaticStack milestone update: over 300 static HTML tools across 36 categories.',
    tags: [
      'StaticStack',
      'update',
      '300-tools',
      'static-html-tools',
      'cdns',
      'svg-icons',
      'favicons',
      'contact-forms',
      'headless-cms',
      'analytics',
      'free-dns',
      'privacy'
    ],
    featuredToolSlugs: [
      'jsdelivr',
      'tabler-icons',
      'formsubmit',
      'tinacms',
      'umami',
      'better-stack'
    ],
    toc: [
      { id: '7-brand-new-categories', title: '7 Brand-New Categories' },
      { id: 'big-additions-across-existing-categories', title: 'Big Additions Across Existing Categories' },
      { id: 'better-organization-and-301-redirects', title: 'Better Organization (and 301 Redirects)' },
      { id: 'help-shape-what-comes-next', title: 'Help Shape What Comes Next' }
    ]
  },
  {
    slug: 'from-simple-idea-to-200-static-html-tools',
    title: 'From a Simple Idea to Over 200 Static HTML Tools',
    description: 'StaticStack started as a simple concept and has grown to over 200 static HTML tools helping builders create better websites with less CMS dependency.',
    excerpt: 'StaticStack started as a simple concept and has grown to over 200 static HTML tools helping builders create better websites with less CMS dependency.',
    category: 'Updates & Community',
    categorySlug: 'tutorials',
    blogCategory: 'Updates & Community',
    blogCategorySlug: 'updates',
    date: '2026-11-20',
    dateFormatted: 'November 20, 2026',
    readTime: '4 min read',
    author: 'StaticStack',
    authorRole: 'Static Web Architecture',
    coverAlt: 'StaticStack collection of static HTML website development tools and resources.',
    tags: [
      'StaticStack',
      'static-html-tools',
      'static-website-development',
      'html-website-builders',
      'static-website-resources',
      'cms-alternatives',
      'html-tools',
      'website-development-tools',
      'lightweight-websites',
      'static-site-development'
    ],
    featuredToolSlugs: [
      'web3forms',
      'giscus',
      'plausible',
      'pagefind',
      'decap-cms',
      'stripe-payment-links'
    ],
    toc: [
      { id: 'it-started-with-an-idea', title: 'It Started With an Idea' },
      { id: 'over-200-static-html-tools-and-counting', title: 'Over 200 Static HTML Tools and Counting' },
      { id: 'less-cms-more-control', title: 'Less CMS, More Control' },
      { id: 'its-about-the-community-too', title: "It's About the Community, Too" },
      { id: 'this-is-just-the-beginning', title: 'This Is Just the Beginning' }
    ]
  },
  {
    slug: 'a-blueprint-for-beginners-on-static-html-websites',
    series: { name: 'Static HTML Starter Series', part: 1, total: 7 },
    title: 'A Blueprint for Beginners on Static HTML Websites',
    description: 'A step-by-step beginner blueprint for building, hosting, and managing static HTML websites for free—plus how to save your favorite tools to My Static Stack with GitHub.',
    excerpt: 'New to static HTML? Follow this 4-piece beginner blueprint to pick templates, free edge hosting, and contact forms—and save your stack with your GitHub account.',
    category: 'Tutorials & Guides',
    categorySlug: 'tutorials',
    blogCategory: 'Static Guides',
    blogCategorySlug: 'guides',
    date: '2026-11-12',
    dateFormatted: 'November 12, 2026',
    readTime: '6 min read',
    author: 'StaticStack',
    authorRole: 'Static Web Architecture',
    tags: [
      'beginners',
      'static-html',
      'blueprint',
      'free-hosting',
      'contact-forms',
      'github',
      'my-static-stack'
    ],
    featuredToolSlugs: [
      'cloudflare-pages',
      'github-pages',
      'web3forms',
      'formspree',
      'lottiefiles',
      'pagefind'
    ],
    toc: [
      { id: '1-why-start-with-static-html', title: '1. Why Start with Static HTML?' },
      { id: '2-the-4-piece-beginner-blueprint', title: '2. The 4-Piece Beginner Blueprint' },
      { id: '3-save-your-blueprint-with-my-static-stack-github-login', title: '3. Save Your Blueprint with My Static Stack' },
      { id: '4-your-10-minute-launch-checklist', title: '4. Your 10-Minute Launch Checklist' }
    ]
  },
  {
    slug: 'why-people-are-leaving-wordpress-for-static-html',
    title: 'Why People Are Leaving WordPress for Static HTML Websites',
    description: 'Explore why developers, agencies, and businesses are ditching bloated WordPress sites for fast, unhackable, zero-maintenance static HTML websites.',
    excerpt: 'WordPress powered the early web, but plugin bloat, constant security vulnerabilities, and slow database queries are driving creators to modern static HTML. Here is why the static migration is accelerating in 2026.',
    category: 'Tutorials & Guides',
    categorySlug: 'tutorials',
    blogCategory: 'CMS Alternatives',
    blogCategorySlug: 'cms-alternatives',
    date: '2026-03-19',
    dateFormatted: 'March 19, 2026',
    readTime: '10 min read',
    author: 'StaticStack',
    authorRole: 'Static Web Architecture',
    tags: [
      'wordpress',
      'static-html',
      'web-performance',
      'security',
      'jamstack',
      'hosting',
      'migration',
      'core-web-vitals'
    ],
    featuredToolSlugs: [
      'cloudflare-pages',
      'decap-cms',
      'astro',
      'formspree',
      'pagefind',
      'giscus'
    ],
    toc: [
      { id: 'the-wordpress-tax', title: 'The "WordPress Tax": How We Got Here' },
      { id: 'security-vulnerabilities', title: '1. Eliminating the Attack Surface' },
      { id: 'blistering-speed', title: '2. Speed & 100/100 Core Web Vitals' },
      { id: 'maintenance-fatigue', title: '3. Ending Maintenance & Update Anxiety' },
      { id: 'hosting-economics', title: '4. Drastic Reduction in Hosting Costs' },
      { id: 'git-developer-experience', title: '5. Modern Git Workflows & Versioning' },
      { id: 'missing-pieces-solved', title: '6. The Dynamic Excuses Are Gone' },
      { id: 'who-should-switch', title: 'Who Should (and Shouldn\'t) Switch?' },
      { id: 'how-to-migrate', title: 'How to Migrate from WordPress to Static' }
    ]
  },
  {
    slug: '25-best-free-tools-for-building-static-html-websites',
    title: '25 Best Free Tools for Building Static HTML Websites',
    description: 'The ultimate curated guide to the 25 best free tools, services, and libraries for building fast, secure static HTML websites in 2026.',
    excerpt: 'From static site generators and zero-cost edge hosting to serverless forms, client-side search, and drop-in comments—explore the 25 best free tools for static web development.',
    category: 'Development Tools',
    categorySlug: 'development-tools',
    blogCategory: 'Comparisons & Lists',
    blogCategorySlug: 'comparisons',
    date: '2026-03-18',
    dateFormatted: 'March 18, 2026',
    readTime: '11 min read',
    author: 'StaticStack',
    authorRole: 'Static Web Architecture',
    tags: [
      'static-site',
      'html',
      'free-tools',
      'jamstack',
      'web-development',
      'hosting',
      'astro',
      'pagefind'
    ],
    featuredToolSlugs: [
      'astro',
      'cloudflare-pages',
      'web3forms',
      'giscus',
      'pagefind',
      'pico-css',
      'lucide-icons',
      'squoosh'
    ],
    toc: [
      { id: 'ssgs', title: '1. Static Site Generators (SSGs)' },
      { id: 'hosting', title: '2. Free Global Edge Hosting & CDNs' },
      { id: 'forms', title: '3. Serverless Contact Forms' },
      { id: 'search', title: '4. Client-Side Search Engines' },
      { id: 'comments', title: '5. Serverless Comments & Community' },
      { id: 'css', title: '6. Minimalist CSS Frameworks & Icons' },
      { id: 'media', title: '7. Media & Image Optimization' },
      { id: 'analytics', title: '8. Privacy-Friendly Analytics' },
      { id: 'seo', title: '9. Static SEO & Auditing' }
    ]
  },
  {
    slug: 'how-to-build-a-website-without-wordpress',
    series: { name: 'Static HTML Starter Series', part: 2, total: 7 },
    title: 'How to Build a Website Without WordPress',
    description: 'Learn how to build, host, and manage high-performance websites without WordPress, PHP, or fragile plugins. Complete architecture blueprint for static HTML.',
    excerpt: 'Tired of WordPress plugin updates, database crashes, and slow load times? Here is the step-by-step blueprint to build, host, and manage a fast, secure website without WordPress.',
    category: 'Tutorials',
    categorySlug: 'tutorials',
    blogCategory: 'CMS Alternatives',
    blogCategorySlug: 'cms-alternatives',
    date: '2026-03-17',
    dateFormatted: 'March 17, 2026',
    readTime: '9 min read',
    author: 'StaticStack',
    authorRole: 'Static Web Architecture',
    tags: [
      'wordpress-alternative',
      'static-html',
      'jamstack',
      'headless-cms',
      'astro',
      'decap-cms',
      'tutorials'
    ],
    featuredToolSlugs: [
      'astro',
      'decap-cms',
      'pages-cms',
      'cloudflare-pages',
      'web3forms',
      'giscus'
    ],
    toc: [
      { id: 'why-leave-wp', title: 'Why Leave WordPress Behind' },
      { id: 'the-static-stack', title: 'The Modern Non-WordPress Stack' },
      { id: 'step-1-templating', title: 'Step 1: Choose Your HTML Foundation' },
      { id: 'step-2-cms', title: 'Step 2: Add a Git-Based Headless CMS' },
      { id: 'step-3-hosting', title: 'Step 3: Deploy to Free Edge Hosting' },
      { id: 'step-4-forms', title: 'Step 4: Contact Forms Without Plugins' },
      { id: 'migration-checklist', title: 'WP to Static Migration Checklist' }
    ]
  },
  {
    slug: 'best-free-hosting-services-for-static-html-websites',
    series: { name: 'Static HTML Starter Series', part: 4, total: 7 },
    title: 'Best Free Hosting Services for Static HTML Websites',
    description: 'Detailed 2026 comparison of the best free hosting providers for static websites: Cloudflare Pages, Vercel, Netlify, GitHub Pages, Render, and Wasmer.',
    excerpt: 'Compare the top free hosting platforms for static HTML sites. We analyze bandwidth allowances, build times, custom domains, edge performance, and deploy previews.',
    category: 'Hosting & Deployment',
    categorySlug: 'hosting-deployment',
    blogCategory: 'Comparisons & Lists',
    blogCategorySlug: 'comparisons',
    date: '2026-03-16',
    dateFormatted: 'March 16, 2026',
    readTime: '8 min read',
    author: 'StaticStack',
    authorRole: 'Static Web Architecture',
    tags: [
      'hosting',
      'static-html',
      'cloudflare-pages',
      'vercel',
      'netlify',
      'github-pages',
      'free-hosting',
      'cdn'
    ],
    featuredToolSlugs: [
      'cloudflare-pages',
      'vercel',
      'netlify',
      'github-pages',
      'render',
      'wasmer'
    ],
    toc: [
      { id: 'comparison-matrix', title: 'Free Hosting Comparison Matrix' },
      { id: 'cloudflare-pages', title: '1. Cloudflare Pages (Winner)' },
      { id: 'vercel', title: '2. Vercel (Developer Experience)' },
      { id: 'netlify', title: '3. Netlify (Jamstack Pioneer)' },
      { id: 'github-pages', title: '4. GitHub Pages (Simplest)' },
      { id: 'render', title: '5. Render (Hybrid Cloud)' },
      { id: 'how-to-choose', title: 'Which Free Host Should You Choose?' }
    ]
  },
  {
    slug: 'how-to-add-contact-forms-to-static-websites',
    series: { name: 'Static HTML Starter Series', part: 5, total: 7 },
    title: 'How to Add Contact Forms to Static Websites',
    description: 'A complete, modern guide to capturing form submissions on static HTML, SSG, and Jamstack websites without backend servers, databases, or PHP.',
    excerpt: 'Static websites can easily handle contact forms, file uploads, and spam protection. Learn how modern serverless form backends make contact forms simple, fast, and completely secure.',
    category: 'Contact Forms',
    categorySlug: 'contact-forms',
    blogCategory: 'Integrations & Tools',
    blogCategorySlug: 'integrations',
    date: '2026-03-15',
    dateFormatted: 'March 15, 2026',
    readTime: '8 min read',
    author: 'StaticStack',
    authorRole: 'Static Web Architecture',
    tags: [
      'contact-forms',
      'html',
      'vanilla-js',
      'serverless',
      'web3forms',
      'formspree',
      'cloudflare-turnstile',
      'jamstack'
    ],
    featuredToolSlugs: [
      'web3forms',
      'formspree',
      'basin',
      'splitform',
      'cloudflare-turnstile'
    ],
    toc: [
      { id: 'why-static-forms', title: 'Why Static Forms Are Better' },
      { id: 'how-they-work', title: 'How Static Form Handlers Work' },
      { id: 'method-1-pure-html', title: 'Method 1: Zero-JS Pure HTML Form' },
      { id: 'method-2-ajax-fetch', title: 'Method 2: Asynchronous AJAX / Fetch' },
      { id: 'spam-protection', title: 'Stopping Spam (Turnstile & Honeypot)' },
      { id: 'top-form-backends', title: 'The Best Form Backends Compared' },
      { id: 'step-by-step-example', title: 'Complete Production-Ready Code' },
      { id: 'best-practices', title: 'Best Practices & Accessibility' }
    ]
  },
  {
    slug: 'best-open-source-javascript-libraries-for-websites',
    title: 'Best Open Source JavaScript Libraries for Websites',
    description: 'The best open-source, lightweight Vanilla JavaScript libraries for adding carousels, lightbox galleries, animations, and interactive maps to static HTML sites.',
    excerpt: 'Enhance your static HTML websites without heavy frameworks like React or Vue. Discover the best zero-dependency, open-source Vanilla JavaScript libraries.',
    category: 'Interactive Scripts',
    categorySlug: 'interactive-scripts',
    blogCategory: 'Comparisons & Lists',
    blogCategorySlug: 'comparisons',
    date: '2026-03-14',
    dateFormatted: 'March 14, 2026',
    readTime: '7 min read',
    author: 'StaticStack',
    authorRole: 'Static Web Architecture',
    tags: [
      'javascript',
      'vanilla-js',
      'open-source',
      'swiper',
      'photoswipe',
      'aos',
      'leaflet',
      'interactive-scripts'
    ],
    featuredToolSlugs: [
      'swiper',
      'photoswipe',
      'aos',
      'leaflet',
      'plyr',
      'wavesurfer'
    ],
    toc: [
      { id: 'swiper', title: '1. Swiper: Touch Sliders' },
      { id: 'photoswipe', title: '2. PhotoSwipe: Image Lightbox' },
      { id: 'aos', title: '3. AOS: Scroll Animations' },
      { id: 'leaflet', title: '4. Leaflet: Interactive Maps' },
      { id: 'wavesurfer', title: '5. WaveSurfer: Audio Waveforms' },
      { id: 'plyr', title: '6. Plyr: Media Players' },
      { id: 'best-practices', title: 'Vanilla JS Best Practices' }
    ]
  },
  {
    slug: 'how-to-add-comments-to-a-static-html-blog',
    series: { name: 'Static HTML Starter Series', part: 7, total: 7 },
    title: 'How to Add Comments to a Static HTML Blog',
    description: 'A practical step-by-step guide to adding serverless comments to static HTML and Jamstack blogs using Giscus, Utterances, and GitHub Discussions.',
    excerpt: "Static blogs don't need a database to host lively reader discussions. Learn how to embed lightweight, privacy-friendly comments with zero server maintenance.",
    category: 'Comments & Community',
    categorySlug: 'comments-community',
    blogCategory: 'Integrations & Tools',
    blogCategorySlug: 'integrations',
    date: '2026-03-13',
    dateFormatted: 'March 13, 2026',
    readTime: '7 min read',
    author: 'StaticStack',
    authorRole: 'Static Web Architecture',
    tags: [
      'static-blog',
      'comments',
      'giscus',
      'utterances',
      'github-discussions',
      'disqus-alternative',
      'jamstack'
    ],
    featuredToolSlugs: [
      'giscus',
      'utterances',
      'flarum',
      'github-discussions',
      'disqus'
    ],
    toc: [
      { id: 'why-avoid-disqus', title: 'Why Traditional Plugins Fail' },
      { id: 'the-best-options', title: 'Top Static Comment Options' },
      { id: 'step-by-step-giscus', title: 'Step-by-Step Giscus Tutorial' },
      { id: 'styling-tips', title: 'Styling & Dark Mode Integration' },
      { id: 'faq', title: 'Frequently Asked Questions' }
    ]
  },
  {
    slug: 'how-to-add-search-functionality-to-a-static-website',
    series: { name: 'Static HTML Starter Series', part: 6, total: 7 },
    title: 'How to Add Search Functionality to a Static Website',
    description: 'Complete guide to implementing fast, client-side full-text search on static websites using Pagefind, Algolia, and JSON index search.',
    excerpt: 'Learn how to add lightning-fast, zero-server search to static HTML websites. We cover Pagefind, Algolia, and custom client-side indexing with real code examples.',
    category: 'Search',
    categorySlug: 'search',
    blogCategory: 'Integrations & Tools',
    blogCategorySlug: 'integrations',
    date: '2026-03-12',
    dateFormatted: 'March 12, 2026',
    readTime: '8 min read',
    author: 'StaticStack',
    authorRole: 'Static Web Architecture',
    tags: [
      'static-search',
      'pagefind',
      'algolia',
      'client-side-search',
      'full-text-search',
      'jamstack',
      'javascript'
    ],
    featuredToolSlugs: [
      'pagefind',
      'algolia',
      'astro',
      'eleventy',
      'hugo'
    ],
    toc: [
      { id: 'how-it-works', title: 'How Static Search Works' },
      { id: 'top-search-tools', title: 'Top Static Search Solutions' },
      { id: 'pagefind-tutorial', title: 'Pagefind Step-by-Step Tutorial' },
      { id: 'custom-json-search', title: 'Vanilla JS JSON Search Method' },
      { id: 'best-practices', title: 'Static Search Best Practices' }
    ]
  },
  {
    slug: 'how-to-build-a-website-without-a-database-or-backend',
    series: { name: 'Static HTML Starter Series', part: 3, total: 7 },
    title: 'How to Build a Website Without a Database or Backend',
    description: 'The complete blueprint for building dynamic-feeling static websites with zero databases, zero server maintenance, and serverless micro-APIs.',
    excerpt: "Think static sites can't handle user logins, forms, payments, or dynamic storage? Discover the complete blueprint to build modern web apps without a backend server.",
    category: 'Tutorials',
    categorySlug: 'tutorials',
    blogCategory: 'Static Guides',
    blogCategorySlug: 'guides',
    date: '2026-03-10',
    dateFormatted: 'March 10, 2026',
    readTime: '10 min read',
    author: 'StaticStack',
    authorRole: 'Static Web Architecture',
    tags: [
      'serverless',
      'no-database',
      'jamstack',
      'static-website',
      'clerk',
      'stripe',
      'supabase',
      'architecture'
    ],
    featuredToolSlugs: [
      'clerk',
      'supabase',
      'jsonbin',
      'stripe-payment-links',
      'paddle',
      'web3forms'
    ],
    toc: [
      { id: 'the-architecture', title: 'Static Core + Edge APIs' },
      { id: 'authentication', title: '1. User Auth Without a Database' },
      { id: 'payments', title: '2. Ecommerce Without a Server' },
      { id: 'database', title: '3. Storing Dynamic Data' },
      { id: 'forms-leads', title: '4. Inquiries & Lead Capture' },
      { id: 'benefits', title: 'Benefits of the Serverless Stack' }
    ]
  }
];

function getAllBlogPosts() {
  return BLOG_POSTS;
}

function getBlogPostBySlug(slug) {
  return BLOG_POSTS.find(p => p.slug === slug);
}

module.exports = {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  getAllBlogPosts,
  getBlogPostBySlug
};
