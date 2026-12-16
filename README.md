# Ayush Solutions

A Vite and React portfolio with Vercel serverless functions for contact email, GitHub projects, and engineering signals.

## Local development

Requirements: Node.js 24 and npm.

1. Install the locked dependencies:

   ```bash
   npm ci
   ```

2. Start the Vite application:

   ```bash
   npm run dev
   ```

Vite serves the frontend. The contact form posts to `/api/contact`, a Vercel function. For local QA, intercept that request and use synthetic data. A mocked response of `{"success":true,"simulated":true}` shows the test confirmation. An unsuccessful response leaves the brief in the form.

The production build generates route-specific HTML metadata and the sitemap for the service pages, case studies, notes, résumé, and contact pages. Run `npm run build` followed by `npm run preview` to inspect the built site.

## Environment variables

- `EMAIL_USER`: Gmail address used to send contact submissions.
- `EMAIL_PASS`: Gmail App Password for `EMAIL_USER`; a normal Gmail password will not work.
- `CONTACT_RECIPIENT`: inbox that should receive contact submissions.
- `GITHUB_TOKEN`: optional for the REST-backed project list, but required for the GraphQL repository endpoint and useful for higher API limits.
For production, add the variables in the Vercel project under **Settings → Environment Variables**, select the appropriate environments, and redeploy. The contact form needs `EMAIL_USER`, `EMAIL_PASS`, and `CONTACT_RECIPIENT` configured before it can deliver inquiries.

## Checks

```bash
npm test
npm run test:studio
npm run build
```

See [FIXES.md](./FIXES.md) for repaired defects and remaining operational gaps.
