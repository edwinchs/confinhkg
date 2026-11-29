# confinhkg — ATLAS Week 2027 Hong Kong Visitor & Logistics Guide

Firebase Hosting repository for https://confinhkg.web.app/ (project ID: `confinhkg`), accompanying ATLAS Week 2027 at the HKUST Jockey Club Institute for Advanced Study (IAS), June 14–18, 2027.

## Repository Structure
- `public/` — Multi-page tourist guide served by Hosting: `index.html` plus arrive, stay, get-around, attractions, and the other visitor pages, with `css/`, `js/`, `assets/`, `robots.txt`, and `sitemap.xml`. Clean URLs keep live paths such as `/` and `/attractions`.
- `firebase.json` — Firebase Hosting configuration (`public` directory, clean URLs).
- `.firebaserc` — Default Firebase project binding (`confinhkg`).
- `.github/workflows/firebase-hosting-merge.yml` — Auto-deploys to live Firebase Hosting on every push to `main`.

## One-Time Setup: Connect GitHub to Firebase Hosting
Choose either method once to enable automatic deployments on every commit to `main`:

### Option A: Firebase CLI (Recommended)
```bash
git clone <this-repo-url>
cd confinhkg
firebase login
firebase init hosting:github
```
Follow the prompts to select project `confinhkg` and allow automatic deploys on merge to `main`. This automatically creates the required GitHub Actions secret.

### Option B: Manual Service Account Secret
1. Open Firebase Console -> Project Settings -> Service accounts -> Generate new private key (or create a Service Account in Google Cloud with the `Firebase Hosting Admin` role).
2. In this GitHub repository, go to **Settings -> Secrets and variables -> Actions -> New repository secret**.
3. Name: `FIREBASE_SERVICE_ACCOUNT_CONFINHKG`
4. Value: Paste the full JSON key contents.

## Local Preview & Manual Deploy
```bash
firebase emulators:start --only hosting
firebase deploy --only hosting --project confinhkg
```

## Updating the Site
Edit or add files inside `public/` and commit to `main`. Once the one-time Firebase secret is configured, GitHub Actions will deploy updates live to https://confinhkg.web.app/ automatically.
