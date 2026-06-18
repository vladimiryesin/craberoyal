# Crabe Royal Website Redesign

This project is a fresh static redesign for Crabe Royal. The local workspace was empty, so the deliverable is a complete bilingual single-page website using HTML, CSS, JavaScript, and reused media from the current Squarespace site.

## Content Audit

- Current site is sparse and logo-heavy, with weak hierarchy and limited calls to action.
- Current menu page has the best usable content: seafood boil builder steps, sauces, heat levels, menu categories, and prices.
- Public pages list the restaurant at `233 Bd du Cure-Labelle, Sainte-Rose, Laval, QC H7L 2Z9` with `(450) 622-5444` and `lecraberoyal@gmail.com`.
- The Squarespace structured metadata also contains `3261 Rue Danika` and `(514) 607-1154`, which conflicts with the visible site and RestoMontreal listing. I used the visible/public restaurant listing address in the redesign.
- Existing Clover online ordering is retained: `https://www.clover.com/online-ordering/crabe-royal-laval`.
- The website is French-first by default, with an English toggle in the header.
- Localized copy and menu data live in `locales/fr.json` and `locales/en.json`; `script.js` only loads and renders those files.

## Recommended Functionality

- Replace the email-based reservation request with a real booking provider such as OpenTable, Resy, Libro, or SevenRooms.
- Connect delivery partner links once confirmed: DoorDash, Uber Eats, SkipTheDishes, or DoorDash Drive for white-label delivery.
- Add a catering/large-party inquiry flow with date, party size, budget, delivery address, and preferred boil mix.
- Add SMS/email loyalty capture after ordering, with offers for weekday lunch, birthday groups, and family boil bundles.
- Add menu availability and price management through Clover, a CMS, or a JSON feed so staff do not edit code.

## Running Locally

```bash
python3 -m http.server 4174
```

Then open `http://localhost:4174`.
