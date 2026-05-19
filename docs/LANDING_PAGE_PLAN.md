# Landing Page Validation Plan

**Last reviewed:** 2026-05-19

This file tracks the lightweight validation path for BillMinder while Apple and Google store setup is pending.

## Goal

Validate demand before store launch by collecting waitlist signups from a web-first landing page.

## Core Promise

`Never miss a bill or surprise subscription renewal again.`

## Current Implementation

- web visitors see a dedicated landing page before auth
- landing page includes:
  - product positioning
  - key benefits
  - waitlist form
  - optional pain-point capture
- waitlist submissions are stored in Supabase
- landing interactions are now tracked in `landing_events`
  - page view
  - hero waitlist CTA click
  - open preview click
  - waitlist submit attempt / success / error

## Waitlist Data Model

Stored in `waitlist_signups` with:
- email
- market
- source
- biggest_pain_point
- referrer
- device_type
- campaign
- note
- created_at

## Landing Analytics Model

Stored in `landing_events` with:
- event_name
- session_id
- market
- source
- path
- referrer
- pain_point
- metadata
- created_at

## Next Validation Questions

- are visitors willing to leave an email?
- what money frustration do they describe most often?
- does the current headline convert, or does it need stronger wording?

## Future Enhancements

- thank-you page or success state on web
- simple analytics dashboard / query pack
- screenshot/mockup section
- testimonials or early-user quotes
