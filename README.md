# FindLost (findlost.in)

Free lost & found helper for Indian cities. One static page (index.html) hosted on GitHub Pages.

## Files
- index.html: the whole app (map twin, checklist, posters, feed, found reports, team console)
- supabase_setup.sql: run once in Supabase SQL Editor (tables, safety rules, team admins, learning view)
- CNAME: the custom domain for GitHub Pages
- tests/: stress test notes and script

## Settings (top of the script in index.html)
- SUPABASE_URL, SUPABASE_ANON_KEY: from Supabase → Project Settings → API (the anon key is safe to publish; the database rules protect the data)
- ADMIN_EMAILS: who sees the Team tab (also add them to the admins table)
- GEOAPIFY_KEY: restrict it to findlost.in in the Geoapify dashboard
- WHATSAPP: number that receives requests

## Live services
OpenStreetMap Overpass (desks, police, places), OSRM (roads), Open-Meteo (rain), Geoapify (search, tiles), Supabase (login, cases, feed).

## Learning loop
Every case ends as found (with where it turned up) or stopped. The outcome_stats view counts these per
item × place type, and the app blends them into its odds (beta-binomial, 10 pseudo-cases of prior).
Expert weights and field reports from the Team console are stored on each case for later calibration.
