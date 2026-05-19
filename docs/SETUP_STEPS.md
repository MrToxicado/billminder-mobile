# BillMinder Setup Steps

**Last reviewed:** 2026-05-19

This file explains how to run BillMinder locally, what is already implemented, and what still needs to be configured before production work.

## 1) Project Summary

BillMinder is a UK-first subscription tracker and bill planner built with Expo + React Native.

Current MVP state:
- web landing + waitlist flow exists
- Supabase-backed auth exists, with local fallback when backend env setup is missing
- dashboard, upcoming list, insights, settings, paywall, and add/edit recurring items exist
- local reminder scheduling exists
- premium flow is scaffolded for RevenueCat but not fully production-configured yet
- owner-only waitlist insights and launch demo data tools exist

## 2) Prerequisites

Install these before starting:
- Node.js 20 LTS
- npm
- VS Code
- Expo Go on your phone, or Xcode / Android Studio for simulators
- Git

Optional but recommended:
- nvm for managing Node versions
- EAS CLI for production builds

## 3) Open the Project

Open the BillMinder project folder in VS Code.

Recommended root files to read first:
- `PROJECT_CONTEXT.md`
- `TODO_NEXT_STEPS.md`
- `README.md`
- this file: `SETUP_STEPS.md`

## 4) Use the Correct Node Version

If using nvm:

```bash
nvm use 20
```

If Node 20 is not installed:

```bash
nvm install 20
nvm use 20
```

Verify:

```bash
node -v
npm -v
```

## 5) Install Dependencies

From the project root:

```bash
npm install
```

## 6) Create Environment File

Create a `.env` file in the project root using `.env.example` as the template.

Required variables:

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_REVENUECAT_API_KEY_IOS=
EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID=
```

Notes:
- do not commit real secrets
- Expo public env variables are bundled into the client, so only use values meant to be public client-side keys
- use separate development and production values when you move toward launch

## 7) Start the App

Run:

```bash
npm start
```

Common options:

```bash
npm run ios
npm run android
npm run web
```

### Testing paths

#### A. Expo Go on phone
- easiest for quick UI testing
- phone and computer should usually be on the same network when using LAN mode
- tunnel mode may work but can be flaky
- RevenueCat native purchase flow will not behave like a full production/dev build inside Expo Go

#### B. iOS simulator
- requires full Xcode installation, not just Command Line Tools
- after Xcode is installed, `npm run ios` is preferred for local simulator testing

#### C. Android emulator
- requires Android Studio / emulator setup

## 8) What Works Right Now

Current runnable MVP functionality:
- web landing + waitlist flow
- sign up / sign in flow
- dashboard home screen
- add/edit recurring subscription or bill
- upcoming list
- insights screen
- paywall screen
- settings screen
- local notification scheduling flow
- free-tier gating / premium-ready logic
- owner-only waitlist insights
- launch demo data loader for screenshots

## 9) What Is Still Mock / Incomplete

These are not fully production-ready yet:
- final real-store subscription products and entitlement verification
- App Store Connect and Play Console setup
- final screenshots and dedicated release assets
- privacy policy hosting
- production analytics / error monitoring

## 10) Supabase Setup

If starting from scratch, create a Supabase project and then:

1. copy the project URL
2. copy the anon key
3. place both into `.env`
4. apply the schema from:

```bash
supabase/schema.sql
```

Minimum checklist:
- create project
- run schema SQL
- enable auth
- configure email auth
- verify row level security policies
- test client connection from the app

Current note:
- in the current working project, Supabase-backed auth and recurring-item sync have already been verified
- remaining work is mostly maintenance, policy hygiene, and final launch cleanup

## 11) RevenueCat Setup

Create a RevenueCat project and configure:
- iOS app
- Android app
- entitlement named `premium`
- monthly package
- yearly package
- 7-day free trial if keeping current monetization plan

Then place platform API keys into `.env`.

Important:
- in Expo Go, purchase behavior is not the final production path
- use a development build / simulator / real store testing flow when validating actual subscriptions

## 12) Expo / EAS Setup

Before production builds:
- confirm `app.json` values
- replace placeholder identifiers
- update Expo project configuration
- sign in to Expo
- configure EAS

Useful commands:

```bash
npx expo start
npx expo doctor
npx tsc --noEmit
npm test
```

Production build examples:

```bash
eas build --platform ios
eas build --platform android
```

## 13) Known Development Notes

Important realities from the current project state:
- the app is MVP-first but no longer purely local-data-first
- Supabase is already part of the main working flow when env keys are present
- some production services are scaffolded but not fully activated
- Expo Go is fine for checking screens and flows, but not the final subscription validation path
- this project should continue from the existing roadmap, not be redesigned from scratch

## 14) Recommended Work Order

Follow this order:

1. verify app runs locally
2. verify `.env` points to the intended Supabase / RevenueCat project
3. validate auth, recurring items, and waitlist flows
4. configure RevenueCat entitlements and offerings
5. prepare store assets and listing copy
6. create development / production builds and test on devices
7. complete Apple / Google store account steps
8. submit to App Store and Google Play

## 15) First Prompt for a New Codex Account in VS Code

Use this as the first instruction:

```text
Read PROJECT_CONTEXT.md, TODO_NEXT_STEPS.md, and SETUP_STEPS.md first, then inspect the codebase.

This is BillMinder, a UK-first subscription tracker + bill planner built with Expo/React Native.

Continue the existing MVP. Do not redesign the product.

First summarize:
1. current architecture
2. implemented features
3. missing production setup
4. exact highest-priority next step

Then continue from the current roadmap.
```

## 16) Troubleshooting

### App does not start
Try:

```bash
rm -rf node_modules package-lock.json
npm install
npx expo start -c
```

### iOS simulator does not open
- install full Xcode
- open Xcode once
- install simulator components
- retry `npm run ios`

### Expo Go times out
- prefer LAN mode on the same Wi-Fi
- avoid stale tunnel links
- restart Expo and reopen the fresh link
- for serious testing, use simulator or dev build instead of relying on tunnel mode

### Env values not loading
- confirm `.env` is in the project root
- confirm variable names match exactly
- restart Expo after changing env vars

## 17) Files That Matter Most

Prioritize these when continuing development:
- `PROJECT_CONTEXT.md`
- `TODO_NEXT_STEPS.md`
- `SETUP_STEPS.md`
- `README.md`
- `app.json`
- `supabase/schema.sql`
- `src/services/`
- `src/navigation/`
- `src/screens/`

---

Last updated: April 2026
