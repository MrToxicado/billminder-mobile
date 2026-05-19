# Release Readiness

**Last reviewed:** 2026-05-19

## Current Release Status

BillMinder is in a strong MVP state for product validation and launch preparation, but it is not yet store-release ready.

### Ready now inside the product

- Supabase-backed auth and recurring item sync
- Sign in / sign out / session persistence
- Add / edit / delete recurring items
- Waitlist landing flow and owner-only insights
- Launch demo data loader for cleaner screenshots
- Brand name locked to `BillMinder`
- Shared logo asset wired through current app config
- Core launch docs and release checklist started

### Verified recently

- Supabase connection succeeds
- Live device sanity pass worked for:
  - sign out
  - sign in
  - load launch demo data
  - Home
  - Upcoming
  - Insights
- Waitlist submissions reach Supabase
- Owner-only insights access is working as intended
- Launch screenshot mode cleanup is partially in place:
  - admin controls hidden from launch-facing settings state
  - upcoming `Edit` / `Delete` hidden in presentation mode
  - paywall test-mode text softened in presentation mode

### Still to finalize inside the app

- final screenshot set
- final store-facing screenshot selection
- final decision on shared logo asset vs dedicated exports
- final support email
- final hosted privacy policy URL
- final store subscription pricing/billing copy

### Blocked outside the app

- Apple Developer approval / App Store Connect completion
- Google Play Console completion / Android verification device step
- RevenueCat live App Store / Play Store configuration
- real subscription products and billing identifiers

## Release Recommendation

Do not treat the current build as ready for public store submission yet.

The right next release path is:

1. finish screenshot selection and polish
2. finalize support/privacy/store copy
3. wait for Apple / Google / RevenueCat setup to become available
4. then do final store submission prep

## Release Checklist

1. Product sanity
- sign in
- sign out
- add / edit / delete recurring item
- load launch demo data
- owner insights access

2. Asset sanity
- splash screen check
- favicon check
- browser title check
- iPhone / Android icon check

3. Store docs
- subtitle
- description
- keywords
- privacy policy
- support contact
- subscription disclosure

4. Data hygiene
- review waitlist test data
- review landing analytics test data
- confirm pre-launch cleanup plan

5. Store blockers
- Apple developer approval / setup
- Google Play account / Android verification
- RevenueCat live store configuration

## Suggested Next Actions

### Highest priority now

- finish final screenshot review and choose the store-facing set
- finalize support email and hosted privacy-policy destination
- keep store docs aligned with the current MVP scope

### Wait until external setup is ready

- real premium purchase verification
- live App Store / Play Store pricing copy
- final store product binding in RevenueCat
