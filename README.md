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
| Dark mode | Off by default for everyone; only the toggle in the header turns it on |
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
| Host | Cloudflare Workers static assets — Worker `zanemedicos-site` |
| Domain | `zanemedicos.alienweb.in`, a Workers **custom domain** |
| DNS | Cloudflare, `alienweb.in` zone — record created and owned by the custom domain |
| HTTPS | Cloudflare edge certificate, issued automatically |
| Source of truth | this GitHub repo |

### Deploying a change

```bash
wrangler deploy
```

Run it from the project folder. It uploads the whole folder minus everything
listed in `.assetsignore`, and takes a few seconds. Config lives in
`wrangler.toml`.

There is also `.github/workflows/deploy.yml`, which does the same thing on every
push to `main`. It stays dormant until you add a `CLOUDFLARE_API_TOKEN`
repository secret — instructions are in the file — so it will not produce failed
runs before then.

### About the DNS record

**Do not create a DNS record for `zanemedicos` by hand.** The Workers custom
domain already created it and manages it; a second record for the same hostname
will conflict. You can see it in the Cloudflare dashboard under
**alienweb.in → DNS**, and under **Workers & Pages → zanemedicos-site → Settings
→ Domains & Routes**.

The certificate is Cloudflare's own, renewed automatically. No SSL/TLS mode
needs changing, and none of the Flexible/Full/Full-strict caveats that apply to
proxying a third-party origin apply here — Cloudflare is both the CDN and the
origin.

### GitHub Pages

The repo still has Pages enabled at
`https://sayedaminul01.github.io/zanemedicos/` as a spare. It is **not** what
serves the custom domain, and the `CNAME` file has been removed so it no longer
claims `zanemedicos.alienweb.in`. Ignore it, or turn it off in the repo
settings — it does no harm either way.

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
