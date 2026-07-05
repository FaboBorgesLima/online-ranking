# Online Ranking

A lightweight ranking app built with Vite + TypeScript + TailwindCSS.

It supports:

- Ranking CRUD
- Item CRUD inside each ranking
- Dedicated ranking display page
- Random draw and weighted draw by score
- Item details modal
- Purple theme with dark mode styles

## Tech Stack

- Vite
- TypeScript
- TailwindCSS v4
- Bootstrap Icons
- LocalStorage persistence

## Project Structure

- src/main.ts: simple client-side router
- src/ranking-list-page.ts: rankings list and ranking CRUD
- src/ranking-view-page.ts: dedicated ranking display and item CRUD
- src/ranking-modal-helper.ts: modal helper renderer
- src/ranking-repository.ts: localStorage data access
- src/ranking.ts: ranking domain model
- src/ranking-item.ts: ranking item domain model
- public/favicon.svg: app favicon
- public/icons.svg: SVG icon sprite

## Routing

The app uses URL query parameters:

- /: rankings list page
- /?rankingId=<id>: dedicated ranking view page

Routing is handled in src/main.ts with history.pushState and popstate.

## Getting Started

1. Install dependencies:
   npm install

2. Start dev server:
   npm run dev

3. Build production bundle:
   npm run build

4. Preview production build:
   npm run preview

## NPM Scripts

- npm run dev: start local development server
- npm run build: TypeScript check + Vite production build
- npm run preview: preview dist output locally
- npm run predeploy: run build before deployment
- npm run deploy: publish dist to GitHub Pages

## Data Persistence

All ranking data is stored in browser LocalStorage.

This means:

- Data is local to each browser/device
- Clearing browser storage removes saved rankings and items

## Deployment

GitHub Pages deployment is already configured via gh-pages:

1. npm run deploy
2. The dist folder is published to GitHub Pages

## Notes

- index.html includes two roots:
- #app for main pages
- #modal-root for modal rendering
- If no ranking exists for a provided rankingId, the app shows a not found state and a back button.
