# Stress test

Runs 80 random cases (10 cities × 7 places × 10 item types), with broken, empty and slow data feeds,
bad inputs (blank, negative, text hours, wrong coordinates), script-injection text, 70 posters with photos
(fills phone storage), the what-if tool and the team console. It fails on any page error, NaN/undefined
on screen, timeouts, or injected script running.

How to run (on a computer with Node and Chrome):
1. npm i puppeteer-core leaflet@1.9.4 leaflet.heat@0.2.0 @geoapify/geocoder-autocomplete@3.1.0 @supabase/supabase-js@2.119.2
2. Build a test copy of index.html that loads these libraries from node_modules and adds the fake-feed stub
   (Claude does this step when it re-runs the test).
3. node stress-test.js
