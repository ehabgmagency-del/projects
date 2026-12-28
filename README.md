# EhabGM projects

Public home for the small tools built by the EhabGM site factory. One folder per tool, served from GitHub Pages:

```
https://ehabgmagency-del.github.io/projects/<slug>/
```

## What is in here

| Path | What it is |
| --- | --- |
| `index.html` | the hub: every project in this repo, with its title, one-line description and link |
| `<slug>/` | one tool: `index.html` + `style.css` + `i18n.js`, no build step, no dependencies |
| `style.css`, `i18n.js` | copies used by the hub page |
| `sitemap.xml`, `robots.txt` | generated from the folders present, so search engines see every tool |

## Add a project

1. Build the tool in the factory repo (`site-factory`) from `_template/`, with `_shared/style.css` and `_shared/i18n.js` copied into the folder. The canonical URL must be `https://ehabgmagency-del.github.io/projects/<slug>/`.
2. Copy the folder here as `<slug>/`.
3. Add a card to `index.html` at the `<!-- add new projects above this line -->` marker, newest first: field tag, title, one-line description, link to `<slug>/`.
4. Regenerate `sitemap.xml` (the factory's `publish-folder.sh` does it: every folder with an `index.html` becomes a URL), then commit and push to `main`. Pages rebuilds in about a minute.
5. Check `https://ehabgmagency-del.github.io/projects/<slug>/` renders (English and `?lang=ar`) before reporting the link.

## Rules for every tool

- Numbers shown to the user are computed in the browser, never typed into the copy.
- English is the default; `?lang=ar` switches to Arabic, with numerals isolated so nothing reverses.
- No uploads, no signup, no server, no invented prices or delivery times.
- Footer on every page: **EhabGM & El7elm**, the credit `Made by EhabGM` / `صنع بواسطة EhabGM`, WhatsApp +20 1022679250, ehab@ehabgm.space.

## Earlier standalone tools

These were published before this repo existed and stay on their own URLs, linked from the hub: PrintCheck, StockPicker, LabelSize, Flyer sizes.
