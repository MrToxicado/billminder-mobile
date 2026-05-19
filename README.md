# BillMinder Mobile

UK-first subscription tracker and bill planner built with Expo and React Native.

Last reviewed: `2026-05-19`

Core promise:

`Never miss a bill or surprise renewal again.`

## What is included

- Supabase-backed auth and recurring item sync, with local fallback for missing env setup
- Dashboard, upcoming list, insights, paywall, settings, and add/edit item flows
- Manual recurring item management in GBP
- Local notification scheduling for same-day, 1-day, and 3-day reminders
- Free plan gating with premium-ready entitlement service
- RevenueCat adapter hooks for App Store subscriptions
- Web landing page, waitlist capture, and owner-only waitlist insights
- Launch demo data loader for screenshot preparation
- Tests for recurrence and dashboard calculations

## Run locally

1. Use Node 20:

```bash
export NVM_DIR="$HOME/.nvm"
. "$NVM_DIR/nvm.sh"
nvm use 20
```

2. Install dependencies:

```bash
npm install
```

3. Start Expo:

```bash
npm start
```

## Environment variables

Create `.env` with:

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_REVENUECAT_API_KEY_IOS=
EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID=
```

## Production setup notes

- Replace bundle identifiers in `app.json`
- Create a RevenueCat entitlement named `premium`
- Add monthly and yearly offerings with a 7-day free trial in App Store Connect
- Apply the SQL in `supabase/schema.sql`
- Finalize real App Store / Play Store product binding and billing copy
- Finalize dedicated release assets for icon, splash, adaptive icon, and favicon if the shared `Billminder.png` asset is not the final production export

## Brand direction

See [BRAND_IDENTITY.md](/Users/yuvraj/Desktop/Projects/billminder-mobile/docs/BRAND_IDENTITY.md) for the current positioning, voice, and visual direction.

## Release readiness

See:

- [APP_STORE_METADATA.md](/Users/yuvraj/Desktop/Projects/billminder-mobile/docs/APP_STORE_METADATA.md)
- [PRIVACY_POLICY.md](/Users/yuvraj/Desktop/Projects/billminder-mobile/docs/PRIVACY_POLICY.md)
- [LAUNCH_ASSET_PREP.md](/Users/yuvraj/Desktop/Projects/billminder-mobile/docs/LAUNCH_ASSET_PREP.md)
- [PRE_LAUNCH_CLEANUP.md](/Users/yuvraj/Desktop/Projects/billminder-mobile/docs/PRE_LAUNCH_CLEANUP.md)
- [RELEASE_READINESS.md](/Users/yuvraj/Desktop/Projects/billminder-mobile/docs/RELEASE_READINESS.md)

## Project docs

Most project documentation now lives in [docs/README.md](/Users/yuvraj/Desktop/Projects/billminder-mobile/docs/README.md).

## Tests

```bash
npm test
```
