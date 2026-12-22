# Tertulia editor scripts

Playwright scripts that drive the Tertulia for Authors editor (authors.tertulia.com) in a headless browser. Tertulia has no public API, so these click through the editor the way a person would. They were written against the editor as it looked in December 2026 and will need adjusting when Tertulia changes its screens.

Run them from this folder with Node and Playwright installed. Screenshots go to `out/`.

**The `profile/` folder holds your signed-in browser session. It is git-ignored. Never commit it.**

## Signing in
1. `node login_submit.js you@example.com` asks Tertulia to email a sign-in link.
2. Copy the link from the email without opening it, then `node signin.js "<link>"`.

## Scripts
| Script | What it does |
|---|---|
| `lib.js` | Shared helpers: open the saved session, dismiss the "unsaved changes" prompt, select a book |
| `list.js` | List every book entry with its identifiers and whether it is hidden |
| `prune.js` | Hide duplicate book entries, e.g. `node prune.js flower-shop=1` keeps one active |
| `add_import.js` | Import a book by ISBN or ASIN |
| `links.js` | Add, rename and deactivate retailer buy links (edit the `PLAN` at the top) |
| `series.js`, `series_clean.js` | Create the Adventures in BudgetLand series; delete empty "Untitled Series" entries |
| `bio.js`, `titles.js` | Set the author tagline and biography; tidy book titles |
| `mkpage.js` | Create or update a custom page from an HTML file in `../source/tertulia-pages/`: `node mkpage.js <file> <menu 0 or 1> <reuse 0 or 1> "<menu title>"`. Set `LINKS` to a JSON object to fill `{{PLACEHOLDER}}` addresses |
| `preview.js` | Read the public Home, Books and About pages |
| `site_test.js` | Test this repository's GitHub Pages site locally, including a full run of the quiz |

Several scripts contain values specific to this site (book titles, the site address, the content of the biography). Read a script before running it.
