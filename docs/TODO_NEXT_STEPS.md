# BillMinder - Next Steps & Roadmap

**Last reviewed:** 2026-05-19

## Immediate Next Steps

### 1. Release-readiness completion
- [ ] Finalize support email
- [ ] Finalize hosted privacy policy URL
- [ ] Finalize screenshot set using launch demo data
- [ ] Confirm final store-facing copy in `APP_STORE_METADATA.md`
- [ ] Keep UI visually frozen unless a real issue appears

### 2. Store and billing blockers
- [ ] Configure EAS for Android production builds
- [ ] Generate first Android `.aab` and upload it to Google Play internal testing
- [ ] Create Google Play subscription products (`billminder_monthly`, `billminder_yearly`)
- [ ] Finish RevenueCat live store configuration
- [ ] Bind real monthly and yearly products
- [ ] Verify restore and entitlement flow in a real build
- [ ] Start Google Play closed test and satisfy tester requirements for production access
- [ ] Complete Apple Developer / App Store Connect access

### 3. Build verification
- [ ] Create a development build
- [ ] Verify the real splash experience outside Expo Go
- [ ] Verify app icon behavior on iPhone / Android
- [ ] Verify real notification behavior outside Expo Go

### 4. Pre-launch data hygiene
- [ ] Review waitlist test data
- [ ] Review landing analytics test data
- [ ] Keep real waitlist leads, remove fake/internal rows
- [ ] Run the pre-launch cleanup flow before public launch

## Medium-Priority Product Work

- [ ] Password reset flow
- [ ] Category customization if it becomes truly necessary
- [ ] Search / filter for larger recurring-item sets
- [ ] Archive / deactivate recurring items instead of only delete
- [ ] Export/report tooling if users start asking for it

## Lower-Priority Feature Ideas

- [ ] CSV import
- [ ] Budget alerts
- [ ] Calendar view
- [ ] Tagging system
- [ ] Multi-currency support
- [ ] Shared/family bill coordination

## Technical Debt

- [ ] Add E2E coverage
- [ ] Add better runtime error logging
- [ ] Improve offline behavior testing
- [ ] Performance pass for larger item sets
- [ ] Replace shared logo asset with dedicated production exports if needed

## Current Priority Summary

The main blocker is no longer Supabase integration.

The real blockers now are:
- store-account readiness
- RevenueCat live wiring
- final launch assets and release docs
