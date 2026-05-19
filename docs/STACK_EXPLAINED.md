# BillMinder Stack Explained

This document explains what each major technology in BillMinder is used for, what alternatives exist, and why this project currently uses it.

The goal is to make the stack easy to understand before we continue with production work like Supabase integration.

---

## 1. Big Picture

BillMinder is a `mobile app` for tracking subscriptions and bills.

To make an app like this work, we need different layers:

- `App UI` so users can see screens and interact
- `App logic` so the app knows what to calculate and what to show
- `Local storage` so data can stay on the device
- `Backend/database` so data can sync across devices and be stored remotely
- `Authentication` so users can have accounts
- `Notifications` so reminders can appear
- `Subscriptions/payments` so premium plans can be sold
- `Build/deployment tools` so the app can be shipped to iPhone and Android

BillMinder already has most of the frontend and local MVP logic. The next large step is replacing local-only storage/auth with real backend storage/auth.

---

## 2. Current Main Stack

## React Native

### What it is used for

React Native is the main framework used to build the mobile app UI.

It is used for:

- screens
- buttons
- forms
- navigation UI
- cards
- tabs
- layout
- user interactions

In this project, almost everything inside `src/screens`, `src/components`, and `src/navigation` is React Native-based UI code.

### Why we are using it

- one codebase for both iOS and Android
- much faster than building separate Swift and Kotlin apps
- strong ecosystem
- good for startup/MVP speed
- easy to iterate

### Alternatives

- `Swift + SwiftUI` for iOS only
- `Kotlin + Jetpack Compose` for Android only
- `Flutter`
- `Ionic / Capacitor`

### Why not those alternatives here

- `Swift/Kotlin`: best native control, but much slower because we would build 2 apps
- `Flutter`: also good, but this project is already started in React Native and JS/TS ecosystem
- `Ionic`: easier for web developers, but weaker for a polished mobile-native feel compared to React Native

---

## Expo

### What it is used for

Expo is the platform/tooling layer around React Native.

It is used for:

- starting the development server
- opening the app in Expo Go
- packaging the app
- handling some native features more easily
- managing build tooling

In BillMinder, Expo is what powers commands like:

```bash
npm start
npx expo start
```

### Why we are using it

- faster mobile setup
- easier development workflow
- easier access to notifications and device APIs
- simpler builds than raw React Native

### Alternatives

- plain React Native CLI without Expo

### Why Expo was chosen here

For an MVP, Expo removes a lot of setup friction and lets us move faster.

The tradeoff is:

- Expo Go has limitations
- some native libraries work better in dev builds than Expo Go

We already saw this during testing with RevenueCat and notification limitations.

---

## TypeScript

### What it is used for

TypeScript is JavaScript with types.

It is used for:

- defining shapes of data
- catching errors before runtime
- making code easier to maintain

In BillMinder, things like `RecurringItem`, `Entitlement`, and `UserProfile` in `src/types/index.ts` are TypeScript types.

### Why we are using it

- safer refactoring
- fewer bugs
- clearer data models
- better autocomplete and editor help

### Alternatives

- plain JavaScript

### Why not plain JavaScript

This app has recurring dates, subscriptions, auth, backend sync, reminders, and premium logic. That becomes much harder to manage safely without typing.

---

## React Navigation

### What it is used for

React Navigation controls moving between screens.

In BillMinder it is used for:

- onboarding/auth flow
- main tab navigation
- modal item form
- paywall screen

### Why we are using it

- standard solution in React Native apps
- flexible
- works well for tabs + stacks together

### Alternatives

- Expo Router
- custom navigation handling

### Why React Navigation here

This project already uses a classic tabs + stack structure, and React Navigation is a stable, proven fit for that.

---

## AsyncStorage

### What it is used for

AsyncStorage stores normal app data locally on the device.

In BillMinder it currently stores:

- users
- recurring items
- entitlement state

See `src/services/storage.ts`.

### Why we are using it

- quick MVP persistence
- easy to use
- works offline
- useful before backend is connected

### Alternatives

- SQLite
- Realm
- MMKV
- no local persistence

### Why AsyncStorage here

It is simple and good enough for MVP-stage local data.

### Why it is not enough long-term

- not ideal for secure auth/session logic alone
- not a true backend
- does not give real multi-device sync
- reinstall can wipe data

That is exactly why we now want Supabase.

---

## Expo Secure Store

### What it is used for

Secure Store is for storing more sensitive device-side values.

In BillMinder it is currently used for:

- the local session

See `src/services/storage.ts`.

### Why we are using it

- safer than normal local storage for session-like data
- useful for auth/session persistence

### Alternatives

- AsyncStorage
- Keychain (iOS) / Keystore (Android) directly

### Why this choice

Expo Secure Store gives us the secure-storage benefit without having to write native platform code directly.

---

## Supabase

### What it is used for

Supabase is planned to become the real backend platform for BillMinder.

It will be used for:

- `authentication`
- `database`
- `remote data sync`
- potentially row-level access control

For BillMinder, Supabase will replace the current local-only auth/data flow.

That means:

- instead of fake local users, we will have real accounts
- instead of storing recurring items only in the phone, we will store them in a real Postgres database
- users will be able to recover data across reinstalls and devices

### What exactly inside Supabase we care about

1. `Supabase Auth`
- sign up
- sign in
- session handling
- password reset later

2. `Supabase Database (Postgres)`
- store recurring bills/subscriptions
- store user-related data

3. `RLS (Row Level Security)`
- make sure one user only sees their own data

### Why we are using Supabase

- very strong backend for startups and MVPs
- includes auth + database together
- Postgres underneath, which is reliable and flexible
- easier and faster than building a custom backend from scratch
- good React Native support

### Alternatives

- Firebase
- Appwrite
- custom Node.js backend + PostgreSQL
- AWS Amplify

### Why not Firebase here

Firebase is very popular, but:

- Firestore data modeling is different from SQL
- relational data and structured queries can become less natural
- this app fits relational data very well

BillMinder data naturally looks like:

- users
- recurring_items
- future notifications
- entitlement records

That is a clean fit for Postgres.

### Why not build a custom backend ourselves

A custom backend gives maximum control, but it would take much longer:

- auth endpoints
- database design
- security
- API routes
- deployment
- session handling

For this stage, Supabase gives us most of that much faster.

### Why Supabase is the right next step

Because BillMinder has already outgrown local-only MVP persistence:

- users need real accounts
- data needs to survive reinstall
- sync across devices matters
- backend rules matter for security

So Supabase is not just “a database”. It is the first serious production backend layer for this app.

---

## PostgreSQL

### What it is used for

PostgreSQL is the actual database under Supabase.

It stores structured rows of data like:

- profile
- recurring item
- dates
- categories
- reminder settings

### Why this app fits SQL/Postgres well

BillMinder’s data is structured and relational:

- one user has many recurring items
- one item belongs to one user
- dates, amounts, categories, types all have clear columns

That is a better fit for SQL than a loosely structured document store.

---

## RevenueCat

### What it is used for

RevenueCat handles subscription logic for premium plans.

It will be used for:

- App Store subscriptions
- Google Play subscriptions
- entitlement checking
- restore purchases
- offering/package management

In BillMinder, it currently exists in `src/services/purchases.ts` with a mock fallback for Expo Go.

### Why we are using it

- much easier than manually wiring StoreKit + Play Billing end-to-end
- one abstraction over iOS + Android purchases
- good for entitlement management
- easier subscription restore logic

### Alternatives

- direct StoreKit + Google Play Billing implementation
- Paddle or other mobile billing layers

### Why RevenueCat here

This app is subscription-driven, so RevenueCat saves a huge amount of billing complexity and reduces mistakes.

---

## Expo Notifications

### What it is used for

Notifications are used for bill/subscription reminders.

In BillMinder it currently supports:

- same-day reminder
- 1-day reminder
- 3-day reminder

### Why we are using it

- reminders are a core product value
- Expo Notifications is easier to use than building native notification code from scratch

### Important limitation

Expo Go has notification limitations, especially for some native cases.

So:

- okay for MVP flow work
- not the final production validation path

---

## date-fns

### What it is used for

`date-fns` handles date calculations.

In BillMinder it is used for:

- advancing recurring due dates
- “due in X days”
- month boundaries
- recurrence math
- formatting date-related logic

### Why we are using it

- simpler and cleaner than raw JavaScript Date handling
- safer than hand-writing date math

### Alternatives

- native JavaScript Date only
- Luxon
- Day.js

### Why date-fns here

It is lightweight, common, and works well for utility-style date operations.

---

## EAS

### What it is used for

Expo EAS is for building and shipping the app later.

It will be used for:

- iOS production builds
- Android production builds
- signed packages for store submission

### Why we are using it

- best fit with Expo projects
- easier cloud builds
- cleaner release flow

### Alternatives

- manual native Xcode/Android Studio build pipelines

### Why EAS here

For an Expo-based app, EAS is the natural production build path.

---

## 3. Current State vs Future State

## Current state

Right now BillMinder is:

- frontend-complete enough for MVP testing
- local-auth based
- local-storage based
- notification-ready
- premium-flow scaffolded
- backend not yet fully activated

## Future state

We are moving toward:

- Supabase Auth for real accounts
- Supabase DB for real item persistence
- RevenueCat real entitlements
- EAS production builds
- App Store / Play Store deployment

---

## 4. Quick “Why This Stack?” Summary

If you want the short version:

- `React Native`: one mobile app codebase
- `Expo`: faster mobile development workflow
- `TypeScript`: safer code
- `React Navigation`: screen flow handling
- `AsyncStorage`: temporary local MVP persistence
- `SecureStore`: safer local session storage
- `Supabase`: real backend, auth, and database
- `Postgres`: structured data storage
- `RevenueCat`: subscription billing and entitlements
- `Expo Notifications`: reminder delivery
- `date-fns`: recurring date math
- `EAS`: production app builds

---

## 5. Most Important Thing to Understand Right Now

The most important stack transition happening next is:

`local MVP app -> real backend app`

That transition is mainly:

- from `AsyncStorage users/items`
- to `Supabase Auth + Supabase Postgres`

So if you only remember one thing, remember this:

Supabase is being used because BillMinder now needs:

- real user accounts
- real persistent backend data
- secure user-level access
- future multi-device sync

Without Supabase, the app is only a local demo/MVP.

With Supabase, it starts becoming a real product backend.
