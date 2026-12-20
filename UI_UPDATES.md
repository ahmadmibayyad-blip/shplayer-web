# SH Player Web: UI Revamp

Screenshots are in `docs/screenshots/` (`before-*` and `after-*`).

## Design system
- A dark theme throughout, built on the existing brand colors (sky blue `#0EA5E9` → orange `#FF7A18`) and the Inter font, with IBM Plex Sans Arabic in Arabic mode.
- Shared Tailwind component classes in `src/index.css`: `.btn-primary`, `.btn-secondary`, `.card`, `.input`, `.chip`, `.eyebrow` and `.prose-dark`.
- Shared React primitives in `src/components/ui/`: `Modal`, `PageHeader`, `Notice`, `ErrorAlert`, `Spinner`, `PlaylistForm` and `ContentPage`.
- A `useLang()` hook (`src/hooks/useLang.js`) that falls back to English when a translation key is missing.
- Fully RTL-aware: logical spacing (`ps-`/`pe-`/`start-`/`end-`) and mirrored arrows.
- Removed: Font Awesome (CSS is about 50% smaller), the flowbite script tag (it pointed at `node_modules`, so it broke in production) and all per-component `.module.css` files.

## Public site
- **Navbar**: transparent over the hero, turns to frosted glass on scroll, pill navigation, a language menu with flags, a Login/Dashboard button and an animated mobile menu.
- **Hero**: large headline with gradient text and the login card beside it.
- **Login**: MAC/device-key fields with icons plus a **CAPTCHA step** (see below).
- New **feature grid**, a framed **TV showcase** and a **device-logo marquee** with faded edges that pauses on hover.
- **About / mobile app**: redesigned in two-column layouts.
- **FAQ**: accessible accordion with loading skeletons.
- **Contact**: split layout with a WhatsApp button. The form now opens WhatsApp with the message pre-filled; before, it only reloaded the page.
- **Footer**, **Terms/Privacy** (shared CMS page with loading skeleton) and a new **404 page**.

## Dashboard
- Sticky sidebar showing the device's MAC, active-state highlight and logout. On mobile it becomes a slide-in drawer.
- **Playlists**: search with a result count, icons for protected and unprotected playlists, an empty state, a password-unlock dialog and a **delete confirmation** (deleting used to be instant).
- **Add/Edit playlist**: one shared form with a toggle-switch "protected" panel.
- **Switch MAC**: "current → new" layout. Success and error now show toasts.
- **Parent PIN**: show/hide toggle. Toasts replace `alert()`.
- **Account details**: plan card with an active/inactive badge, a 12-month progress bar showing days remaining, and a renew button within 30 days of expiry.

## Login CAPTCHA
`src/components/Captcha/Captcha.jsx`
- **Default**: a built-in image CAPTCHA. It draws 5 distorted characters on a canvas (lookalikes such as 0/O and 1/I are excluded) and has a refresh button. The answer is not case-sensitive. A wrong answer generates a new code, and so does a failed login.
- Links from the TV (`?macAddress=…&deviceKey=…`) still fill in the fields, but **no longer log in automatically**. The user must pass the CAPTCHA first.
- **Optional**: set `VITE_TURNSTILE_SITE_KEY` (see `.env.example`) to use Cloudflare Turnstile instead. The login request then also sends `captchaToken`.
- Important: the built-in CAPTCHA runs only in the browser. It stops casual bots using the form but does not stop anyone calling `/user/login` directly. For real protection, use Turnstile and verify `captchaToken` on the backend.

## Annual (1-year) subscription
- The pricing card shows an **"Annual · 12 months"** badge, **"$X / year"**, "1-year subscription · One payment covers 12 months", and a feature list ending with "Valid for 12 months, no automatic renewal".
- The button reads **"Activate for 1 year · $X"**.
- A side panel explains the annual terms and summarizes Plan / Validity / Renewal.
- The checkout dialog is titled **"Annual subscription checkout"**. It shows an order summary (Annual (1 year), 12 months, manual renewal, total "$X / year"), repeats the annual explanation and has a **"Pay $X for 1 year"** button.
- Account details show the plan as **"Annual (1 year)"**.
- Everything is translated into Arabic.

## Unchanged
All backend endpoints, request bodies, auth headers and routes are the same.
