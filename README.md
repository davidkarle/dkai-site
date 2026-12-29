# DKAI

Static site for [dkai.io](https://dkai.io/). GitHub Pages publishes the files in this repo.

## Demo pages

An unlisted page for one prospect lives at `/demo/<business-slug>/`. The included page, `/demo/sample-cleaning-co/`, is fake on purpose. Leave that folder as the pattern, and put each real prospect in a new folder.

These pages are not linked from the site navigation or listed in `sitemap.xml`. Each demo page has a `noindex, nofollow` robots meta tag. `robots.txt` allows everything and only points to the sitemap. Do not add a `Disallow` for `/demo/`, because a crawler that is blocked never sees the noindex tag.

This repository is public. A prospect's business name and review quote in `prospect.json` can be read by anyone who can see the repo, even though the page is unlisted.

### Add a prospect

1. Copy `demo/sample-cleaning-co` to `demo/<business-slug>`. Use lowercase letters, numbers, and hyphens in the folder name.
2. Edit `demo/<business-slug>/prospect.json` only. Leave `index.html` as it is.
3. Set `sample` to `false`. Replace the business name, town, island, phone, and services.
4. Paste the public review into `painProof.quote` with the wording unchanged. Set `attribution` to a first name or an initial only, and set `date`. Do not add a last name. Point `sourceUrl` at the public page the quote came from. If there is no public review, omit `painProof` and add `liveGap` with `summary`, `sourceUrl`, and `sourceLabel` for the website gap. Do not invent a review, rating, or testimonial.
5. Write `pain` as one plain sentence about what that review or website gap shows. The page prints this apart from the quote or gap.
6. Optional: add `website`, `owner`, `hours`, `serviceArea`, `locations`, `details`, `faqs`, `intake`, and `missedCall` when the page should show a 24/7 chatbot demo, missed-call text-back preview, and instant quote intake. Keep those fields limited to verified business facts.
7. Leave `videoUrl` as an empty string to hide the video. To show one, paste a video URL and set `videoNiche` to `cleaners`, `hvac`, or `plumbers`.
8. Do not add a link to the new page from the homepage, the nav, or a sitemap.
9. Optional built-in business chat: set `"siteChat": true` in `prospect.json` to show a floating chat launcher for that business. It answers only from that file (services, serviceArea, hours, phone, faqs, details), never states a price, and runs in the browser with no network calls. Pass an object instead of `true` to add chat-only facts: `greeting`, `emergency`, `booking`, `pricing` (a note with no prices), `email`, `address`, `contactNote`, `accent` (hex color), and `chips` (a list from `services`, `area`, `hours`, `quote`, `phone`, `emergency`, `pricing`). A page with `siteChat` should drop the HighLevel `<script>` tag from its `index.html` so only one chat shows, and the inline "Try the chatbot demo" section is hidden for it.
10. Preview from the repo root with `python3 -m http.server 8000`, then open `http://127.0.0.1:8000/demo/<business-slug>/`.

The booking button uses the same calendar link as the rest of the site.

## Data licensing page

`/data/` is a public, indexable page about licensing historical company operational records. It is not linked from the homepage. Keep `index.html` unchanged when editing this page.
