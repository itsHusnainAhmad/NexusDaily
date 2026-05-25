# 📰 Nexus Daily — Premium Next-Generation Broadsheet & Admin Hub

### 👨‍💻 Created & Handcrafted by **[Husnain Ahmad](https://github.com/itsHusnainAhmad)**

[![Next.js](https://img.shields.io/badge/Next.js-16.2.2-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](https://choosealicense.com/licenses/mit/)

> **A state-of-the-art digital news broadsheet and comprehensive back-office administrative platform with AI-powered content tools, Tiptap rich editing, RSS automation, and enterprise-grade Supabase integration.**

---

<p align="center">
  <img src="NexusDaily.webp" alt="NexusDaily Live Preview" width="100%" style="border-radius: 16px; border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 20px 40px rgba(0,0,0,0.5);" />
</p>


## 📖 Overview

**Nexus Daily** is a hyper-premium, full-stack digital news platform combining a beautiful public-facing broadsheet website with a comprehensive back-office administrative command center. Built on Next.js 16 with React 19, TypeScript 5, and Supabase, it delivers an unparalleled experience for both daily readers and content administrators.

The public website features a grid-based broadsheet layout with breaking news banners, featured articles, category pages, real-time prayer schedules, YouTube video integration, and a contact/subscription system. The admin dashboard provides a complete content management system with a Tiptap WYSIWYG rich text editor, AI-powered translation and summarization (via Google Gemini & Groq), Excel bulk news import, category management, subscriber tracking, ad slot management, and a unified trash/restore system.

The platform includes enterprise-grade features like role-based access control (Super Admin, Editor), activity logging, automated RSS news fetching via cron jobs, resilient offline mode with Supabase fallback logic, CSP security headers, API rate limiting via middleware, and automated database backups with CSV export. It is production-ready and optimized for Vercel deployment.

---

## ✨ Features

- 📰 **Broadsheet Grid Layout** — Visually arresting headline grid emphasizing breaking news, featured stories, and latest alerts
- ✍️ **Tiptap Rich Editor** — Premium WYSIWYG editor with image resizing, YouTube embeds, link management, and text alignment
- 🤖 **AI Translation & Summary** — Dual-engine AI content tools powered by Google Gemini and Groq SDK
- 📥 **Excel Bulk Import** — Upload dozens of articles at once via `.xlsx` spreadsheet files
- 📡 **RSS Auto-Fetch** — Automated cron-based news aggregation from configured RSS feeds
- 🛡️ **Admin Command Center** — Full dashboard with news, categories, ads, subscribers, contacts, media, logs, and trash
- 🔐 **Role-Based Access Control** — Super Admin and Editor roles with permission-based navigation
- 📊 **Activity Logging** — Complete audit trail of admin actions for compliance and debugging
- 📋 **Category Management** — Dynamic hierarchical categories with nesting, color coding, and soft delete
- 📢 **Ad Slot Engine** — Manage promotional banners across leaderboard, skyscraper, and square ad slots
- 🕌 **Prayer Times Widget** — Real-time prayer schedule display with Pakistan timezone (PKT)
- 📱 **Fully Responsive** — Pixel-perfect layouts across mobile, tablet, and desktop screens
- 🗑️ **Universal Trash System** — Soft delete with restore functionality across all content types
- 💾 **Database Backups** — CSV export of entire database for disaster recovery
- 🔒 **Security Middleware** — CSP headers, rate limiting, and Supabase SSR cookie authentication
- 🧪 **Testing Suite** — Jest-based unit and integration tests with React Testing Library
- 🎬 **YouTube Integration** — Embedded video grids from YouTube channels
- 📧 **Contact & Subscription** — Public contact forms and newsletter subscription management

---

## 🛠️ Tech Stack

| Technology | Purpose | Version |
|---|---|---|
| Next.js | Frontend & SSR Framework | 16.2.2 |
| React | UI Library | 19.2.4 |
| TypeScript | Type Safety | 5.x |
| TailwindCSS | Styling Framework | v4 |
| Supabase | Database, Auth & Storage | Latest |
| Tiptap | WYSIWYG Rich Text Editor | 3.22 |
| Google Gemini AI | Translation & Summarization | 0.24 |
| Groq SDK | AI Fallback Engine | 1.1 |
| RSS Parser | News Feed Aggregation | 3.13 |
| XLSX | Excel Import/Export | 0.18 |
| DOMPurify | XSS Sanitization | 3.7 |
| Jest | Testing Framework | 30.3 |
| Vercel | Deployment Platform | Latest |

---

## 📂 Folder Structure

```
NexusDaily/
├── package.json                    # Dependencies & scripts
├── next.config.ts                  # Next.js configuration
├── tsconfig.json                   # TypeScript configuration
├── proxy.ts                        # Security middleware (CSP, rate limiting, auth)
├── vercel.json                     # Vercel deployment config
├── eslint.config.mjs               # ESLint configuration
├── postcss.config.mjs              # PostCSS configuration
├── jest.config.js                  # Jest test configuration
├── .env.local                      # Environment variables
├── .env.example                    # Example environment template
├── public/
│   └── logo.png                    # Site logo
├── app/
│   ├── layout.tsx                  # Root layout with metadata & fonts
│   ├── page.tsx                    # Homepage (broadsheet grid)
│   ├── icon.png                    # Favicon
│   ├── robots.txt                  # SEO robots configuration
│   ├── sitemap.xml                 # SEO sitemap
│   ├── about/                      # About page
│   ├── contact/                    # Contact form page
│   ├── subscribe/                  # Newsletter subscription
│   ├── privacy/                    # Privacy policy
│   ├── terms/                      # Terms of service
│   ├── search/                     # Article search page
│   ├── prayer-times/               # Prayer schedule page
│   ├── akhbar/                     # E-Paper section
│   ├── news/[slug]/                # Dynamic article pages
│   ├── category/[slug]/            # Category listing pages
│   ├── admin/                      # Admin dashboard
│   │   ├── login/                  # Admin authentication
│   │   ├── news/                   # News article management
│   │   ├── categories/             # Category CRUD
│   │   ├── ads/                    # Ad slot management
│   │   ├── subscribers/            # Subscriber management
│   │   ├── contacts/               # Contact inbox
│   │   ├── media/                  # Media library
│   │   ├── akhbar/                 # E-Paper management
│   │   ├── users/                  # User/role management
│   │   ├── logs/                   # Activity logs viewer
│   │   ├── trash/                  # Universal trash bin
│   │   └── backups/                # Database backup tools
│   └── api/
│       ├── news/                   # News CRUD API
│       ├── categories/             # Categories API
│       ├── ads/                    # Ads management API
│       ├── contacts/               # Contact form API
│       ├── subscribers/            # Subscription API
│       ├── media/                  # Media upload API
│       ├── akhbar/                 # E-Paper API
│       ├── ai/                     # AI translation/summary API
│       ├── cron/                   # RSS auto-fetch cron
│       ├── youtube/                # YouTube feed API
│       ├── prayer-times/           # Prayer schedule API
│       └── admin/                  # Admin-only APIs
├── components/                     # Reusable React components
├── hooks/                          # Custom React hooks
├── lib/                            # Utility libraries
│   ├── supabase/                   # Supabase client configuration
│   ├── ai/                         # AI engine wrappers (Gemini + Groq)
│   └── utils/                      # Helper functions
├── types/                          # TypeScript type definitions
├── scripts/                        # Database utility scripts
├── supabase/
│   ├── migrations/                 # SQL migration files
│   └── seed.sql                    # Initial seed data
└── tests/                          # Jest test suites
    ├── unit/                       # Unit tests
    └── integration/                # Integration tests
```

---

## 🎯 Use Cases

1. **Digital News Publishers** — Run a complete online newspaper with article management, categories, and reader engagement
2. **Community News Portals** — Local city/town news portal with contact forms and subscriber lists
3. **Content Agencies** — Multi-editor content creation platform with role-based access and AI tools
4. **Corporate Newsletters** — Internal company news dashboard with subscriber management
5. **Freelance Journalists** — Personal news blog with professional broadsheet layout
6. **Educational Institutions** — Campus news portal with event coverage and department categories
7. **Religious Organizations** — Community updates with integrated prayer times and event announcements

---

## 💻 System Requirements

| Requirement | Minimum | Recommended |
|---|---|---|
| Node.js | 18+ | 20+ (LTS) |
| RAM | 2 GB | 4 GB+ |
| Storage | 500 MB | 2 GB+ |
| Browser | Any modern browser | Chrome/Firefox |
| Supabase Account | Free tier | Pro tier |
| Vercel Account | Free tier | Pro tier |

---

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/itsHusnainAhmad/NexusDaily.git
cd NexusDaily
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create `.env.local` with your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 4. Run Database Migrations
Apply the SQL migration files from `supabase/migrations/` to your Supabase database.

### 5. Launch Development Server
```bash
npm run dev
```

### 6. Access the Application
- **Website:** `http://localhost:3000`
- **Admin Dashboard:** `http://localhost:3000/admin`

---

## 📘 How to Use

### For Administrators
1. **Login** at `/admin/login` with your credentials
2. **Create Articles** using the Tiptap rich text editor with image and video embeds
3. **Manage Categories** — add, nest, color-code, and organize content categories
4. **Upload Ads** — place banner advertisements in leaderboard, skyscraper, and square slots
5. **Import News** — bulk upload articles via Excel spreadsheets
6. **Monitor Inbox** — review contact form submissions and subscriber lists
7. **AI Tools** — translate or summarize content with one-click AI assistance
8. **View Logs** — audit all admin actions in the activity log viewer

### For Readers
1. **Browse** the homepage broadsheet for breaking and featured news
2. **Search** articles by keyword across all categories
3. **Explore** category pages for topic-specific content
4. **Contact** the editorial team via the contact form
5. **Subscribe** to the newsletter for updates
6. **Check** daily prayer times for Pakistan

---

## 📦 Deployment

### Deploy to Vercel
```bash
npm run build
# Push to GitHub — Vercel auto-deploys from the repository
```

### Vercel Configuration
The project includes a `vercel.json` for optimized deployment settings.

### Manual Build
```bash
npm run build
npm start
```

---

## 🔧 Troubleshooting

| Issue | Cause | Solution |
|---|---|---|
| Supabase connection fails | Missing env vars | Check `.env.local` for correct URLs and keys |
| Build fails | TypeScript errors | Run `npm run lint` and fix type errors |
| Admin login loops | Auth cookie issue | Clear cookies and retry; check middleware |
| AI features not working | Missing API keys | Add Gemini/Groq keys to environment variables |
| RSS feed empty | Cron not configured | Set up Vercel cron or manual trigger at `/api/cron/fetch-news` |
| Images not loading | Supabase storage config | Verify storage bucket permissions in Supabase |
| Styles broken | TailwindCSS build issue | Delete `.next/` folder and rebuild |

---

## 🗺️ Roadmap

- [ ] 🌐 **Multi-Language Frontend** — Full website localization for multiple languages
- [ ] 📱 **Native Mobile App** — React Native companion app for readers
- [ ] 🔔 **Push Notifications** — Browser and mobile push for breaking news alerts
- [ ] 📊 **Analytics Dashboard** — Article views, reader demographics, and engagement metrics
- [ ] 🤖 **AI Article Generation** — Full AI-written articles from topic prompts
- [ ] 💬 **Comment System** — Reader comments and discussion threads on articles
- [ ] 📹 **Video News Section** — Dedicated video news page with embedded player

---

## 👨‍💻 Developer

<table>
  <tr>
    <td><strong>Husnain Ahmad</strong></td>
  </tr>
  <tr>
    <td>📍 Sahiwal, Punjab, Pakistan</td>
  </tr>
</table>

<p>
  <a href="https://wa.me/923446672065"><img src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp" /></a>
  <a href="https://github.com/itsHusnainAhmad"><img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" /></a>
  <a href="https://www.linkedin.com/in/husnain-ahmad-undefined-9763992a5/"><img src="https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
  <a href="https://x.com/itshusnainahmad"><img src="https://img.shields.io/badge/Twitter-1DA1F2?style=for-the-badge&logo=twitter&logoColor=white" alt="X/Twitter" /></a>
  <a href="https://www.facebook.com/husnain.ahmad.246152/"><img src="https://img.shields.io/badge/Facebook-1877F2?style=for-the-badge&logo=facebook&logoColor=white" alt="Facebook" /></a>
  <a href="https://www.instagram.com/mortal_bhai_jaan/"><img src="https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram" /></a>
  <a href="https://www.tiktok.com/@mortalxhusnain"><img src="https://img.shields.io/badge/TikTok-000000?style=for-the-badge&logo=tiktok&logoColor=white" alt="TikTok" /></a>
  <a href="https://www.youtube.com/@MortalkayPets"><img src="https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube" /></a>
  <a href="https://husnainahmad.vercel.app/"><img src="https://img.shields.io/badge/Portfolio-%23FF6900.svg?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio" /></a>
</p>

---

## 📄 License

```
MIT License

Copyright (c) 2026 Husnain Ahmad
```

---

<p align="center">Built with ❤️ by <strong>Husnain Ahmad</strong></p>