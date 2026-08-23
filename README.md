# Zane Medicos & Dental Clinic

Website for **Zane Medicos & Dental Clinic**, Kayakuchi (Barpeta, Assam).

**Live:** https://zanemedicos.alienweb.in

A static, installable web app — no build step, no server, no database. Appointment
requests and medicine orders are handed straight to WhatsApp on the patient's own
phone, pre-filled and ready to send.

---

## What's in it

| Feature | Notes |
|---|---|
| Appointment booking | Service, date, time slot, name, age, sex, contact no. → pre-filled WhatsApp message |
| Medicine order form | Name, phone, address, medicines → pre-filled WhatsApp message |
| Live time slots | Generated from the opening hours in `assets/js/config.js`; past slots for today are hidden |
| Open / closed badge | Shows "Open now" or when the clinic next opens |
| Dental services | All 8 treatments |
| Psychiatry | Dr. Angshuman Kalita, MBBS MD, with a crisis-helpline note |
| Medicine delivery | 5 km radius from Kayakuchi Bazar, within 2 hours |
| Map + directions | Google Maps embed, no API key needed |
| PWA | Installable to a phone home screen, works offline |
| Dark mode | Follows the phone's setting, with a manual toggle |
| SEO | Meta + Open Graph tags, `MedicalClinic`/`Dentist` structured data, sitemap, robots |
| Accessibility | Keyboard navigable, labelled inputs, skip link, honours reduced-motion |

---

## Editing the site

### Phone number, email, address, hours, delivery radius

**Everything the clinic normally changes lives in one file: [`assets/js/config.js`](assets/js/config.js).**
Edit it, commit, push — the live site updates in about a minute.

```js
whatsapp: '916305551478',        // appointments are sent HERE (digits only, no +)
phoneDisplay: '+91 63055 51478',
email: 'zanemedicos@gmail.com',
```

Opening hours drive both the hours table and the bookable time slots.
`0` = Sunday … `6` = Saturday. An empty array `[]` means closed that day:

```js
hours: {
  0: [{ from: '10:00', to: '13:00' }],                              // Sunday
  1: [{ from: '09:00', to: '14:00' }, { from: '16:00', to: '20:00' }] // Monday
  // ...
}
```

> **⚠️ Check these first.** The opening hours currently in `config.js` are a
> sensible default (Mon–Sat 9–2 & 4–8, Sun 10–1) — they were **not** supplied by
> the clinic. Set them to your real hours before sharing the site. They also
> appear in two other places that must be kept in step:
> the `openingHoursSpecification` block at the bottom of `index.html`
> (structured data for Google) and the Google Business Profile, if you have one.

### Text, services, doctors

Edit `index.html` directly. It is plain, commented HTML — each section is marked
with a banner comment (`<!-- ==== DENTAL ==== -->` and so on).

### Logo and icons

`logo.png` in the repo root is the original artwork. Every icon in
`assets/img/` was generated from it. To regenerate after a logo change, the
badge circle in the source image is detected at centre `(1603, 1585)` radius
`1115` — see the git history for the generation script.

### Service illustrations

`assets/img/svc/*.svg` are the illustrations on the three department cards and
the eight dental service cards. They are **AI-generated vector artwork**, and
each file carries a C2PA provenance manifest recording that — please leave that
metadata in place. They are drawn on a white field, which is why the cards use
`object-fit: contain` on a white tile: the letterboxing is invisible.

To swap one out, drop a replacement at the same path. Roughly square artwork
suits the service tiles; 4:3 suits the department banners.

---

## Running it locally

Any static file server works. It must be served over `http://`, not opened as a
`file://` path, because the site uses absolute paths and a service worker.

```bash
npx serve .
```

---

## How it is deployed

| | |
|---|---|
| Host | GitHub Pages, from the `main` branch, root folder |
| Domain | `zanemedicos.alienweb.in` — set in the `CNAME` file |
| DNS | Cloudflare, on the `alienweb.in` zone |
| HTTPS | Cloudflare edge certificate (proxied), same as `computer.alienweb.in` |

Push to `main` and GitHub Pages redeploys automatically.

`.nojekyll` is present so GitHub serves the files as-is rather than running them
through Jekyll.

### The DNS record

```
Type:    CNAME
Name:    zanemedicos
Target:  sayedaminul01.github.io
Proxy:   Proxied (orange cloud)
TTL:     Auto
```

### Cloudflare SSL settings

With the orange cloud on, **Cloudflare** issues the certificate visitors see, and
GitHub never gets to issue one of its own. Two settings have to be right:

| Setting | Value | Why |
|---|---|---|
| SSL/TLS → Overview | **Full** | Cloudflare talks to GitHub over HTTPS |
| SSL/TLS → Edge Certificates → Always Use HTTPS | **On** | sends `http://` visitors to `https://` |

> **Do not use "Flexible".** Flexible makes Cloudflare fetch the origin over plain
> HTTP, GitHub Pages answers with a redirect to HTTPS, and Cloudflare follows it
> back to itself — an infinite redirect loop, and the site stops loading. **Full**
> is the correct mode here.
>
> **Full (strict)** will *not* work while proxied either: it requires the origin
> certificate to match `zanemedicos.alienweb.in`, and GitHub can only issue that
> certificate if it can validate the domain — which the proxy prevents. Full
> (strict) is only an option if you first run grey-cloud long enough for GitHub to
> issue its certificate, then switch the proxy on.

GitHub's own **Enforce HTTPS** checkbox stays greyed out while the record is
proxied. That is expected, not a fault — Cloudflare is terminating TLS instead.

---

## Notes

- No patient data is stored anywhere. The forms build a WhatsApp message on the
  patient's own device — nothing is posted to this site or to any third party.
- The site is informational and is not a substitute for medical advice; the
  footer says so, and the psychiatry section carries the national
  Tele-MANAS helpline (14416) and emergency number (112). Please verify both
  numbers are still current before relying on them.
- The service worker uses network-first for the clinic's own files, so an edit
  to `config.js` shows up straight away. Nothing needs to be version-bumped.
