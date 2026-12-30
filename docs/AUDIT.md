# Website audit: www.leviosa.is

The evidence below was captured on 29 Dec 2026 from the live site's HTML, its CSS and the HTTP responses (`curl -sIL`). Quotes are verbatim. Anything marked *unverified* could not be confirmed. No forms were submitted.

## 1. Usability and design problems

| # | Finding | Evidence |
|---|---|---|
| U1 | **Staff login points to a staging server.** "Login" appears only in the footer, and it goes to a host named *staging*. During the audit it did not respond (connection timed out or was refused). | `<a href="https://mss-staging.leviosa.is/login">Login</a>` in the footer of every page |
| U2 | **Patients have no way in.** The homepage says clinics can "allow patients to schedule appointments via the Clinics' Patient Portal". But the live patient portal is not linked anywhere on the site. | https://portal.leviosa.is redirects (302) to `/login`, which returns 200 with `<title>Leviosa - Sjúklingagátt</title>` |
| U3 | **The hero's second action sends visitors to YouTube** (opens in a new tab) instead of showing the product on the page. | `<a class="button-link" href="https://youtu.be/1Oe3mCDBcSY" target="_blank">Video</a>` |
| U4 | **The demo form gives weak feedback.** No field has `required`. The submit button stays disabled until JavaScript decides the form is valid, with no message explaining why. "Message" is a single-line input. There is no privacy or consent text. The form posts straight to Google Forms with `mode:"no-cors"`, so what the user sees after submitting (success or error) is *unverified*. | https://www.leviosa.is/book-demo: `<button disabled="" type="submit">Send message</button>` |
| U5 | **The 404 page is blank.** It has no `<title>` and no message, only the header and footer. | https://www.leviosa.is/nonexistent-xyz |
| U6 | **Text is large but hard to scan.** Headings are 60–70px with 2–4 short words of body copy per feature. Most of the 6,600px-tall page is illustration and whitespace, and the content that helps someone choose a system (calendar, invoicing, insurer claims) never appears. | Live CSS: `.section-intro h1{font-size:70px}` and `.key-features… h2{font-size:60px}` |

## 2. Information architecture and navigation

- **The navigation is about the company, not the product.** The header has only three items: "Our Story", "The Team" and "Book a Demo". There is no product, pricing, integrations, security or support page. Visitors cannot learn what the product does except from the home page.
- **Existing users are mixed in with buyers.** There's no separation between people evaluating Leviosa (buyers) and people who already use it (clinic staff, patients). Their entry points are either buried in the footer or missing.
- **Pages that exist but can't be reached.** The terms page (`/legal/terms-of-use/is`) and privacy page (`/legal/personal-data-protection/is`) return 200 but aren't linked from the marketing site. `/sitemap.xml` is an unfilled template: `<!-- <loc>{ <!--todo: here website link--> }</loc>-->`.
- **No English/Icelandic structure.** `/is`, `/en`, `/privacy`, `/contact`, `/pricing` and `/login` all return 404.

## 3. Missing or unclear user journeys

| Audience | Journey today | Gap |
|---|---|---|
| **Clinic manager or secretary** (the real decision-makers, per Sales) | Home → "Book a Demo" | Calendar, invoicing and claims to Sjúkratryggingar aren't mentioned anywhere. There's no help with switching systems, even though digital records became mandatory in Dec 2026. |
| **Clinician** | Home → generic feature list | Speed, templates, keyboard use and e-prescriptions aren't explained. |
| **Clinic staff logging in** | Footer → staging URL | No help finding the clinic-specific address (`clinicname.leviosa.is`). |
| **Patient** | None | No portal link, no booking guidance, and no explanation that Leviosa is the software vendor rather than the clinic. This explains the weekly support emails. |

## 4. Content and communication gaps

- **Everything is in English.** Every page has `<html lang="en">`, and `?lang=is` returns the identical page. Icelandic is the primary language for the market.
- **Copy errors:** `<h3>400 healthcare workeres</h3>`. A video card says "Read Article". An English-language item is prefixed "IN ICELANDIC:".
- **Outdated signals:** the footer says `Leviosa 2024©` while the legal pages say *Síðast uppfært: 01.03.2026*. The newest press item is from 2024.
- **Inconsistent team information:** the homepage says "Matthias co-founded Leviosa", but `/team` lists three people and he isn't one of them.
- **Unexplained logos:** five footer logos (Startup Reykjavík, Rannís, Technology Development Fund, Landspítali, Heilbrigðisstofnun Suðurlands), labelled "Company 1" to "Company 5" in their alt text, with no heading, names or links, so neither screen-reader users nor sighted visitors learn why they're there.
- **Shared metadata:** all pages use the same meta description. There are no `og:`, `canonical` or `hreflang` tags.

## 5. Accessibility and performance

- No skip link. The logo link is an empty `<div>` with only an `aria-label`. The menu button gets its name from an image ("menu-btn") and has no `aria-expanded`.
- The header logo is a Lottie animation that loops forever (`play`, `loop`) with no way to pause it and no `prefers-reduced-motion` check. That fails WCAG 2.2.2 (Pause, Stop, Hide).
- Alt text is generic or wrong. For example, "first-interaction-image" is reused for six different illustrations, and "key feature icon" appears six times.
- The homepage loads 86 `<img>` tags, about 276 KB of JavaScript (compressed), 4 font files (about 221 KB) and a 477 KB founders photo (with the fallback requesting w=3840). Google Analytics loads with no consent handling.

## 6. Recommended priorities

1. **Fix the paths for existing users first.** These are cheap to fix and generate support load: clear routes to staff login (finding your clinic's address), the patient portal and booking, plus a patient page. → built: `AudienceRouter`, `LoginDialog`, footer Innskráning column, `/patients`
2. **Make Icelandic the default, with English second**, using proper `lang` attributes. → built: `LanguageProvider`, `src/data/{is,en}`
3. **Speak to the buyer:** calendar, invoicing and claims first, the Dec 2026 requirement as the reason to act now, and connections to the national systems as the trust signal. → built: `RolesSection`, `MandateSection`, `IntegrationsSection`
4. **A demo request that qualifies leads and never loses input.** → built: `/book-demo`
5. **Keep the brand and fix the basics:** keep the identity people recognise (purple, Le Monde/Mark Pro, scribbles, line-art) and fix accessibility, metadata, copy and page weight. → partly built; see the README for limitations.
