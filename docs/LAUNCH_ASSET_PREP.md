# Launch Asset Prep

**Last reviewed:** 2026-05-19

## Goal

Prepare the final visual assets and checks needed before release builds and store submission.

## Current Status

- App name: `BillMinder`
- In-app lockup: `BM` badge with `BillMinder` wordmark
- Shared logo asset available: [Billminder.png](/Users/yuvraj/Desktop/Projects/billminder-mobile/assets/Billminder.png)
- Current config references `Billminder.png` for:
  - app icon
  - splash image
  - Android adaptive icon foreground
  - web favicon
- Expo Go may still show its own white loading shell before the real app opens. That screen is not the final splash experience and should not be used as the release benchmark.

## Next Checks

1. Splash screen polish
- Confirm the splash image looks balanced on iPhone.
- Confirm the dark background matches the in-app opening screen.
- Check that the logo is not cropped or too small.

2. App screenshots
- Capture signed-out auth screen.
- Capture home/dashboard with realistic recurring items.
- Capture upcoming bills screen.
- Capture insights screen.
- Capture premium/paywall screen.
- Capture waitlist landing page separately for web marketing use.

### Screens To Avoid In Store Shots

- owner-only `Waitlist insights`
- internal-looking settings states with launch/admin actions visible
- paywall states that still show explicit testing/dev language

### Screenshot Data Workflow

- Owner accounts can now use `Settings -> Load launch demo data`.
- This replaces current recurring items with a curated launch-friendly set.
- Loading launch demo data also enables a cleaner presentation mode for launch-facing screens.
- Use it before capturing:
  - Home
  - Upcoming
  - Insights
  - Paywall context

3. App icon preview
- iPhone: verify launcher icon clarity and padding.
- Android: verify adaptive icon masking and background.
- Web: verify favicon clarity in browser tabs.

4. Browser title and favicon
- Signed-out web should show: `BillMinder | Create account`
- Signed-in web should show: `BillMinder | Home`
- Landing page should show: `BillMinder | Waitlist`
- Confirm favicon updates after hard refresh.

## Before Store Submission

- Replace temporary shared asset reuse with final optimized files if needed.
- Keep separate production-ready versions for:
  - app icon
  - adaptive icon
  - splash image
  - favicon
- Verify all assets at actual device size, not just in the filesystem.
