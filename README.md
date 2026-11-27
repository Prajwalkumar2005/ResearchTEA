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
🧠 AI / ML architecture (live)
ResearchTea runs a real retrieval and ranking pipeline on Google Gemini. Nothing in the feed is hard-coded: every number shown in the app comes from the last pipeline run.

```mermaid
flowchart LR
    A[arXiv API] --> M[Merge by arXiv id]
    B[Hugging Face Daily Papers] --> M
    M --> S[Shortlist: upvotes + freshness]
    S --> C[Semantic Scholar citations]
    S --> E[Gemini embeddings, 256-d]
    E --> Z[Zero-shot domain classification]
    Z --> J[LLM review: novelty, impact, clarity]
    C --> R
    J --> R[Weighted score + MMR diversification]
    R --> F[(/api/feed, edge cached)]
    F --> UI[Feed, semantic search, For you]
    F --> RAG[RAG chat with citations]
```

| Capability | How it works | Code |
| --- | --- | --- |
| Multi-source ingestion | arXiv (cs.AI, cs.LG, cs.CL, cs.CV, cs.RO) and Hugging Face Daily Papers fetched in parallel, merged by arXiv id, enriched with Semantic Scholar citation counts | `api/_lib/sources.ts` |
| Embeddings | Title and abstract embedded with `gemini-embedding-2` (256-d Matryoshka, L2-normalised), then int8-quantised so the whole index ships to the browser in about 30 KB | `api/_lib/gemini.ts`, `api/_lib/vector.ts` |
| Zero-shot classification | Each paper is assigned the domain whose description is nearest in embedding space. No labelled data, no keyword rules | `api/_lib/pipeline.ts` |
| LLM-as-judge ranking | Gemini reviews the top candidates with structured JSON output (novelty, impact, clarity, verdict, plain-English summary) | `api/_lib/pipeline.ts` |
| Learning-to-rank blend | Final score = 40% AI review + 30% community + 15% freshness + 15% topic fit, re-ordered with maximal marginal relevance so near-duplicates do not fill the top | `api/_lib/pipeline.ts` |
| RAG over the corpus ("Ask Tea") | Hybrid retrieval (BM25 + dense), fused with reciprocal rank fusion, then a streamed answer with inline citations that open the cited paper | `api/chat.ts` |
| RAG over one paper ("Ask AI") | The paper's full text is fetched from arXiv HTML, split into section-aware chunks, narrowed with BM25, re-ranked with embeddings, and answered with section citations | `api/_lib/fulltext.ts`, `api/chat.ts` |
| Semantic search | The query is embedded once on the server; cosine similarity runs in the browser against the shipped vectors | `api/embed.ts`, `src/App.tsx` |
| Recommendations ("For you") | Content-based: the centroid of the papers you read and saved, matched against unread papers | `src/App.tsx`, `src/lib/vector.ts` |
| Multilingual study notes | One structured-output call writes Hindi and Marathi summaries, takeaways and flashcards from the abstract | `api/explain.ts` |

Engineering notes
- The Gemini key is server-side only (`GEMINI_API_KEY`). The browser never sees it.
- `/api/feed` is cached at the edge for 30 minutes, so the pipeline runs at most twice an hour however many people visit. That keeps the project inside the free Gemini tier.
- Every stage degrades on its own. Without a key or quota the feed still ranks on community and freshness, search falls back to keywords, and paper Q&A falls back to extractive answers. The UI says which mode it is in.
- Prompts treat retrieved text as data, forbid invented results, and require citations.
- Per-IP rate limits and request size limits protect the quota.

📌 Project status
Stage: Phase 2, AI pipeline live. Serverless API on Vercel Functions with Google Gemini; reading progress is still saved in the browser (no accounts yet).

**Discovery**
- ✅ Tea-themed responsive UI for desktop, tablet and mobile, with light, dark and system themes
- ✅ Search across titles, authors, labs and tags; filters for domain (with live counts), tea blend, year and saved
- ✅ Five sort orders, grid and list layouts, and a Tech Tea news ticker
- ✅ Command palette (Ctrl/⌘ K) for papers and actions
- ✅ Shareable deep links: `?paper=<id>` opens a paper directly

**Reading and learning**
- ✅ Paper reader: any arXiv paper opens as a clean article with typeset equations, figures, tables, contents and reading progress
- ✅ Select any passage to explain it, read it in हिन्दी or मराठी, see why it matters, highlight it, or turn it into a flashcard
- ✅ One-click explanations for key terms, equations, figures and whole sections, at Beginner, Student or Expert level
- ✅ Highlights and notes saved per paper, your own flashcards join the review deck, and the reader resumes where you left off
- ✅ Summaries in English, हिन्दी and मराठी, with read-aloud (Web Speech API)
- ✅ Key takeaways, original abstract, "Up next" related papers
- ✅ Flashcards with spaced repetition (Again / Good / Easy) and a daily review session
- ✅ "Ask AI": retrieval-augmented answers from the paper's full text, streamed, with section citations
- ✅ "Ask Tea" assistant: answers across this week's papers with citations
- ✅ AI-ranked feed, semantic search and a "For you" recommender
- ✅ One-click citations in APA, MLA and BibTeX

**Progress**
- ✅ XP that can't be farmed, levels, daily goal, streaks, eight badges and reading history
- ✅ Founding 50 reservation flow

⌨️ Keyboard shortcuts
| Key | Action |
| --- | --- |
| Ctrl/⌘ K | Command palette |
| / | Focus feed search |
| Space | Flip flashcard |
| 1 / 2 / 3 | Rate card Again / Good / Easy |
| ← / → | Previous / next card |
| Esc | Close any dialog |

🧱 Current frontend stack
React 19 · TypeScript 7 · Vite 8 · Tailwind CSS 4 · lucide-react · Vercel Functions · Google Gemini API (no SDK, plain REST). Uses native platform features: `<dialog>`, the Popover API, `@starting-style` transitions, View Transitions and `useSyncExternalStore` for theme.

```
src/
  components/   UI (Navbar, HeroSection, FilterBar, PaperCard, PaperDetailModal, CommandPalette, ProgressDrawer, ReviewSession …)
  components/ui Dialog and Popover primitives
  state/        store.tsx (persisted app state), toast.tsx
  lib/          srs, progress (XP/levels/badges), citation, ask, share, date, meta
  hooks/        useTheme, useHotkeys, useSpeech
  data/         hand-written classics
api/            Vercel Functions: feed (ranking pipeline), chat (RAG), embed (search), explain (notes)
api/_lib/       Gemini client, sources, pipeline, vector maths (cosine, BM25, RRF, MMR), full-text chunker
```

💻 Quick Start
```bash
npm install        # Node 20.19+ required
cp .env.example .env.local   # then add your GEMINI_API_KEY (free: https://aistudio.google.com/apikey)
npm run dev        # app + API on one local server
npm run typecheck  # TypeScript check
npm run build      # production bundle in dist/
```

🚀 Deploying to Vercel
1. Import the repository in Vercel. The Vite preset is detected automatically.
2. In Project > Settings > Environment Variables add `GEMINI_API_KEY` for Production and Preview.
3. Deploy. The functions in `api/` and the 60 second limit in `vercel.json` are picked up as they are.

👤 Developer
Designed and developed with ❤️ by Prajwalkumar Methe.
- LinkedIn: https://www.linkedin.com/in/prajwalkumarmethe/
- GitHub: https://github.com/Prajwalkumar2005
- Instagram: https://www.instagram.com/hello_prjwlkumar/

Live: https://research-tea.vercel.app

🌱 Vision
Discover what's happening in technology. Understand why it matters.
Learn consistently.
