# Amerinder Singh — Portfolio

Personal portfolio site built with React 19 and Vite. Three views: a welcome screen, a recruiter-facing story page, and a developer-facing terminal view.

Live at **[amerinder.dev](https://amerinder.dev)** *(coming soon)*

---

## Stack

- **React 19** + **Vite** — no router, view state managed in `App.jsx`
- **EmailJS** (`@emailjs/browser`) — contact form, no backend needed
- **Google Fonts** — Instrument Serif, Geist, Geist Mono
- Vanilla CSS with CSS custom properties — no UI library

---

## Views

| View | Description |
|------|-------------|
| **Welcome** | Full-screen canvas with animated orbs — choose recruiter or dev path |
| **Recruiter** | Story-format page: background, experience timeline, stack, contact form |
| **Dev** | Terminal-aesthetic page: git log, stack grid, README-style bio |

---

## Local dev

```bash
npm install
npm run dev       # localhost:5173
npm run build     # production build → dist/
npm run preview   # serve dist/ locally
```

---

## Environment variables

Create `.env.local` (already gitignored) with your EmailJS credentials:

```
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

The contact form in the recruiter view will not send without these.

---

## Contact

**Amerinder Singh** — [amerindersingh1904@gmail.com](mailto:amerindersingh1904@gmail.com)  
[github.com/AMERINDERS](https://github.com/AMERINDERS) · [LinkedIn](https://www.linkedin.com/in/amerinder-singh-077877295/)
