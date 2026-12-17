# Comeback Kid Workout

A responsive, installable web app for strength, nutrition and body-composition tracking.

## Included
- Daily dashboard for calories, macros, weight and training
- Manual food diary with quantities and macros
- Barcode lookup using Open Food Facts; camera scanning where supported
- Resistance training log for exercise, sets, reps, load and notes
- Body-weight and waist measurement history
- Editable goals, including 175 lb and 8% body-fat targets
- Seven-entry weight average and estimated composition calculations
- JSON export/import backup
- Local browser storage and basic offline caching

## Run locally
Serve this folder over HTTP, for example: `python3 -m http.server 8000`, then open `http://localhost:8000`.

## Accuracy and privacy
Open Food Facts can contain incomplete product data. Verify against the package label. Household-volume conversions are not guessed because food densities differ. Calorie maintenance and body-fat percentage are estimates. Lean mass is calculated from entered weight and body-fat estimate, not directly measured. Exercise calories are not inferred from sets and reps. Data is stored in this browser only; there is no login or cloud sync in this version. Export backups regularly.