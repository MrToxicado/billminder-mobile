# Pre-Launch Cleanup

This file tracks what should be reviewed or reset before BillMinder is released publicly.

## Goal

Start launch with clean production-facing data while keeping the working schema, policies, and owner access intact.

## Keep

- database schema
- row-level security policies
- owner/admin access setup
- app code and environment structure
- Supabase project
- RevenueCat project configuration

## Reset Before Release

### Validation Data

- clear `landing_events`
- clear `waitlist_signups` if you want a fully fresh public launch

Suggested SQL:

```sql
delete from landing_events;
delete from waitlist_signups;
```

### Test Accounts

Review whether you want to remove:
- test auth users
- test `profiles`
- test `recurring_items`

Important:
- do not blindly delete real owner/admin accounts
- make sure any owner email needed for internal access remains usable

### App Content

Review and clean:
- demo or seeded recurring items created only for testing
- placeholder support text
- temporary preview-only copy
- test waitlist entries made by you

## Backup First

Before deleting anything, export useful validation data if you want to keep the learnings:

- waitlist emails
- pain point selections
- source/campaign trends
- landing funnel metrics

## Recommended Release Sequence

1. Export useful validation data from Supabase.
2. Confirm which test users should be kept or removed.
3. Clear validation/test tables.
4. Recheck owner-only access after cleanup.
5. Verify the app still works with clean data.
6. Launch with fresh public-facing state.

## Notes

- If waitlist users are valuable for launch outreach, do not delete them automatically.
- A “clean release” does not always mean “delete everything.” Sometimes the better move is to keep real interested users and only remove fake/test entries.
