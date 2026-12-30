# Information architecture

## Who visits, and why

| Audience | Main goal | Priority | Where they're served |
|---|---|---|---|
| Clinic managers and secretaries | Judge whether Leviosa handles booking, invoicing and insurer claims, and how hard switching would be | **1 (buyers)** | Home → Fyrir hverja (default tab), Skipta um kerfi, Bóka kynningu |
| Physicians and psychologists | Judge speed, documentation and prescriptions | 2 (influencers) | Home → "Læknar og sálfræðingar" tab, Lausnin |
| Existing clinic staff | Log in to their clinic | 3 (existing users) | Home router card, footer or chat → Innskráning starfsfólks (clinic address finder) |
| Patients | Book, log in to the portal, find invoices | 3 (existing users) | "Fyrir sjúklinga" in the header → the `/patients` page (Mínar síður, Bóka tíma), plus the router card and footer |

**Why buyers come first:** the marketing site's job is to win clinics that are choosing a new system now that digital records are mandatory (Dec 2026). Existing users don't need persuading; they need a fast way out of the marketing content. So they get a router card under the hero, a patients link in the main nav and login links in the footer on every page, and the rest of the page is free to sell.

## What influences the purchase decision

The page order follows the order of a buyer's questions:

1. **Does it fit our daily work?** Calendar, invoicing, Sjúkratryggingar claims, check-in kiosk. On the home page `#solution` (Lausnin) walks through all nine workflows as one patient visit, from booking to follow-up. Its "Skoða sem" (Show me as) filter lets each role see its own steps (reception: booking, check-in, invoicing, reminders; clinicians: questionnaires, documentation, prescriptions and requests, colleague messages, follow-ups).
2. **Does it connect to the national systems?** Sjúkratryggingar Íslands, Þjóðskrá, rafræn skilríki, national health services.
3. **How risky is switching?** Migration, training and support. Durations are shown as placeholders until confirmed.
4. **Who is behind it?** Founded by an emergency physician, plus press coverage, with the full story at `/our-story` and the people at `/team`.
5. **Pricing and security (not built).** These pages are in the sitemap but left as placeholders, because no verified information was available. Certifications would only be shown once confirmed.

## Navigation model

```
┌ Header ─ Logo · Lausnin · Fyrir hverja · Skipta um kerfi · Fyrir sjúklinga · Um okkur (/our-story) · IS|EN · [Bóka kynningu]
├ Page content
└ Footer ─ mission · partner logos (Stuðningur og samstarf) · newsletter · Lausnin | Innskráning | Leviosa | Hafðu samband
```

- **Always one click away:** Bóka kynningu and the IS|EN toggle in the header (on phones the toggle is in the menu panel). Staff login and the patient portal are in the footer on every page, the router card on the home page and the chat.
- **Chat assistant** (bottom-right button, every page): for buyers who would rather ask than scroll. It answers common questions from the site's approved content and links to the right section or page (`/#solution`, `/#switching`, `/book-demo` …), so it works as a shortcut into the IA, not a replacement for it.
- **Staff login** is a dialog rather than a page. Clinic addresses are per-clinic (`clinicname.leviosa.is`), so the dialog asks for the clinic name, remembers it, and redirects.

## Proposed sitemap

✅ = built in this prototype · ◻ = proposed

```
/                                  ✅ Forsíða (home)
├── /solution                      ◻ Product overview      (home #solution for now: the nine-workflow journey)
│   ├── /solution/calendar         ◻ Calendar & online booking
│   ├── /solution/questionnaires   ◻ Pre-visit questionnaires
│   ├── /solution/records          ◻ Clinical documentation, prescriptions, requests, colleague communication
│   ├── /solution/automation       ◻ Reminders, prescription requests, follow-ups
│   ├── /solution/invoicing        ◻ Invoicing & Sjúkratryggingar claims
│   ├── /solution/patient-portal   ◻ Patient portal
│   ├── /solution/check-in         ◻ Check-in kiosk
│   └── /solution/integrations     ◻ Integrations           (home #integrations for now)
├── /roles                         ◻ Roles                  (home #roles section for now)
│   ├── /managers  /reception  /physicians  /psychologists
├── /switching                     ◻ Switching & onboarding (home #switching for now)
├── /pricing                       ◻ Pricing & plans        (needs business input)
├── /security                      ◻ Security & privacy     (only verified certifications)
├── /patients                      ✅ For patients: portal login, who to ask, FAQ
├── /book-demo                     ✅ Request a demo (multi-step)
├── /our-story                     ✅ Our story (copied from leviosa.is/story, which is /story on the live site)
├── /team                          ✅ The team (copied from leviosa.is/team)
├── /media                         ◻ Press coverage         (home #media for now)
├── /help                          ◻ Help centre for clinic users
├── /contact                       ◻ Contact
├── /privacy  /terms  /accessibility   ◻ Legal & accessibility statement
├── /design-system                 ✅ Design system (internal)
└── /en/…                          ◻ English version of every route (today: language toggle, same URL)
```

Each journey step on the home page (`#journey-booking` … `#journey-followup`) is the seed of one `/solution/*` page and would link to it once that page exists.

Route slugs, anchors and other internal identifiers are English. Only the visible content is translated (Icelandic first, English second). Routes that aren't built show a "not part of the prototype" page instead of a blank 404 (`src/pages/NotFoundPage.tsx`).

## Why the additional page is `/patients`

- **Most direct fix for a reported problem.** Support gets weekly emails from patients, and the live site has no patient path at all, even though a live portal exists (`portal.leviosa.is`).
- **It's where three entry points lead.** The header nav ("Fyrir sjúklinga"), the home router card and the footer all link here, so the IA doesn't work without it.
- **Lower value right now:**
  - A product or role page would largely repeat what the home page's roles section already says.
  - A pricing page would mean inventing numbers.
