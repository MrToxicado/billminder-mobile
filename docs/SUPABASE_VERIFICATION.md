# Supabase Verification Checklist

This file is only for validating step 1 of the BillMinder roadmap:

- finish Supabase production flow
- verify auth works correctly
- verify recurring item sync works correctly

## Current Status

### Verified

- `.env` is configured with real Supabase values
- `supabase/schema.sql` was applied successfully
- Expo reload picks up Supabase env variables
- auth flow works with email confirmation enabled
- `profiles` row is created after confirmed sign-in
- starter `recurring_items` are seeded after first successful cloud sign-in
- add / edit / delete sync works against Supabase
- app restart keeps the signed-in session and reloads cloud items
- sign out returns the app to the auth flow

### Verified Error Handling

- missing email
- missing password
- weak password
- invalid login credentials
- email confirmation required
- signup rate limit message mapping is implemented in the app

### Pending / Partially Blocked

- duplicate-account re-test
- repeated live signup-rate-limit testing

These are currently blocked or noisy because Supabase is rate-limiting repeated signup attempts during manual testing.

## Preconditions

- `.env` contains real:
  - `EXPO_PUBLIC_SUPABASE_URL`
  - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `supabase/schema.sql` has been run successfully
- Expo has been restarted after updating `.env`

## Auth Flow

1. Open the app while signed out.
2. Create a brand-new account with:
   - full name
   - valid email
   - password with at least 6 characters
3. Expected result:
   - if email confirmation is enabled, app shows a success-style confirmation message
   - the account appears under `Supabase > Authentication > Users`
4. Confirm the email from inbox.
5. Sign in from the app.
6. Expected result:
   - user lands on the dashboard
   - `profiles` contains one row for that user

## Initial Data Seeding

1. After first successful sign-in, open `recurring_items`.
2. Expected result:
   - starter items are created automatically if the user had no existing cloud items
   - rows belong only to the signed-in user

## CRUD Sync

1. Add a new recurring item from the app.
2. Expected result:
   - row appears in `recurring_items`
3. Edit the item in the app.
4. Expected result:
   - updated values appear in `recurring_items`
5. Delete the item in the app.
6. Expected result:
   - row is removed from `recurring_items`

## Restart / Session Persistence

1. Close the app completely.
2. Reopen the app.
3. Expected result:
   - user is still signed in if Supabase session is valid
   - dashboard loads cloud items

## Sign Out

1. Tap sign out in settings.
2. Expected result:
   - app returns to auth screen
   - protected data is no longer shown in app

## Failure Cases To Check

- missing email
- missing password
- weak password
- email not confirmed
- wrong password
- duplicate account
- signup rate limit

Each failure case should show a specific, understandable message instead of a generic error.
