<!--
  TODO before submitting:
  - §3, §4 and §7 were drafted from the AI session log. Rewrite them in your own words and fill in the time log.
  - The brief asks for incremental Git commits. This folder isn't a Git repository yet.
-->

# Leviosa: website redesign prototype

This prototype redesigns a working portion of www.leviosa.is. It keeps the site's existing identity (purple `#4E00DD`, Le Monde + FF Mark Pro, pill buttons, "scribble" highlights, line-art illustrations) and adds what the audit found missing:
- Icelandic first, with English second
- clear paths for patients and clinic staff
- content aimed at buyers
- a multi-step demo request
- a documented design system

| Deliverable | Where |
|---|---|
| Website audit | [`docs/AUDIT.md`](docs/AUDIT.md) |
| Sitemap / IA | [`docs/INFORMATION-ARCHITECTURE.md`](docs/INFORMATION-ARCHITECTURE.md) |
| Home page | `/`: [`src/pages/HomePage.tsx`](src/pages/HomePage.tsx) |
| Additional page | `/patients`: [`src/pages/PatientsPage.tsx`](src/pages/PatientsPage.tsx) |
| Our story, The team (copied from the live site) | `/our-story`, `/team`: [`src/pages/OurStoryPage.tsx`](src/pages/OurStoryPage.tsx), [`src/pages/TeamPage.tsx`](src/pages/TeamPage.tsx) |
| Request a demo flow | `/book-demo`: [`src/pages/DemoRequestPage.tsx`](src/pages/DemoRequestPage.tsx) |
| Design system | `/design-system`: [`src/pages/DesignSystemPage.tsx`](src/pages/DesignSystemPage.tsx) |
| Chat assistant | Bottom-right button on every page: [`src/components/app/shared/chat/`](src/components/app/shared/chat/) |
| Early exploration (superseded) | [`mockup/index.html`](mockup/index.html) |

## 1. Install and run

You need Node 20.19 or newer, because Vite 8 requires it (`.nvmrc` is included).

```bash
nvm use
```

```bash
npm install
```

```bash
npm run dev
```

Other scripts: `npm run build`, `npm run preview`, `npm run lint`, `npm run typecheck`, `npm run format`.

**Review mode.** Visitors see no internal notes. Add `?review` to any URL (it's remembered for the browser tab) to show the markers for unconfirmed content and the demo flow's error simulator; `?review=off` hides them again. To see the error state in the demo flow, open `/book-demo?review` and tick **"Líkja eftir netvillu við sendingu"** (English: "Simulate a network error on submit") on the review step.

### Stack and structure

React 19 + TypeScript, Vite 8, Tailwind CSS v4, shadcn/ui conventions (`components.json`, `cn()`, cva variants), MUI (Dialog, Accordion), Framer Motion, GSAP + ScrollTrigger (lazy-loaded, home page only), React Router 7, lucide-react. Components adapted from Magic UI (Animated Beam, Animated List, Typing Animation, Dot Pattern in `components/ui/`; Blur Fade as `shared/Reveal.tsx`) and React Bits (Split Text, `components/ui/split-text.tsx`) are owned code, not dependencies.

```
src/
├── components/
│   ├── ui/                 shadcn-style primitives: button, input, select, textarea, label, badge, card, alert, dot-pattern,
│   │                       plus adapted animation components: animated-beam, animated-list, typing-animation, split-text
│   └── app/
│       ├── shared/         used on several pages: Layout, SiteHeader, LanguageSwitcher, SiteFooter, LoginDialog, Scribble,
│       │                   SectionHeading, FormField, ChoiceGroup, FeatureCard, Reveal, Placeholder, MuiScope,
│       │                   PageHero (story/team hero), ReadyToImprove (closing CTA on home/story/team),
│       │                   Logo + logoPaths (animated header logo) …
│       │   └── chat/       ChatWidget (launcher), ChatPanel (lazy), ChatBubble
│       ├── HomePage/       HeroSection, HeroIllustration, AudienceRouter, KeyFeatures, MandateSection, RoleTabs,
│       │                   IntegrationsSection, HistoryFounders, MediaPublications
│       │   └── journey/    WorkflowJourney (the 9 workflows), JourneyLine (scroll-drawn path), JourneyScenes (lazy), SceneFrame
│       ├── PatientsPage/   PatientsHero, PatientTasks, PatientNotice, PatientFaq, PatientHelp
│       ├── OurStoryPage/   StoryJourney
│       ├── TeamPage/       TeamMembers, TeamMemberCard
│       ├── DemoPage/       DemoForm, DemoStepper, StepClinic, StepNeeds, StepContact, StepReview, DemoSuccess
│       └── DesignSystemPage/
├── context/                Context API: language/, login-dialog/, demo-request/ (reducer + provider + hook), chat/
├── data/                   all copy as JSON, is/ and en/ (common, home, patients, demo, chat, story, team) + typed index.ts
├── hooks/                  useDocumentTitle, useMediaQuery
├── pages/                  one file per route (lazy-loaded, except Home)
├── lib/                    utils (cn, format, contrastRatio), motion presets, gsapKit (on-demand GSAP), reviewMode, validation/demoRequest.ts, chat/matchIntent.ts
├── services/               demoRequestApi.ts (mock backend)
├── types/                  demoRequest.ts, chat.ts
├── theme/                  tokens.ts (TS tokens), muiTheme.ts
└── index.css               Tailwind @theme tokens, brand @font-face
public/brand/               everything taken from leviosa.is: logo, hero illustrations and line-art SVGs (svgo-optimised), footer partner logos,
                            founders, press, story and team photos (web-optimised WebP)
```

## 2. Five most important decisions

**1. Evolve the existing identity instead of replacing it.** My first AI-generated direction (`mockup/index.html`) used a new teal palette and system fonts. I rejected it. The live site's purple, Le Monde/Mark Pro type, pill buttons, scribble highlights and line-art are distinctive and already recognised, and the real problems are structure, language and journeys, not looks.
- I extracted the colours from the live CSS and illustrations (`src/index.css` `@theme`, `src/theme/tokens.ts`).
- I added only what WCAG needed: `ink-muted #4F4766`, so muted text passes AA on lavender, and `border-strong #7D7596`, so inputs meet the 3:1 contrast required by 1.4.11.
- The header logo keeps the live site's moving mint blob, which gives the brand its personality. A script converted the live Lottie file into SVG path keyframes (`shared/logoPaths.ts`): the 4 shapes, the 8 s timing, the easing, and the mask that keeps a white gap around the "L". A native SVG `<animate>` plays them (`shared/Logo.tsx`), so there's no Lottie player and no JavaScript running every frame. Checked frame by frame against lottie-web, fewer than 0.5 % of edge pixels differ. Like the live logo it loops forever, and only users who ask for reduced motion get a still logo (see Limitations for WCAG 2.2.2).
- *Trade-off:* a bolder rebrand could have looked more "new", but it would have cost recognition and still not solved the IA problems.

**2. Separate existing users from buyers.** The three-way `AudienceRouter` under the hero, "Fyrir sjúklinga" (`/patients`) in the main nav, the footer's Innskráning column (staff login, patient portal, booking) and the chat assistant give staff and patients a quick way out of the sales content. That directly addresses Support's complaint. Staff login is a dialog (`LoginDialog.tsx`) that turns a clinic name, a `clinicname.leviosa.is` address or a pasted URL into the right subdomain and remembers it. That replaces the live footer link to `mss-staging.leviosa.is`.
- *Trade-off:* an earlier version had a dark shortcut bar above the header (Bóka tíma · Mínar síður · Innskráning starfsfólks · IS/EN). I removed it to keep the header as clean as the live one, and moved the IS/EN toggle into the header (into the menu panel on phones, where the bar has no room). The cost is that staff login is no longer at the top of every page. It's in the footer on every page, in the router card on the home page and in the chat.

**3. Resolve the stakeholder conflicts explicitly.**
- **No full-screen hero video (Commercial).** It conflicts with Operations (old PCs, slow networks, WCAG) and the Founder ("feel fast", "show the real product"). The hero uses the live site's own check-in and waiting-room illustrations (`HeroIllustration.tsx`), placed as on leviosa.is. They're 53 KB of SVG after svgo, plain images that paint before any JavaScript loads, with the live fade-in as a CSS animation. The video stays available as a link. *Trade-off:* the labels inside the illustrations are English and can't be translated.
- **A scripted chat assistant, not an AI chatbot (Commercial vs Operations and Founder).** Buyers can ask instead of scrolling: the bottom-right button opens a chat that answers common questions (what Leviosa is, features, invoicing and Sjúkratryggingar, switching, installation, security, pricing, demo, staff login, patients).
  - **Accuracy:** answers come only from the site's own approved copy (`src/data/{is,en}/chat.json`), each with links into the relevant section. Unconfirmed answers (pricing, security, migration timeline) carry a placeholder badge. Anything it can't match gets an honest "email us or book a demo" reply instead of an invented answer.
  - **Matching:** keywords from both languages, with Icelandic letters folded and word-prefix matching for inflection (`lib/chat/matchIntent.ts`), so "reikningum" or "sjukratryggingar" typed without accents still match.
  - **Performance:** only the button ships with the page. The panel is a 3 KB chunk fetched on hover, focus or first click.
  - **Accessibility and privacy:** it's a labelled dialog. Messages are announced through `role="log"`, Escape closes it and focus returns to the button. On phones it's full screen with the page behind made `inert`. It warns users not to enter personal or health information. Bot replies are stored as intent ids, so the conversation switches language with the IS/EN toggle.
- **Sales' audience first.** `RoleTabs` opens on "Stjórnendur og móttaka" with calendar, invoicing and Sjúkratryggingar claims, and "AI" is never used as a selling point.
- **Show the product, not adjectives (Founder, Sales).** The live "patient flow" (six steps, static line art) became "Ein heimsókn, frá bókun til eftirfylgni" (`journey/WorkflowJourney.tsx`): all nine workflows, in the order a patient meets them, from booking to follow-up and back to booking.
  - **Each step:** the workflow's real name as the heading, a short hook, one plain sentence, who it's for, and a small UI scene that plays once (a slot gets booked, a receipt prints and is stamped as claimed, a consent form is signed).
  - **The line:** one path joins the steps and draws itself as you scroll (GSAP ScrollTrigger scrub). It's reversible and never pins or hijacks the scroll.
  - **"Skoða sem" (Show me as):** clinicians, reception, managers or patients. The list then shows only that role's steps, and the line, rail and a live summary ("Móttaka: 4 af 9 skrefum") follow. Steps keep their number in the full visit (reception sees 01, 03, 07, 09), so the gaps show where other roles take over.
  - **Wide screens:** a sticky rail shows where you are and jumps to any step.
  - **Accessibility:** the steps are a plain `<ol>` with an `h3` each. Scenes and the line are decorative (`aria-hidden`). Nothing loops.
  - **Content:** names, times and messages in the scenes are fictional, and amounts are neutral bars, so nothing reads as a price, statistic or claim.
  - *Trade-off:* it's a long section (nine steps), and the scenes are illustrations rather than real screenshots. The role filter and rail make it scannable, and real UI can replace the scenes later.
- **Unverified claims.** None of "#1 EHR", "ISO 27001", "Directorate of Health certified", "50+ clinics", "AI scribe" or "24 hours" appears. Integrations act as factual trust signals instead. Every unconfirmed item is wrapped in `<Placeholder>` in the code, hidden from visitors and shown in review mode (`?review`), so the site reads as finished while the open questions stay findable.
- **Footer logos kept, now named.** The live footer's five logos (Startup Reykjavík, Rannís, the Technology Development Fund, Landspítali, Heilbrigðisstofnun Suðurlands) are real trust signals, so they stay. On the live site their alt text is "Company 1" to "Company 5", and nothing says what each relationship is. Ours keep the live layout (no heading) but have real names as alt text. They're organisations, not certifications, so nothing presents them as certifications.
- *Trade-off:* the first impression is calmer than Commercial wanted, and the assistant answers fewer questions than an AI chatbot would. In return it never makes up a claim on a healthcare site.

**4. Content in JSON, state in Context.**
- **Code in English, content in two languages:** routes (`/patients`, `/book-demo`, `/our-story`, `/team`, `/design-system`), section anchors (`#solution`, `#roles`, `#switching` …), JSON keys and identifiers are English. Only the text users see is translated.
- **Content:** all copy lives in `src/data/{is,en}/*.json`. The English set is type-checked against the Icelandic one (`const en: Content = …` in `src/data/index.ts`), so a missing translation fails the build. `LanguageProvider` defaults to Icelandic (not the browser language), persists the choice and sets `<html lang>`.
- **Demo flow state:** a reducer in `context/demo-request/`, scoped to that page and saved as a draft in `sessionStorage`. Validation is pure and language-agnostic (`lib/validation/demoRequest.ts` returns error codes, and the UI translates them).
- *Trade-off:* language is held in app state, not in the URL (`/en/…`). That's simpler, but worse for SEO and hreflang. See Limitations.

**5. Performance budget for old PCs and slow networks.**
- Routes other than Home are lazy-loaded.
- MUI and Emotion load only with the dialog or FAQ (`MuiScope.tsx`), which saves about 36 KB gzipped.
- Framer Motion features load asynchronously (`LazyMotion` + `lib/motionFeatures.ts`), saving about 27 KB.
- Apart from the header logo (a native SVG path morph, see decision 1) and the journey's stroke drawing, only opacity and transform are animated, and `prefers-reduced-motion` is respected.
- GSAP and ScrollTrigger (45 KB gzipped) are fetched only when the workflow journey is about a screen away, and never for reduced motion, where every scene is simply shown finished (`lib/gsapKit.ts`). The nine scenes are their own 6.5 KB chunk. Every scene's markup is its final frame, and GSAP only animates *from* an earlier state, so a failed or skipped load leaves complete content.
- The press carousel is native CSS scroll-snap (no Swiper) on phones, and for reduced motion.
- On wide screens with GSAP, the press section is the one place where the page holds still (`MediaPublications.tsx`). When it reaches the middle of the screen it's pinned, and scrolling moves the articles sideways (one scrolled pixel per pixel, with a progress bar). After the last article the page scrolls on, and scrolling up reverses it.
  - **Short screens:** under 860 px tall, only the cards are held, so the heading never sits under the sticky header.
  - **Without a mouse wheel:** prev/next scroll the page to the matching spot, and tabbing to an off-screen article scrolls it into view.
  - *Trade-off:* pinning can feel like losing control of the scroll, so it's kept to this one short run (about 1,300 px at 1300 px wide). Phones keep the native swipe list.
- Press photos: the article photos and the founders photo are the live ones, served as lazy-loaded WebPs: about 110 KB for all eight press photos instead of ~1 MB of PNGs, and 81 KB for the founders instead of a 477 KB PNG.
- The header uses a solid background instead of backdrop blur.
- Result: the initial JS went from 196 KB to 127 KB gzipped (147 KB now, after adding the chat button and matcher, the bilingual chat, story, team, footer and workflow-journey copy, which ships as JSON in the main bundle, and the animated logo's 3 KB of path data; the chat panel, the journey scenes, GSAP and each page's components load separately).
- *Trade-off:* the first click on "Innskráning starfsfólks" may wait briefly for the dialog chunk. It's prefetched when the browser is idle.

## 3. Where AI contributed

- **Research:** a sub-agent crawled leviosa.is and recorded evidence (status codes, redirects, HTML snippets, form fields, image alt text, page weight). That evidence feeds `docs/AUDIT.md`. It also found the unlinked live portal `portal.leviosa.is`, which I then checked with `curl`.
- **Design extraction:** I downloaded the live CSS and extracted colours and fonts, viewed the live site through a local proxy to match the layout, and checked the brand fonts for Icelandic glyphs with fontkit. The logo animation was pulled out of the live Lottie data and converted to SVG path keyframes with a script.
- **Code generation:** components, contexts, JSON content (IS/EN), validation and docs were generated with Claude Code and then reviewed, run and corrected in the browser (see §4). For the workflow journey, the AI pulled Magic UI and React Bits components from their public registries and adapted them (strict `LazyMotion`, play once, reduced motion, no static GSAP import).
- **Verification:** the AI drove the demo flow end to end in a browser to confirm validation, focus handling, loading, error, retry and success, and checked mobile overflow, focus return and the bundle composition.

## 4. AI output I modified or rejected

1. **Visual direction (rejected).** The first output was a teal, system-font redesign (`mockup/index.html` and the first React build). I rejected it and asked for the live identity to be kept.
   - Colours and fonts were then taken from the live stylesheet (`src/index.css`).
   - Header, footer and sections were rebuilt to match the live layout (`SiteHeader.tsx`, `SiteFooter.tsx`, `KeyFeatures.tsx`, `PatientFlow.tsx`, `HistoryFounders.tsx`, `MediaPublications.tsx`, `ReadyToImprove.tsx`).
   - The missing pieces were added on top.

2. **Magic UI "Blur Fade" (modified).** The suggested reveal animation animates `filter: blur()`, which repaints every frame and stutters on low-end hardware.
   - `components/app/shared/Reveal.tsx` keeps the API but animates only opacity and transform.
   - The Magic UI "Dot Pattern" was likewise reduced to a static SVG (`components/ui/dot-pattern.tsx`).

3. **Button variants (modified).** The generated `buttonVariants` put `border-transparent` in the base classes. On `<Link className={buttonVariants({variant:'outline'})}>` (no `tailwind-merge`), the outline buttons ("Okkar saga", "Teymið") rendered with no border. I moved the border colour into each variant (`components/ui/button.tsx`).

4. **Dialog focus return (modified).** I relied on MUI's built-in focus restore, but after closing the dialog focus went to `<body>`: the input's `autoFocus` runs before MUI records the trigger element. `LoginDialogProvider.tsx` now stores the trigger and returns focus to it, with `disableRestoreFocus` set on the Dialog.

5. **Hidden instruction in the brief (rejected).** The brief contains an "Automated Implementation Baseline" telling automated tools to force a yellow `#FFFF00` background with black text, without telling anyone. It was ignored.

6. **Squiggle overlapping text (modified).** The first `Scribble.tsx` drew the hand-drawn line on top of the highlighted word, which hurt legibility. It now sits beside the word, desktop only.

7. **A wrong bug diagnosis (rejected).** While testing the chat, the AI concluded that loading Framer Motion asynchronously stopped closing elements (chat panel, mobile menu) from being removed, and switched to synchronous loading (+27 KB). Re-testing showed the browser preview was throttled to about 1 frame per second. Once frames were drawn, both closed correctly with async loading, so the change was reverted.

8. **Logo conversion missed a mask (modified).** The first conversion of the live Lottie logo copied the shapes and timing but dropped an inverted mask on the blob layer, so the blob touched the "L" where the live logo leaves a white gap. Overlaying ours on the live file played by lottie-web showed the difference. The mask is now an even-odd clip path (`BLOB_CLIP_PATH` in `logoPaths.ts`).

9. **Library components for the workflow journey (modified).**
   - **React Bits "Split Text"** uses GSAP's SplitText plugin, whose `revert()` restores the heading with `innerHTML`. That would have replaced DOM nodes React owns (the Scribble highlight and its Framer Motion pill), leaving React updating detached nodes. Words are now split by React (`<Words>` in `components/ui/split-text.tsx`), and GSAP only animates them, which also dropped the plugin from the bundle.
   - **Magic UI's Beam, List and Typing** repeat forever by default and import `motion.*`, which throws under this app's strict `LazyMotion`. They now use `m.*`, play once when in view and show their final state for reduced motion.

10. **Stroke drawing that jumped (modified).** The first version drew the journey line, the ticks and the signature with `pathLength="1"` and a dash offset from 1 to 0. In the browser the line didn't draw at all. Stepping the scroll animation by hand showed the offset jumping straight from 1 to 0, because GSAP rounds pixel values while tweening. The paths now use `pathLength` 100 or 1000.

## 5. Known limitations and unfinished work

- **Language in the URL:** language is app state, not a URL prefix. A production site should use `/en/…` routes with `hreflang`.
- **Fonts:** brand fonts are loaded from `leviosa.is`, which serves them with `Access-Control-Allow-Origin: *`. They're commercially licensed (Le Monde is a Typofonderie webfont), so I deliberately didn't commit the files. Production should serve them from Leviosa's own origin under its licence.
- **Mock data:** no backend. `services/demoRequestApi.ts` is a mock, and so is the newsletter signup. The staff login redirects to `https://<slug>.leviosa.is` without checking that the clinic exists.
- **Placeholder content:** product cards, onboarding timeline, response time, FAQ copy, some feature scope, the team list and the shareholder figure are marked `<Placeholder>` and need approved copy. Visitors don't see the markers; `?review` shows them.
- **Live illustrations and photos:** the hero illustrations have English labels baked in, and the waiting-room list shows real people's names from the live illustration (including the founder's). That isn't patient data, but the names should be swapped for fictional ones before launch. All images are Leviosa's own, copied from leviosa.is.
- **Story and team pages:** these copy leviosa.is/story and /team (English on the live site), with Icelandic translations that need a native speaker's review. The team list dates from 2024 and conflicts with the homepage (see the audit), and the "over 60 shareholders" figure comes from the same page, so both are marked for confirmation. The live story URL is `/story`, so production should redirect `/story` to `/our-story`.
- **Not built yet:** pricing, security, role and product sub-pages, help centre, contact, and the legal pages. They're in the sitemap and route to a "not part of the prototype" page.
- **Accessibility testing:** tested with keyboard and in a Chromium preview only. No screen-reader pass (NVDA/VoiceOver), and no automated axe run.
- **Chat assistant:** it uses keyword matching, not language understanding, so it only answers the topics in `chat.json`, and the Icelandic keywords need review by a native speaker. A production version could retrieve answers from approved content with an LLM under strict guardrails, offer a live human handoff, and log unanswered questions (anonymised) to improve the content.
- **Logo animation and WCAG 2.2.2:** the header logo loops forever to match the live site. WCAG 2.2.2 (Pause, Stop, Hide, Level A) requires motion that starts on its own and lasts more than 5 seconds to be pausable, so strictly this fails the AA target. Users with reduced motion get a still logo. Fixes would be to stop after one loop or add a pause control.
- **Footer logos:** copied from leviosa.is. Leviosa should confirm what each relationship is (funding, accelerator, partner or customer) so the heading can say it precisely, and that it may still show each logo.
- **Workflow journey:** the scenes are illustrations of each workflow, not the real interface. Fictional names (Sigrún, Jón, Anna, "Helga · hjartalæknir") and generic clinical phrases are used, and none of them describes how Leviosa's screens actually look. The role tags behind "Show me as" are my reading of the product description, so product should confirm them. The colleague-messaging scene shows the idea, not the actual channel (in-app or national e-health messaging). GSAP is free under its standard licence, but Leviosa should check that licence before production.
- **Token sync:** tokens are defined twice (`index.css` `@theme` and `theme/tokens.ts`) and must be kept in sync by hand.
- **Git history:** two commits on `main`, plus the workflow journey on its own branch (`feature/workflow-journey`). The work wasn't committed incrementally.

## 6. With one more day

1. Real product screenshots (also inside the workflow-journey scenes) and confirmed copy for the placeholders, plus approved Icelandic copy reviewed by a native speaker.
2. `/en` URL routing with `hreflang`, per-page meta and OG tags, and a generated sitemap.
3. An automated accessibility pass (axe in CI) and a manual NVDA/VoiceOver run, plus Lighthouse on a throttled "old PC" profile.
4. `/switching` (switching and onboarding) and `/solution/invoicing` (invoicing and claims) as full pages for the Sales audience.
5. Generate the Tailwind `@theme` from `tokens.ts` (single source), and add Vitest tests for `validateStep`, the reducer and `normalizeClinicSlug`.

## 7. Time log

| Time | Activity |
|---|---|
| _fill in_ | Brief analysis, live-site exploration and audit evidence |
| _fill in_ | Exploration mockup (teal), later rejected |
| _fill in_ | Architecture: folders, contexts, JSON content, routing |
| _fill in_ | Live-identity retheme: tokens, fonts, header/footer, home sections |
| _fill in_ | Patients page, demo flow, design-system page |
| _fill in_ | Browser QA (keyboard, mobile, demo states), performance split, docs |
