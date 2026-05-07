# Chhito Maps

Chhito Maps is a mobile app for Nepal, initially focused on Kathmandu Valley, that helps people discover, view, record, verify, and share practical local shortcuts.

This repository contains the Expo React Native pilot MVP app and product/backend planning documentation.

## Setup

### Mobile App

Install dependencies:

```bash
npm install
```

Create a local `.env` file from the example:

```bash
copy .env.example .env
```

Add your Google Maps / Places key:

```bash
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
EXPO_PUBLIC_USE_MOCK_DATA=true
EXPO_PUBLIC_API_BASE_URL=http://localhost:4000
```

Do not commit real API keys.

## Run The App

Start Expo:

```bash
npm start
```

Run on a target:

```bash
npm run android
npm run ios
npm run web
```

Verify the project:

```bash
npm run typecheck
npx expo-doctor
```

### Backend

```bash
cd backend
npm install
copy .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run seed
npm run dev
```

If PostgreSQL is not ready yet:

```bash
cd backend
npm run seed:dry
npm run dev
```

Health check:

```bash
curl http://localhost:4000/health
```

### Admin Panel

```bash
cd admin
npm install
copy .env.example .env
npm run dev
```

Open:

```text
http://localhost:3001
```

## Current Features

- Google Places destination search using `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`
- Google-Maps-like route search panel with separate `From` and `To` fields
- Current location can be used as the `From` point
- Manual From/To text entry works when Google Places is unavailable
- Tap map to set From, set To, or start navigation preview to the tapped point
- Map screen with demo and locally submitted shortcuts
- Current location support with `expo-location`
- GPS shortcut recording with Start, Pause, Resume, Stop, and Discard
- Live route polyline preview while recording
- GPS accuracy and captured point count indicators
- Manual shortcut creation through a demo draft route
- Photo proof upload using `expo-image-picker`
- Required shortcut submission fields for pilot-quality data
- Local shortcut saving with verification status set to `Unverified`
- Local verification/report actions:
  - Worked for me
  - Route blocked
  - Unsafe
  - Private road
  - Wrong information
- Local Admin Review tab:
  - pending shortcuts
  - approve shortcut
  - reject shortcut
  - mark verified
  - hide shortcut
- Pilot Feedback tab:
  - route accuracy feedback
  - app usability feedback
  - bug report
  - feature suggestion
  - rating out of 5
- Export local shortcuts and feedback as JSON
- Profile counts for submitted shortcuts, saved shortcuts, worked-for-me actions, and reports

## Pilot Testing Instructions

Use this app with 10-20 real users before backend development.

Recommended pilot flow:

1. Install and run the app on each tester device.
2. Confirm Google Places search works with the local API key.
3. Ask each tester to search one destination.
4. Ask each tester to record or manually add at least one public shortcut.
5. Require photo proof and landmark instructions for every submitted shortcut.
6. Ask testers to use Worked for me or report buttons on at least one route.
7. Use the Admin tab to approve, reject, verify, or hide local submissions.
8. Use the Pilot Feedback tab to collect feedback and ratings.
9. Export JSON from each device after testing.

Detailed checklist:

- `docs/Pilot_Testing_Checklist.md`

## Search And Map Selection

Route search works from the top map search panel:

1. Tap `Search From and To`.
2. Enter a `From` and `To` location.
3. Use `Use Current Location` to fill From with the device location.
4. Use `Map` beside either field to choose that point by tapping the map.
5. If Google Places API is configured, typing 3 or more characters shows place suggestions.
6. If no API key is configured, manual text entry and map tap selection still work.
7. Tap `Start Journey` to discover shortcuts on the route.
8. Choose `View` to inspect a shortcut or `Use Shortcut` to start navigation preview.

Tapping the map directly also offers:

- Set as From
- Set as To
- Start navigation here

Demo route:

- From: `Sanepa`
- To: `Baneshwor`
- Expected: 12 demo shortcuts available from Sanepa to Baneshwor.

## Export Data Instructions

Local export is available in the Pilot Feedback tab.

Steps:

1. Open the Feedback tab.
2. Tap `Export Shortcuts + Feedback JSON`.
3. Share or save the JSON using the device share sheet.
4. Collect exports from pilot devices for backend migration planning.

Export includes:

- user-created shortcuts
- saved shortcut IDs
- worked-for-me shortcut IDs
- reported shortcut IDs
- pilot feedback
- export timestamp and counts

## Local Storage Approach

The pilot MVP uses `@react-native-async-storage/async-storage`.

The local storage implementation lives in:

- `src/storage/shortcutStore.ts`
- `src/context/LocalShortcutContext.tsx`

## Documentation

- Product specification: `docs/Chhito_Maps_App_Specification.md`
- Backend integration plan: `docs/Backend_Integration_Plan.md`
- Backend setup: `docs/Backend_Setup.md`
- Admin panel guide: `docs/Admin_Panel_Guide.md`
- Pilot testing checklist: `docs/Pilot_Testing_Checklist.md`

## Known Limitations

- No backend is connected yet.
- Backend and admin foundations exist, but mobile still defaults to local/demo data with `EXPO_PUBLIC_USE_MOCK_DATA=true`.
- No login or multi-device sync exists yet.
- Admin review is local-only and only affects this device.
- Google Places search requires a valid `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`.
- Manual route creation currently uses a draft route instead of draggable custom pins.
- Photo URIs are stored locally; photos are not uploaded to cloud storage yet.
- Local reports and pilot feedback are stored only on the device.
- GPS accuracy can vary heavily in dense gallis, indoor areas, and between tall buildings.
- `react-native-maps` is primarily intended for native mobile targets; web behavior may need extra handling later.

## Known Navigation Limitation

- Current app supports navigation preview only.
- Start Navigation highlights the selected route or From/To preview, centers the map, shows instruction cards, and provides previous/next instruction controls.
- Full turn-by-turn GPS navigation will be implemented in a future backend/maps phase.

## Known Pending Features

- Real turn-by-turn GPS guidance
- Google Directions/Routes API route geometry for searched From/To pairs
- Draggable manual route editing
- Backend sync and multi-device accounts
- Cloud photo upload
- Server-side admin moderation

## Next Backend Phase

Recommended backend phase:

1. Add a backend API with Node/NestJS or Express.
2. Add PostgreSQL + PostGIS for route storage and geospatial queries.
3. Add authentication and contributor profiles.
4. Sync local shortcut submissions and pilot feedback to backend review queues.
5. Move admin review, approval, rejection, and report moderation to the server.
6. Add cloud photo storage.
7. Add route verification rules and contributor trust scoring.
