ResearchTea ☕
Stay curious. Stay relevant.
ResearchTea is a personalized research-discovery and
technology-learning platform. Discover important research, understand it
in your preferred language, and remember what you learn.
One platform. Every important discovery.

✨ Features
- Research discovery: Latest, trending and personalized research
  papers.
- AI summaries: Quick, beginner-friendly and technical
  explanations.
- Multilingual learning: Summaries in English, Hindi and Marathi.
- Ask This Paper: Ask questions about research methods, findings
  and limitations.
- Flashcards: Turn key concepts into cards and review them over
  time.
- Tech Tea: Curated technology news, research announcements and
  public X conversations.
- Personal progress: Bookmarks, reading history, XP and learning
  streaks.
🎯 Who it's for
AI/ML and software students, developers, researchers, startup founders
and technology enthusiasts.
💳 Proposed access model
  Plan                                Access
  Founding 50                     First 50 eligible users get 12
months of Premium access

  Free                            Research discovery and 5
paper-reading passes per month
Premium                         Higher usage limits, multilingual
AI learning and advanced research
tools
Proposed launch rules; validate pricing and limits against actual
operating costs.
🛠️ Proposed tech stack
  Layer             Technology
  Frontend          Next.js, React, TypeScript
UI                Tailwind CSS, shadcn/ui
Backend           Next.js Route Handlers / Server Actions
Database & Auth   Supabase PostgreSQL, Supabase Auth
Background jobs   Inngest
AI                LLM API (provider to be evaluated)
Search            PostgreSQL full-text search; pgvector later
Hosting           Vercel
Payments          Razorpay (subject to approval)
🔬 Data sources
OpenAlex ·
arXiv · Semantic
Scholar ·
Crossref
· Papers with Code · X
API · Official research blogs and RSS feeds.

ResearchTea will use permitted APIs and feeds, preserve attribution and
link to original publications. Full-text access depends on availability
and licensing. X integration depends on API access, policy and budget.
⚙️ How it works
```mermaid
flowchart TD
    A[Research APIs and official feeds] --> B[Scheduled ingestion]
    B --> C[Normalize, deduplicate and rank]
    C --> D[(Supabase PostgreSQL)]
    D --> E[ResearchTea web app]
    E --> F[Discover and read papers]
    F --> G[AI summaries and flashcards]
    G --> H[Learning history and progress]
```
1. Fetch research from approved sources.
2. Normalize, deduplicate, categorize and store papers.
3. Show latest, trending and personalized feeds.
4. Generate source-grounded summaries and flashcards.
5. Track reading and learning progress.
🚀 MVP roadmap
1. Set up the Next.js app and design system.
2. Build authentication, database and access controls.
3. Integrate OpenAlex and arXiv.
4. Build discovery, search, paper pages and bookmarks.
5. Implement reading passes and Founding 50 access.
6. Add multilingual AI summaries and flashcards.
7. Add XP, streaks and reading history.
8. Launch Tech Tea with official feeds; evaluate X API access.
9. Add Premium billing, monitoring and launch safeguards.
🔐 Trust and security
- Keep API keys and payment secrets server-side.
- Protect user data with authentication and database row-level
  security.
- Verify payment webhooks and enforce usage limits server-side.
- Respect research licenses, publisher terms and API policies.
- Label preprints, abstract-only summaries and AI-generated content.
- Do not treat social-media popularity as scientific validation.
📌 Project status
Stage: Phase 1 Frontend Complete (Interactive Research Discovery MVP).
- ✅ Creative, tea-themed responsive UI for Desktop, Tablet, and Mobile.
- ✅ Multi-criteria filtering (Domains, Tea Blends, Reading levels, Bookmarks).
- ✅ 5-way sorting (Trending, Newest, Citations, Reading time, Community rating).
- ✅ Grid & List view layout switcher.
- ✅ Multilingual AI paper summaries in English, हिन्दी (Hindi), and मराठी (Marathi).
- ✅ Interactive flippable study flashcards with spaced repetition teaser.
- ✅ "Ask This Paper" grounded Q&A interactive assistant.
- ✅ Founding 50 early access reservation flow.
- ✅ Gamification: Reading streaks (🔥) and Research XP (⚡).

💻 Quick Start
```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build production bundle
npm run build
```

🌱 Vision
Discover what's happening in technology. Understand why it matters.
Learn consistently.
