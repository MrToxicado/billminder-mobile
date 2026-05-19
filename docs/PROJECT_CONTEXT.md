# BillMinder - Project Context

**Last reviewed:** 2026-05-19

## App Overview

**App Name:** BillMinder  
**Goal:** Launch-ready subscription tracker and bill planner for UK users  
**Tagline:** Never miss a bill or surprise renewal again.  

## MVP Features - Completed ✅

- **Onboarding / Landing Flow** - Web-first waitlist landing plus native auth-first entry
- **Authentication** - Supabase-backed auth with local fallback when env setup is missing
- **Dashboard/Home Screen** - Overview of upcoming bills and subscriptions
- **Upcoming List** - Detailed view of upcoming payments
- **Insights Screen** - Analytics and spending patterns
- **Add/Edit Item Flow** - Create and modify recurring items (subscriptions/bills)
- **Settings Screen** - User preferences and account management
- **Paywall Screen** - Free plan gating with premium upsell
- **Push Notifications** - Same-day, 1-day, and 3-day due date reminders
- **Free Plan Gating** - Premium-ready entitlement service
- **Recurrence Logic** - Manual recurring item management in GBP
- **Waitlist Validation Flow** - Web waitlist capture plus owner-only insights
- **Launch Prep Utilities** - Demo data loader and presentation-mode cleanup for screenshots

## Pending Tasks 🔄

See `TODO_NEXT_STEPS.md` for prioritized backlog

## Tech Stack

- **Frontend:** React Native (Expo framework)
- **Language:** TypeScript
- **Navigation:** React Navigation (bottom tabs + native stack)
- **Database:** Supabase (PostgreSQL)
- **Storage:** AsyncStorage (local) + Expo Secure Store
- **Subscriptions:** RevenueCat (App Store & Google Play integration)
- **Notifications:** Expo Notifications
- **UI/Theming:** Custom theme system (see `src/constants/theme.ts`)
- **Build Tool:** Expo EAS
- **Package Manager:** npm
- **Node Version:** 20 LTS

### Key Dependencies

```json
{
  "expo": "~54.0.33",
  "react": "19.1.0",
  "react-native": "0.81.5",
  "@supabase/supabase-js": "^2.57.4",
  "react-native-purchases": "^9.6.0",
  "@react-navigation/native": "^7.1.18",
  "date-fns": "^4.1.0"
}
```

## Revenue Model

- **Free Plan:** Limited bill tracking, basic insights
- **Premium Plan:** Unlimited tracking, deeper renewal visibility, more reminder flexibility
- **Distribution:** App Store (iOS) + Google Play (Android)
- **Payment Processor:** RevenueCat (handles subscriptions)
- **Pricing:** Monthly and yearly offerings planned, pending store setup

## Target Countries

- **Primary:** United Kingdom 🇬🇧
- **Currency:** GBP (£)
- **Potential Expansion:** EU, US (future phases)

## Known Issues 🐛

- Expo Go still introduces extra friction for splash/prompt behavior during development
- Real purchase validation still requires store wiring and a development/release build
- EAS Project ID needs to be updated in `app.json`
- Apple / Google account completion is still pending outside the codebase

## Important Product Decisions

1. **Currency:** GBP-first (hardcoded in MVP, extensible for future markets)
2. **Authentication:** Supabase-first when env keys are present, local fallback only for development resilience
3. **Notifications:** Opt-in local notifications (respects user preferences)
4. **Premium Model:** Freemium with aggressive paywall after 3 items
5. **Data Persistence:** Supabase for synced data, AsyncStorage fallback when backend is unavailable
6. **UI/UX:** Dark premium dashboard aesthetic is intentionally stable for now

## Next Priorities (High Level)

1. Finalize release-readiness and store docs
2. Capture final screenshot set using launch demo data
3. Complete RevenueCat production entitlements and store wiring
4. Complete Apple / Google developer-account work
5. Prepare development / release builds for real subscription and splash verification
6. Run final pre-launch data cleanup

## Environment Configuration

Create `.env` file in project root:

```bash
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-key
EXPO_PUBLIC_REVENUECAT_API_KEY_IOS=your-rc-key-ios
EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID=your-rc-key-android
```

## Project Structure

```
billminder-mobile/
├── src/
│   ├── components/      # Reusable UI components
│   ├── constants/       # Theme, config constants
│   ├── hooks/          # Custom React hooks
│   ├── navigation/     # Navigation structure (AppNavigator)
│   ├── screens/        # Screen components
│   ├── services/       # API, auth, storage, notifications
│   ├── types/          # TypeScript type definitions
│   ├── utils/          # Helper functions (recurrence logic)
│   └── data/           # Mock data for development
├── supabase/           # Database schema and migrations
├── assets/             # Icons, images, splash screens
├── docs/               # App store metadata, privacy policy
└── app.json            # Expo configuration
```

## Running the App

```bash
# Use Node 20
nvm use 20

# Install dependencies
npm install

# Start development
npm start

# Run on specific platforms
npm run ios      # iOS simulator
npm run android  # Android emulator
npm run web      # Web preview

# Run tests
npm test
```

## Important Services to Configure

### Supabase
- Project is already connected and schema-driven
- Ongoing work is mostly verification, admin policy maintenance, and launch cleanup

### RevenueCat
- Create a RevenueCat project
- Create entitlement named `premium`
- Set up monthly and yearly offerings
- Link Apple App Store and Google Play once those accounts are ready

### Expo EAS
- Update `eas.projectId` in `app.json`
- Configure build credentials for iOS and Android

## Account Switch Guide

When switching accounts to continue development:

1. ✅ Backup this entire codebase
2. ✅ Review `PROJECT_CONTEXT.md` (this file)
3. ✅ Follow `TODO_NEXT_STEPS.md` for next tasks
4. ✅ Verify `.env` file is set up with correct keys
5. ✅ Run `npm install && npm start` to begin
