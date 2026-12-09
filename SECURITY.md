# Security Policy

This repository publishes a static GitHub Pages site (PNS Global LLC Books storefront, https://yarosim.github.io/family-scam-shield/). It has no server code and stores no customer data, passwords or payment keys.

The newsletter form posts directly to Kit (kit.com); this site never sees or stores subscriber data. Paid book PDFs are never stored here: they are delivered only after Stripe confirms payment, through a separate private service.

## Reporting a vulnerability
Please use GitHub's private vulnerability reporting: **Security tab > Report a vulnerability**. You can also email pnsgloballlc@gmail.com with the subject "Security report". Please don't open a public issue.
We aim to acknowledge reports within 7 days and to fix confirmed issues on the live site within 14 days.

## Controls in place
- Secret scanning in CI (gitleaks over full history, plus a check for Stripe, AWS, Google and GitHub key patterns). Commits that add a secret fail the check.
- Dependabot keeps the GitHub Actions used here up to date.
- CodeQL analysis where the site ships JavaScript.
- Third-party scripts must carry Subresource Integrity (integrity=) hashes.
- Content-Security-Policy meta tags where the pages support them (GitHub Pages can't set response headers).
- Weekly functional, usability, accessibility and security re-check of the live site (owner-run).

## Scope
In scope: the files in this repository and the live site they produce. Out of scope: third-party services the site links to (Amazon, Kit, Stripe, Shopify, FormSubmit) — report those to the vendor.
