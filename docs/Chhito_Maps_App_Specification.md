# Chhito Maps Mobile App Specification

## 1. Executive Summary

Chhito Maps is a mobile map application for Nepal, initially focused on Kathmandu Valley, that helps users discover, view, record, verify, and share local shortcut routes. Unlike standard map apps that prioritize official roads and vehicle routing, Chhito Maps focuses on practical local movement: galli roads, narrow alleys, walking paths, two-wheeler passages, small bridges, canalside routes, informal road links, and landmark-based directions.

The app should feel like a simplified Google Maps experience, but with a community-powered shortcut layer. Users can search for a destination, view available shortcuts by travel mode, understand whether a route is suitable for walking, bikes/scooters, or cars, and receive clear warnings such as "only suitable for two-wheelers", "not safe at night", or "private road reported".

The long-term product vision is to become Nepal's trusted local navigation layer, where community knowledge, local landmarks, and verified route conditions improve everyday travel.

## 2. Problem Statement

People in Kathmandu Valley often know faster routes through gallis, small bridges, chowks, local shops, schools, temples, and informal roads. However, these routes are frequently missing from Google Maps or are not described in ways locals actually use.

Common problems:

- Google Maps misses narrow gallis, informal shortcuts, canalside paths, and pedestrian links.
- Route instructions are often road-name based, while many Nepali users navigate by landmarks.
- Roads that are fine for bikes may be impossible for cars.
- Users do not know whether a shortcut is safe, open, blocked, private, muddy, dark, or under construction.
- Local shortcut knowledge is scattered across memory, word of mouth, and informal directions.

Chhito Maps solves this by collecting and verifying local shortcut routes with travel mode suitability, road condition details, photos, landmarks, warnings, and community feedback.

## 3. Target Users

Primary users:

- Daily commuters inside Kathmandu Valley
- Students walking or using scooters
- Office workers trying to save time
- Delivery riders and gig workers
- Taxi, ride-sharing, and two-wheeler riders
- Local residents who know neighborhood shortcuts
- Visitors or people new to a neighborhood

Initial geographic focus:

- Kathmandu, Lalitpur, and Bhaktapur
- High-density areas such as New Baneshwor, Koteshwor, Patan, Balkhu, Kalanki, Boudha, Chabahil, Gongabu, Thamel, Kirtipur, Imadol, Sanepa, Jawalakhel, and Bhaktapur inner roads

## 4. User Personas

### Persona 1: Daily Scooter Commuter

Name: Ankit  
Location: Koteshwor to New Baneshwor  
Goal: Save 10-15 minutes during traffic  
Needs:

- Bike-friendly shortcuts
- Warnings for stairs, dead ends, and very narrow gallis
- Real-time or recent route condition updates

Example use case: Ankit searches "Koteshwor to Baneshwor" and sees a two-wheeler shortcut through a local galli that avoids main road traffic.

### Persona 2: Student Walker

Name: Priya  
Location: Patan  
Goal: Find safe walking shortcuts to college  
Needs:

- Walking paths and alley routes
- Lighting and safety information
- Landmark-based directions

Example use case: Priya chooses a walking route that says, "Go straight from the temple, turn right after the blue gate, then cross the small bridge."

### Persona 3: Delivery Rider

Name: Suman  
Location: Kathmandu Valley  
Goal: Complete deliveries faster  
Needs:

- Fast two-wheeler routes
- Road width and blockage status
- Saved shortcuts by area

Example use case: Suman saves a verified bike shortcut near Chabahil that avoids traffic during evening rush hour.

### Persona 4: Car Driver

Name: Ramesh  
Location: Lalitpur  
Goal: Avoid unusable narrow roads  
Needs:

- Four-wheeler eligibility
- Width details
- Turn difficulty and parking constraints

Example use case: Ramesh avoids a shortcut marked "two-wheelers only, cars cannot pass."

### Persona 5: Local Contributor

Name: Maya  
Location: Kirtipur  
Goal: Help others discover useful local paths  
Needs:

- Easy route recording
- Photo and landmark upload
- Contribution score and verified badge

Example use case: Maya records a walking shortcut beside a school and adds the note, "Not recommended after heavy rain."

## 5. Core App Objectives

- Help users find practical local shortcut routes.
- Distinguish walking, two-wheeler, and four-wheeler accessibility.
- Use local landmark-based instructions alongside map navigation.
- Collect community-submitted shortcut data.
- Verify route accuracy and safety through community and admin review.
- Reduce route discovery friction with a clean map-first interface.
- Build trust using photos, reports, freshness, verification status, and contributor reputation.

## 6. Feature List With Detailed Explanation

### 6.1 Map Interface

The home screen should open directly to a map view.

Capabilities:

- Show current user location.
- Search start point and destination.
- Use Google Maps as base map.
- Display available shortcuts as colored overlays.
- Show shortcut markers with clear icons.
- Filter routes by walking, two-wheeler, and four-wheeler.
- Show route cards with time, distance, safety, and verification status.

Suggested visual language:

- Walking: green dotted route with walking icon
- Two-wheeler: blue route with scooter/bike icon
- Four-wheeler: orange route with car icon
- Unsafe or reported issue: red warning marker
- Unverified route: dashed line
- Verified route: solid line with verified badge

### 6.2 Shortcut Route Discovery

When a user searches for a destination, Chhito Maps should show normal road routing plus available shortcut options.

Route details should include:

- Estimated travel time
- Estimated time saved versus normal route
- Distance
- Supported modes
- Route confidence
- Condition summary
- Key warnings

Example:

Shortcut: "Shantinagar Galli to Baneshwor Back Road"  
Mode: Walking and two-wheeler  
Time saved: 7 minutes  
Warning: Very narrow, cars cannot pass  
Instruction: "Turn left from Mama ko Kirana Pasal and go straight until the yellow school wall."

### 6.3 Shortcut Details Page

Each shortcut should have a dedicated detail screen.

Fields:

- Shortcut name or local reference
- Start point and end point
- Route polyline
- Supported travel modes
- Road/path condition
- Approximate width
- Safety level
- Lighting condition
- Traffic level
- Best time to use
- Photos
- User notes
- Landmark-based directions
- Verification status
- Last updated date
- Reports and warnings
- Contributor name or anonymous label
- "Worked for me" count

Example condition values:

- Road condition: paved, gravel, muddy, stairs, broken, under construction
- Width: walking only, bike only, small car possible, two-way car possible
- Safety: safe, caution, unsafe, unknown
- Lighting: good, average, dark at night, unknown
- Traffic: low, medium, high, rush-hour blocked

### 6.4 Add / Record Shortcut

Users can submit shortcuts in two ways:

1. GPS recording

- Tap "Record Shortcut"
- Select travel mode
- Start route recording
- Travel along the shortcut
- Stop recording at end point
- Review route on map
- Add photos, landmarks, notes, and conditions
- Submit for review

2. Manual pinning

- Pin start point
- Pin end point
- Draw or adjust route
- Add details and submit

Required submission inputs:

- Travel mode: walking, bike/scooter, car
- Route condition
- Width/narrowness
- Safety and lighting
- Landmark instructions
- Optional photos
- Whether the route crosses private property
- Best time to use

### 6.5 Community Verification

Community verification helps prevent fake, outdated, unsafe, or private routes.

User actions:

- Confirm shortcut exists
- Mark "worked for me"
- Upvote useful route
- Downvote incorrect route
- Report issue
- Add updated photo
- Suggest edit

Report reasons:

- Blocked
- Unsafe
- Private road
- Damaged road
- Incorrect route
- Not suitable for selected vehicle
- Temporarily closed
- Duplicate route
- Inappropriate content

Trust model:

- New route starts as "Submitted"
- After enough positive confirmations, it becomes "Community Verified"
- Admin can approve as "Officially Verified"
- Routes with many reports become "Needs Review" or "Hidden"

### 6.6 Navigation Instructions

Navigation should combine map-based and local landmark-based instructions.

Instruction types:

- Turn instruction: "Turn left after the temple"
- Landmark instruction: "Go beside Mama ko Kirana Pasal"
- Path warning: "Very narrow galli for 120 meters"
- Mode warning: "Two-wheelers can pass, cars cannot"
- Safety warning: "Not safe at night"
- Condition warning: "Road becomes muddy after rain"

Examples:

- "From Balkumari bridge, take the small road on the left beside the tea shop."
- "Go straight from the temple and turn right after the blue gate."
- "Cross the small bridge over the canal and continue straight."
- "Use this only for walking. There are stairs near the end."

The app should allow route contributors and moderators to attach instructions to specific route segments or GPS points.

### 6.7 User Profile

Profile features:

- Saved shortcuts
- Submitted shortcuts
- Contribution score
- Verified contributor badge
- Route edit history
- Reports submitted
- Preferred travel mode
- Language preference

Contribution score examples:

- Submit valid shortcut: +20
- Add useful photo: +5
- Confirm route condition: +3
- Report valid issue: +5
- Submit fake or rejected route: negative trust impact

### 6.8 Admin Panel

Admin panel should support moderation, safety, and data quality.

Features:

- Review submitted shortcuts
- Approve, reject, edit, or request more details
- View route polyline and photos
- Manage reports
- Flag unsafe, private, duplicate, or blocked routes
- Hide routes from public map
- Manage route condition categories
- Manage user reputation
- View route popularity and usage analytics
- Audit route edit history

## 7. User Journey

### Journey A: Find a Shortcut

1. User opens Chhito Maps.
2. App shows current location.
3. User searches destination, for example "Patan Hospital".
4. App shows normal route and available shortcuts.
5. User filters by scooter.
6. App shows a verified shortcut with 8 minutes saved.
7. User opens details and checks warnings.
8. User starts navigation.
9. App gives turn-by-turn and landmark-based instructions.
10. After arrival, user taps "Worked for me".

### Journey B: Submit a Shortcut

1. User taps Add Shortcut.
2. User chooses GPS recording.
3. User selects "walking" and starts recording.
4. User walks through a galli near Asan.
5. User stops recording.
6. User adds photos and instructions: "Turn from the old temple, pass the red shutter shop."
7. User marks route as walking only.
8. User submits.
9. Route enters moderation and community verification.

### Journey C: Report a Problem

1. User opens shortcut details.
2. User sees route marked bike-friendly.
3. User discovers the route is blocked by construction.
4. User taps Report.
5. User selects "Blocked / under construction".
6. User adds optional photo.
7. Route status changes to "Issue reported".
8. Admin reviews and updates status.

## 8. App Screens and UI Description

### 8.1 Splash / Loading Screen

- Chhito Maps logo
- Short loading state
- Permission checks for location

### 8.2 Onboarding

Purpose: Explain value and collect required permissions.

Screens:

- Discover local shortcuts
- Choose walking, bike, or car routes
- Help verify routes for the community
- Enable location permission

Keep onboarding short and skippable.

### 8.3 Home Map Screen

Main screen components:

- Full-screen map
- Search bar at top
- Current location button
- Mode filter chips: Walk, Bike, Car
- Floating Add Shortcut button
- Bottom route preview sheet when routes are available

UX note: The map should remain the main focus. Avoid heavy cards or visual clutter.

### 8.4 Search Screen

Fields:

- Start point
- Destination
- Recent searches
- Saved places
- Popular landmarks

Examples:

- "Maitighar Mandala"
- "Patan Dhoka"
- "Boudha Stupa"
- "Kalanki Chowk"

### 8.5 Route Options Screen

Displays:

- Normal route
- Shortcut routes
- Time saved
- Suitability by mode
- Warnings
- Verification status

Example card:

Name: "Pulchowk Back Galli Shortcut"  
Time saved: 6 min  
Modes: Walk, Bike  
Status: Community Verified  
Warning: Narrow, avoid at night

### 8.6 Navigation Screen

Displays:

- Active route
- Next instruction
- Landmark text
- Distance to next turn
- Warning banners
- Re-center button
- End navigation button

Example instruction:

"In 40m, turn right after the blue gate. Road becomes narrow for bikes."

### 8.7 Shortcut Detail Screen

Displays:

- Map preview
- Route name
- Mode badges
- Verification status
- Photos
- Conditions
- Landmark instructions
- Reports
- Save button
- Start navigation button
- Worked for me button
- Report issue button

### 8.8 Add Shortcut Screen

Modes:

- Record with GPS
- Add manually

Required sections:

- Route points
- Travel modes
- Conditions
- Landmark instructions
- Photos
- Safety and privacy confirmation

### 8.9 Recording Screen

Displays:

- Live GPS trail
- Timer
- Distance
- Pause/resume
- Finish recording
- GPS accuracy indicator

### 8.10 Report Shortcut Screen

Report categories:

- Blocked
- Unsafe
- Private
- Incorrect
- Damaged
- Not suitable for selected mode
- Duplicate
- Other

### 8.11 Profile Screen

Displays:

- User info
- Contribution score
- Badge
- Saved shortcuts
- Submitted shortcuts
- Reports
- Settings

### 8.12 Admin Web Panel

Responsive web dashboard for moderators.

Screens:

- Submission queue
- Shortcut review detail
- Reports queue
- User management
- Analytics
- Category management

## 9. UX Principles

- Map first: the map should be the center of the product.
- Simple decisions: show whether a shortcut is useful, safe, and suitable at a glance.
- Local language mindset: support natural Nepali-style landmark instructions.
- Trust before scale: verification, reports, and freshness matter more than route count.
- Context-aware UI: show warnings only when relevant.
- Minimal clutter: use icons, badges, and bottom sheets instead of dense overlays.
- Fast actions: save, report, confirm, and start navigation should require few taps.
- Accessibility: readable text, high contrast, large touch targets, clear icons.
- Future bilingual support: design content fields for English and Nepali.

## 10. Data Model / Database Schema Suggestion

### Users

- id
- name
- phone_number or email
- profile_photo_url
- preferred_language
- preferred_travel_mode
- contribution_score
- trust_level
- is_verified_contributor
- created_at
- updated_at

### Shortcuts

- id
- name
- description
- start_latitude
- start_longitude
- end_latitude
- end_longitude
- route_polyline
- area_name
- supported_modes
- road_condition
- width_category
- safety_level
- lighting_condition
- traffic_level
- best_time_to_use
- verification_status
- status
- submitted_by_user_id
- approved_by_admin_id
- worked_count
- upvote_count
- downvote_count
- report_count
- last_verified_at
- created_at
- updated_at

### ShortcutSegments

- id
- shortcut_id
- segment_order
- segment_polyline
- instruction_text
- landmark_name
- warning_type
- supported_modes
- created_at

### ShortcutPhotos

- id
- shortcut_id
- uploaded_by_user_id
- photo_url
- caption
- latitude
- longitude
- created_at

### ShortcutReports

- id
- shortcut_id
- reported_by_user_id
- report_type
- description
- photo_url
- status
- reviewed_by_admin_id
- created_at
- resolved_at

### ShortcutVerifications

- id
- shortcut_id
- user_id
- verification_type
- comment
- created_at

Verification types:

- worked_for_me
- exists
- does_not_exist
- condition_changed
- unsafe

### SavedShortcuts

- id
- user_id
- shortcut_id
- created_at

### AdminActions

- id
- admin_user_id
- action_type
- target_type
- target_id
- previous_value
- new_value
- notes
- created_at

## 11. API Requirements

### Authentication APIs

- Sign up / log in
- OTP verification if using phone number
- Refresh session
- Logout

### Map and Route APIs

- Search places
- Get shortcut routes near route corridor
- Get shortcut details
- Get route options by mode
- Get route warnings
- Save shortcut

### Shortcut Submission APIs

- Create shortcut
- Upload route recording
- Upload photos
- Submit landmark instructions
- Edit submitted shortcut
- Delete draft shortcut

### Verification APIs

- Mark worked for me
- Upvote/downvote
- Confirm route exists
- Report issue
- Suggest route update

### Profile APIs

- Get profile
- Get saved shortcuts
- Get submitted shortcuts
- Get contribution history
- Update preferences

### Admin APIs

- List pending shortcuts
- Approve shortcut
- Reject shortcut
- Edit shortcut
- Hide shortcut
- Review reports
- Manage users
- View analytics

## 12. Google Maps API Usage Plan

Google Maps can be used as the base map and standard route provider, while Chhito Maps adds a custom shortcut layer.

Recommended APIs:

- Maps SDK for Android and iOS: display base map
- Places API: search destinations and landmarks
- Directions API or Routes API: compare normal route time
- Geocoding API: convert place names to coordinates
- Roads API: optional snapping for vehicle roads, but use carefully because many gallis may not exist in Google road data
- Distance Matrix API: compare estimated travel time for common route options

Custom Chhito Maps layer:

- Store shortcut polylines in own database.
- Display custom route overlays on top of Google Maps.
- Use Google route as baseline.
- Find shortcuts near the user's route corridor.
- Estimate time saved by comparing Google route with shortcut-enhanced route.

Cost management:

- Cache place search and route results where allowed.
- Limit route recalculation frequency.
- Use server-side batching for route comparisons.
- Avoid unnecessary map loads in background.
- Monitor API usage by endpoint.
- Consider OpenStreetMap-based alternatives for some future layers if Google Maps cost becomes too high.

## 13. Shortcut Submission and Verification Workflow

### Submission States

- Draft
- Submitted
- Under Review
- Community Visible / Unverified
- Community Verified
- Admin Verified
- Needs Review
- Hidden
- Rejected

### Workflow

1. User records or manually adds a shortcut.
2. User adds route mode, condition, photos, and landmark instructions.
3. System validates required fields.
4. Route enters Submitted state.
5. Basic automated checks run:
   - Duplicate route detection
   - Impossible GPS jumps
   - Private/restricted area risk
   - Missing start/end points
   - Suspicious user reputation
6. Route becomes visible as Unverified or enters admin review depending on risk score.
7. Community users confirm, use, report, or downvote.
8. Route becomes Community Verified after enough positive signals.
9. Admin can approve, reject, edit, hide, or mark unsafe/private.
10. Routes decay in confidence if not verified recently.

### Suggested Verification Logic

- 3 unique "worked for me" confirmations: increase confidence
- 5 positive confirmations and low reports: Community Verified
- 2 serious safety/private reports: Needs Review
- Admin approval: Admin Verified
- No confirmation for 6 months: stale route warning

## 14. Admin Panel Requirements

### Submission Review

- View route on map
- Compare with existing shortcuts
- Check photos and instructions
- Edit route details
- Approve, reject, or request correction

### Report Management

- Filter by severity
- View report photos
- View route history
- Mark report valid or invalid
- Hide route if serious

### Safety Controls

- Mark route as unsafe
- Mark route as private
- Restrict by travel mode
- Add warning banners
- Temporarily close route

### Analytics

- Most used shortcuts
- Most reported shortcuts
- Active contributors
- Areas with high shortcut demand
- Route verification rate

### Category Management

- Travel modes
- Road conditions
- Safety labels
- Warning types
- Area tags

## 15. Flowchart of User Interactions

```text
Open App
  |
  v
Home Map Screen
  |
  +-- Search Destination
  |     |
  |     v
  |   Select Start/Destination
  |     |
  |     v
  |   View Route Options
  |     |
  |     +-- Normal Route
  |     |
  |     +-- Shortcut Route Available
  |           |
  |           v
  |        Open Shortcut Details
  |           |
  |           +-- Start Navigation
  |           |     |
  |           |     v
  |           |  Follow Map + Landmark Instructions
  |           |     |
  |           |     v
  |           |  Arrive
  |           |     |
  |           |     v
  |           |  Tap "Worked for me"
  |           |
  |           +-- Save Shortcut
  |           |
  |           +-- Report Issue
  |
  +-- Add Shortcut
        |
        +-- Record With GPS
        |     |
        |     v
        |   Travel Route
        |     |
        |     v
        |   Add Details + Photos + Landmarks
        |     |
        |     v
        |   Submit for Verification
        |
        +-- Add Manually
              |
              v
            Pin Start/End + Draw Route
              |
              v
            Add Details + Photos + Landmarks
              |
              v
            Submit for Verification
```

## 16. Potential Challenges in Implementation

### GPS Accuracy in Narrow Gallis

Kathmandu's dense buildings and narrow gallis can cause GPS drift. A user may appear on the wrong road or inside a building.

Mitigation:

- Show GPS accuracy meter while recording.
- Smooth GPS traces.
- Allow manual route correction after recording.
- Use photos and landmarks as supporting proof.
- Avoid over-snapping to Google roads because many shortcuts may not exist there.

### Fake or Low-Quality Routes

User-generated data can include fake, duplicated, unsafe, or spam routes.

Mitigation:

- User reputation scoring
- Duplicate detection
- Community confirmation
- Admin review
- Report thresholds
- Photo and landmark requirements for risky routes

### Private Roads and Restricted Areas

Some shortcuts may pass through private property, gated communities, schools, temples, construction areas, or restricted paths.

Mitigation:

- Ask submitters to confirm the route is public.
- Add report type "private road".
- Hide routes with serious private access reports.
- Admin moderation for sensitive areas.

### Google Maps API Cost

Map, Places, and routing usage can become expensive as users grow.

Mitigation:

- Cache route comparisons.
- Use efficient request limits.
- Avoid recalculating every few seconds.
- Monitor usage by feature.
- Consider hybrid map data strategies later.

### Offline Usage

Network can be unreliable in some areas or during travel.

Mitigation:

- Cache recently viewed routes.
- Save favorite shortcuts offline.
- Store minimal route polyline, instructions, and warnings locally.
- Future: downloadable area packs.

### Safety Concerns

Some shortcuts may be dark, isolated, slippery, unsafe at night, or risky during rain.

Mitigation:

- Safety and lighting fields
- Time-based warnings
- Weather-sensitive notes
- Report unsafe route
- Avoid recommending low-trust shortcuts at night

### Landmark Data Quality

Landmarks can change: shops close, gates are repainted, construction changes roads.

Mitigation:

- Allow users to update landmark instructions.
- Add last updated date.
- Show "landmark may have changed" on stale routes.
- Encourage multiple landmarks per instruction.

## 17. Suggested Tech Stack

### Mobile App

Recommended: Flutter or React Native

Flutter benefits:

- Strong cross-platform performance
- Good map and location plugin ecosystem
- Consistent UI across Android and iOS

React Native benefits:

- Large developer ecosystem
- Easier hiring for JavaScript/TypeScript teams
- Strong integration with web-based admin tools

Suggested choice: Flutter for mobile app if performance and map smoothness are priorities; React Native if the team is stronger in JavaScript/TypeScript.

### Backend

- Node.js with NestJS or Express
- PostgreSQL with PostGIS for geospatial queries
- Redis for caching
- Object storage for photos, such as AWS S3, Google Cloud Storage, or Cloudflare R2

### Admin Panel

- Next.js or React
- Map view with Google Maps JavaScript API
- Role-based admin access

### Infrastructure

- Google Cloud Platform, AWS, or DigitalOcean
- CI/CD using GitHub Actions
- Error tracking with Sentry
- Analytics with Firebase Analytics, Mixpanel, or PostHog

### Database

PostgreSQL + PostGIS is strongly recommended because shortcut search depends heavily on geospatial queries such as:

- Find shortcuts near user
- Find shortcuts near route corridor
- Detect duplicate route lines
- Search by area
- Calculate route length

## 18. MVP Feature Scope

The MVP should focus on proving whether users find, submit, and trust shortcut routes.

### MVP Mobile Features

- User location on map
- Search destination
- View nearby shortcuts
- Shortcut detail page
- Filter by walking, bike, car
- Start/end point and route polyline display
- Basic landmark instructions
- Add shortcut by GPS recording
- Add photos
- Submit route conditions
- Worked for me button
- Report route
- Saved shortcuts
- Basic user profile

### MVP Admin Features

- Login for admins
- Review submitted shortcuts
- Approve/reject shortcuts
- Edit route metadata
- View reports
- Hide unsafe/private routes

### MVP Exclusions

- Full real-time traffic
- Fully offline maps
- Advanced turn-by-turn voice navigation
- Complex gamification
- Public social feed
- AI-based route generation

## 19. Future Feature Scope

- Nepali and English bilingual UI
- Voice navigation in Nepali
- Offline saved area maps
- Contributor leaderboard
- Verified local guide program
- Delivery rider mode
- School/college walking safety mode
- Rain and road condition alerts
- AI-assisted landmark instruction cleanup
- Route freshness reminders
- Integration with public transport stops
- Business landmark partnerships
- Area-based shortcut packs
- Emergency-safe route mode
- Web map version

## 20. Security, Privacy, and Safety Considerations

### Location Privacy

- Do not publicly show a user's live location.
- Ask permission before recording GPS.
- Allow users to submit anonymously or with display name.
- Avoid exposing contributor home patterns.
- Store only necessary location data.

### Route Safety

- Do not recommend low-trust shortcuts as primary routes.
- Show warnings clearly before navigation.
- Hide routes with serious safety or private-property reports.
- Add special caution for night-time use.

### User Content Safety

- Moderate photos and text.
- Prevent abusive landmark names or inappropriate content.
- Rate-limit submissions and reports.
- Keep admin audit logs.

### Data Integrity

- Track edit history.
- Use contributor trust levels.
- Detect duplicate and suspicious submissions.
- Require re-verification for stale routes.

### Legal and Ethical Considerations

- Avoid encouraging trespassing.
- Clearly mark private or restricted routes.
- Include disclaimers that route conditions can change.
- Provide easy reporting for unsafe content.

## 21. Monetization Possibilities

Monetization should not reduce trust or make safety information paid.

Possible models:

- Sponsored local business landmarks, clearly labeled
- Premium offline shortcut packs for power users
- Delivery rider subscription with saved route tools
- B2B route insights for logistics companies
- Local ads near search results, carefully limited
- Verified business listings
- API access for delivery or mobility partners

Avoid:

- Hiding safety warnings behind payment
- Prioritizing paid routes over safer routes
- Overloading the map with ads

## 22. Development Roadmap

### Phase 1: Discovery and Validation

Duration: 2-4 weeks

- Interview commuters, students, riders, and drivers
- Identify top 5 pilot areas in Kathmandu Valley
- Manually collect 50-100 known shortcuts
- Validate route attributes and terminology
- Create low-fidelity UX flows

### Phase 2: MVP Design and Prototype

Duration: 3-5 weeks

- Design mobile map-first experience
- Design shortcut detail and submission flows
- Build clickable prototype
- Test with local users
- Refine route condition categories

### Phase 3: MVP Development

Duration: 8-12 weeks

- Build mobile app foundation
- Integrate Google Maps
- Build backend with PostGIS
- Build shortcut discovery APIs
- Build GPS route recording
- Build submission and reporting
- Build admin review panel

### Phase 4: Pilot Launch

Duration: 4-6 weeks

- Launch in selected areas such as Patan, Baneshwor, Koteshwor, or Kirtipur
- Seed verified shortcuts
- Recruit early contributors
- Monitor reports and safety issues
- Measure usage and route success

### Phase 5: Trust and Scale

Duration: 6-12 weeks

- Improve verification logic
- Add contribution score
- Add stale route detection
- Improve route matching and time-saved calculation
- Expand to more Kathmandu Valley areas

### Phase 6: Growth Features

Duration: ongoing

- Add Nepali language support
- Improve offline saved routes
- Add voice instructions
- Add local guide program
- Explore monetization partnerships

## Landmark-Based Navigation Strategy

Landmark-based navigation should be treated as a first-class data layer, not just free-text notes.

Recommended approach:

- Allow contributors to add landmarks at specific points on the route.
- Store landmark name, type, photo, coordinates, and instruction text.
- Support landmark categories such as shop, temple, school, gate, bridge, chowk, tree, water tank, and building.
- Let moderators edit unclear instructions.
- Let users report outdated landmarks.
- Combine generated map instructions with human landmark text.

Example structured instruction:

- Coordinate: 27.6901, 85.3420
- Landmark type: shop
- Landmark name: Mama ko Kirana Pasal
- Instruction: "Take the left side from Mama ko Kirana Pasal."
- Mode warning: "Bike can pass, car cannot."

Fallback instruction style:

If GPS is weak or the map is ambiguous, show local instruction cards:

1. "Start from the temple gate."
2. "Walk straight through the narrow galli for about 2 minutes."
3. "Turn right after the blue gate."
4. "Cross the small bridge."
5. "Continue until you reach the main road near the school."

## Success Metrics

Product metrics:

- Number of submitted shortcuts
- Percentage of verified shortcuts
- Shortcut usage count
- Worked-for-me rate
- Report rate per route
- Average time saved
- Search-to-navigation conversion
- Repeat weekly users

Quality metrics:

- Route rejection rate
- Duplicate submission rate
- Safety report rate
- Stale route percentage
- Admin review time

Community metrics:

- Active contributors
- Verified contributors
- Contributions per area
- Report resolution time

## Recommended MVP Positioning

Chhito Maps should launch with a clear promise:

"Find and share local shortcuts in Kathmandu Valley, with real-world landmark directions and travel-mode warnings."

The MVP should focus less on replacing Google Maps and more on adding the missing local shortcut intelligence layer that Nepali users already rely on every day.
