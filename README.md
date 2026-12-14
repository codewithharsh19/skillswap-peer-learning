# SkillSwap — Peer Skill Exchange & Time-Credit Platform

**Tagline:** *Teach One Hour. Learn One Hour.*  
**Student Name:** Harsh Vishwakarma  
**College Roll Number:** 2601070033  

---

## Project Overview

SkillSwap is a full-featured peer-to-peer skill exchange and time-credit web application built for students. Instead of money, learners spend time credits to book 1-on-1 sessions from peer mentors. Credits are held in escrow upon booking, transferred to the mentor only after verified completion past the session start time, and governed by a transparent signed ledger.

---

## Implemented Modules & Features

1. **Landing Page**
   - SkillSwap branding, tagline, 3-step workflow, featured live offers, live platform statistics, benefits of time-credit learning, and visible student project attribution (**Harsh Vishwakarma · Roll Number: 2601070033**).
2. **Dashboard**
   - Member-specific KPIs (current credit balance, held credits, upcoming sessions, completed sessions, skills offered/learned), recent ledger activity, personalized skill recommendations based on booking history, and Top Mentors Leaderboard.
3. **Module A — Skill Marketplace**
   - 13 realistic peer skill offers across 7 categories (`Programming`, `Design`, `Communication`, `Languages`, `Academics`, `Productivity`, `Creative Skills`).
   - Simultaneous case-insensitive search (title & mentor), category filter, level filter, and sorting (credit cost asc/desc, rating asc/desc).
   - Clear **Fully Booked** badge & disabled booking when 0 slots remain, plus self-booking protection.
4. **Module B — Credit Wallet**
   - Ledger-derived balance (`Initial Credit` + signed transactions), earned/spent/held totals, transaction history table, CSV export, and live **System Credit Integrity Audit** verifying credit conservation (`Initial Credits == Member Balances + Held Credits + Platform Forfeited Reserve`).
5. **Module C — Session Booking & Validations**
   - Atomic booking workflow enforcing all 5 validation rules:
     1. Insufficient credits check
     2. Unavailable / occupied / past slot check
     3. Maximum 3 active bookings limit
     4. Exact start/end time overlap detection across durations
     5. Self-booking rejection
6. **Module D — My Sessions**
   - Tabs for `Upcoming`, `Completed`, `Cancelled`, and `All Sessions`, plus a List/Calendar view toggle.
   - Time-aware cancellation refunds: full refund `>= 2 hours` before start; `floor(cost / 2)` partial refund `< 2 hours` before start with non-refundable remainder logged to platform reserve (never paid to mentor).
   - One-time 1–5 star rating per completed booking that immediately updates the offer's average rating.
7. **Module E — Mentor Desk**
   - Create new skill offers with validation and dynamic future time-slot builder.
   - Chronological mentor booking table with start-time-gated session completion and one-time credit transfer.

---

## Technology Stack

- **Frontend:** React 19 + Vite (JavaScript)
- **Icons:** Lucide React
- **Styling:** Custom CSS3 design system (`theme.css`, `layout.css`, `components.css`) with responsive layout & Dark Mode
- **Persistence:** Browser `localStorage` (`skillswap_app_state_v1`) managed via centralized service layer (`src/services/storageService.js` & `src/services/skillSwapService.js`)
- **Deployment Target:** GitHub + Vercel (`vercel.json` SPA rewrites)

---

## Demo Members

| Member | Primary Skills | Starting Credits | Notes |
| --- | --- | --- | --- |
| Harsh Vishwakarma | Python, Web Development, React | 10 | Has 1 seeded past `Booked` session (`BK-1001`) ready to complete in Mentor Desk |
| Priya Sharma | Figma, UI/UX Design | 10 | Ready for immediate booking tests |
| Rahul Verma | English, Communication | 10 initial (6 current) | Holds seeded bookings `BK-1001` (past) & `BK-1002` (upcoming on `off-13`) |
| Aman Gupta | Java, Data Structures | 10 | Owns `off-13` (starts Fully Booked) |

---

## Local Setup & Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run automated centralized service & validation tests (all 20 scenarios)
npm run test:logic

# Create production build
npm run build
```

---

## Known Limitations (Demo Scope)

- Uses browser `localStorage` as a client-side demo persistence layer instead of a remote database or server-side authentication. Clearing browser storage resets state unless re-seeded.
- Member switching uses a demo selector dropdown rather than password-based authentication, as specified for rapid evaluation.
