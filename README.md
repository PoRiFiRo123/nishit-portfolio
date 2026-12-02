# nishitrk.tech

Nishit Kirani's portfolio, built as the TFT dashboard of his TVS Apache RTX: an ignition sweep and a cursor-driven throttle in the hero, four ride modes that recolour the site, a trip log page per project, a career route you ride by scrolling, a diagnostics console and a Bluetooth-pairing contact form. Next.js, exported as a static site.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
```

## Edit the content

Everything the site says lives in `lib/data.ts`:

- `PROJECTS`: each project's ride mode, text, features, spec table, turn-by-turn steps and screenshots (files in `public/shots/`).
- `MODES`: the four ride modes and their colours.
- `CAREER`: the route, oldest first. Fill in `when` (for example `'Aug 2020 – Jul 2024'`) and the Boomi role.
- `SITE`: name, links and the contact form address.

## Contact form

Without a form address, the pairing form writes a message, copies it and sends visitors to LinkedIn.

To receive messages by email, create a free form on a service such as Formspree or Web3Forms, then add its address on Vercel as an environment variable:

```
NEXT_PUBLIC_FORM_ENDPOINT=https://formspree.io/f/your-form-id
```

The form posts JSON with `name`, `email`, `need` and `message`.

## Deploy on Vercel

Import the repository on Vercel (framework: Next.js; no settings to change), add the environment variable above, then add the domain `nishitrk.tech` under Project → Domains.

## Motion

GSAP with ScrollTrigger drives the scroll scenes and Lenis smooths the scroll. Every animation is turned down for visitors whose system asks for reduced motion.
