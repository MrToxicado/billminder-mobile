# RevenueCat Verification Checklist

This file is for validating step 2 of the BillMinder roadmap:

- connect RevenueCat properly
- verify premium entitlements
- verify restore flow
- verify paywall package loading

## Current App-Side Status

### Implemented

- RevenueCat configuration scaffold in `src/services/purchases.ts`
- app user syncing with BillMinder auth user id
- entitlement refresh from `getCustomerInfo()`
- customer info listener updates local entitlement state
- paywall package loading from current RevenueCat offering
- purchase / restore methods wired through app context
- Expo Go fallback remains development-only

### Still Required Outside The App

- create RevenueCat project
- add iOS app
- add Android app
- create entitlement named `premium`
- create monthly package
- create yearly package
- connect App Store / Play Store products
- add real RevenueCat public SDK keys to `.env`

## Verification Flow

1. Open paywall screen.
2. Expected result:
   - if RevenueCat offerings are configured, packages appear
   - if not configured yet, a helpful empty-state message appears

3. Start a purchase from a development build / simulator / store testing environment.
4. Expected result:
   - premium entitlement becomes active
   - settings screen reflects updated entitlement source and plan

5. Restore purchases from a reinstalled app or signed-in session.
6. Expected result:
   - entitlement is restored correctly

## Important Note

Expo Go is not the final environment for validating real subscriptions.
Use a development build, simulator, TestFlight, or Play internal testing for actual subscription verification.
