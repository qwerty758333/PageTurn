# PageTurn — Book Reading Web App (Product Specification)

## 1. App Identity & Theme

**Name (working titles):** PageTurn / Storyloom / Kindle-like

**Tone:** Warm, literary, welcoming — like a cozy bookstore.

**Color Palette:**
- Warm ambers
- Cream whites
- Deep browns
- Muted golds

**Animations:**
- Gentle page-turn transitions
- Soft fade-ins
- Subtle hover lifts
- Nothing jarring or cluttered

---

## 2. User Roles

The platform supports four distinct roles:

- **Reader (Free)**
  - Browse, read limited books
  - Get AI recommendations
  - Basic library management

- **Reader (Premium)**
  - Full access to all books + audiobooks
  - Offline reading
  - Advanced stats

- **Author**
  - Submit original works
  - Track readership
  - Manage chapters

- **Admin**
  - Full platform control
  - Content moderation
  - User management
  - Analytics

---

## 3. Authentication & Security

- Email/password signup & login
- OAuth login via Google and Apple
- Email verification on signup
- Password reset via email
- JWT-based session management with refresh tokens
- Rate limiting on login attempts
- Two-factor authentication (optional, for premium and authors)
- Role-based access control (RBAC) across all routes

---

## 4. Core Features by Module

### 4a. Book Content System

**Two parallel content tracks:**

#### User-Submitted Books (Wattpad-style)
- Authors register and upload books chapter by chapter
- Rich text editor for writing directly on platform
- Draft / Published / Archived status per chapter
- Cover image upload
- Genre, tags, content warnings, language tagging
- Chapter scheduling (publish later)
- Reader comments per chapter

#### Published / Licensed Novels
- Admin-curated catalog of published books
- Imported via publisher partnerships or manual upload (EPUB/PDF ingestion)
- Clearly badged as “Published Edition” vs “Community Work”

#### Audiobook Layer
- Each book can have an associated audiobook
- AI-generated narration (text-to-speech) for community works
- Professional narration uploads for published titles
- In-app audio player with:
  - Speed control (0.75x–2x)
  - Sleep timer
  - Chapter navigation
  - Bookmark by timestamp

---

### 4b. Reader Experience

#### Reading Interface
- Clean, distraction-free reading view
- Customization: font size, font family, line spacing, background color (light / sepia / dark)
- Highlight and annotate passages
- Bookmarks per chapter
- Reading progress bar
- Offline reading (premium only)
- Toggle between text and audio mid-session

#### Discovery & Search
- Browse by genre, trending, new releases, top-rated
- Full-text search across titles, authors, and tags
- Curated collections and staff picks (admin-managed)
- Filters: free only, audiobook available, completed works, language

---

### 4c. AI Recommendation Module

A dedicated mood-based recommendation engine built into the app.

**How it works:**
- Reader opens the “Find My Next Book” panel
- Enters a mood (e.g., “I want something cozy and slow” or selects from mood chips: Adventurous, Romantic, Dark, Uplifting, Mysterious, etc.)
- Optionally adds preferences: preferred length, genre, standalone vs. series, audiobook only
- AI returns 5–8 personalized recommendations with short reasons (“Because you liked X…” / “Matches your cozy mood because…”)
- Reader can thumbs up/down to refine future suggestions
- Recommendations improve over time based on reading history

**Data inputs to the model:**
- Reading history
- Ratings given
- Genres browsed
- Time spent per book
- Mood history

---

### 4d. Reader Dashboard

A personal home for each reader containing:

#### Stats & Activity
- Books read (total and this month)
- Pages / words read
- Reading streak (daily)
- Hours listened (audiobooks)
- Favorite genres breakdown (visual chart)
- Reading pace (avg. pages per session)

#### Library
- Currently Reading shelf
- Want to Read shelf
- Finished shelf
- Downloaded for Offline shelf (premium)
- Custom shelves (user-created, e.g., “Rainy Day Reads”)

#### History & Social
- Recently read with progress
- Ratings and reviews given
- Followed authors and their latest updates
- Friend activity feed (optional, if social features enabled)

---

### 4e. Author Dashboard

- Upload and manage books and chapters
- View readership stats: total reads, unique readers, chapter drop-off rates, avg. time per chapter
- Reader comments moderation
- Revenue overview (if monetization enabled per book)
- Follower count and growth graph
- Notifications: new followers, comments, milestone reads

---

### 4f. Admin Panel

#### User Management
- View, search, suspend, or delete user accounts
- Assign or revoke roles (promote to author, flag accounts)
- View user activity logs

#### Content Moderation
- Review flagged books and comments
- Approve or reject author submissions
- Bulk tag, categorize, or feature books
- Manage the published catalog (add/edit/remove licensed titles)

#### Platform Analytics
- Daily/monthly active users
- Top performing books and authors
- Subscription conversion rates
- Audiobook engagement vs. text reading
- AI recommendation click-through rates

#### Configuration
- Manage pricing tiers and feature flags
- Announcement banners
- Genre and tag taxonomy management
- Email notification templates

---

## 5. Pricing Model

### Free Tier
- Access to a limited library (community works + select published titles)
- Text reading only
- AI recommendations (limited: 3/day)
- Basic reader dashboard

### Premium Tier (monthly/annual subscription)
- Full library access including all published novels
- Audiobook access
- Offline downloads
- Unlimited AI recommendations
- Advanced reading stats
- Custom shelves
- Early access to new releases
- Ad-free experience

### Author Monetization (optional phase 2)
- Authors can mark books as “Premium only” and earn a revenue share
- Tip jar per chapter
- Patreon-style subscription from readers to authors

---

## 6. Technical Architecture (High Level)

- **Frontend:** React.js with warm design system, smooth page transitions
- **Backend:** Node.js / Python (FastAPI) REST or GraphQL API
- **Database:** PostgreSQL for relational data, Redis for sessions and caching
- **Storage:** AWS S3 or similar for book files, covers, and audio
- **AI Layer:** OpenAI or Claude API for mood-based recommendations and TTS narration
- **Auth:** JWT + OAuth2 (Google, Apple)
- **Payments:** Stripe for subscription billing
- **Search:** Elasticsearch or Algolia for full-text book search

---

## 7. Development Phases

### Phase 1 — Foundation
- Auth, reader accounts, basic book browsing, text reading interface, free/premium split

### Phase 2 — Content Engine
- Author submission portal, chapter management, published catalog ingestion, audiobook player

### Phase 3 — Intelligence Layer
- AI recommendation module, reading stats dashboard, personalized library

### Phase 4 — Admin & Scale
- Full admin panel, moderation tools, analytics, author revenue tools

### Phase 5 — Polish & Community
- Social features (following authors, friend feeds), offline mode, mobile app (React Native)
