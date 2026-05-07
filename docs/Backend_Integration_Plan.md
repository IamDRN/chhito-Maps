# Chhito Maps Backend Integration Plan

## 1. Goal

Prepare Chhito Maps to move from local pilot storage to a production backend without changing the core mobile UX. The backend should support shortcut submissions, route verification, reports, photo proof, admin moderation, user accounts, and future route discovery at Kathmandu Valley scale.

This plan is for backend readiness only. The current app should continue using local storage during pilot testing.

## 2. Recommended Backend Architecture

Recommended architecture:

- Mobile app: Expo React Native
- API server: Node.js with NestJS or Express
- Database: PostgreSQL with PostGIS
- Cache: Redis
- Object storage: S3-compatible storage such as AWS S3, Google Cloud Storage, or Cloudflare R2
- Authentication: phone OTP or email/social login
- Admin panel: Next.js web app
- Monitoring: Sentry and structured logs
- Analytics: PostHog, Firebase Analytics, or Mixpanel

High-level flow:

```text
Mobile App
  |
  | HTTPS REST/JSON
  v
API Server
  |
  +-- PostgreSQL + PostGIS
  +-- Object Storage
  +-- Redis Cache
  +-- Google Maps APIs
  |
  v
Admin Panel
```

## 3. Database Schema

### users

- id
- name
- phone_number
- email
- avatar_url
- preferred_language
- preferred_travel_mode
- contribution_score
- trust_level
- role: user, moderator, admin
- created_at
- updated_at

### shortcuts

- id
- name
- area
- description
- start_point geography(Point, 4326)
- end_point geography(Point, 4326)
- route_line geography(LineString, 4326)
- supported_modes text[]
- road_condition
- road_width
- safety_level
- lighting_condition
- best_time_to_use
- landmark_instruction
- safety_warning
- verification_status
- review_status
- is_hidden
- submitted_by_user_id
- approved_by_user_id
- created_at
- updated_at
- last_verified_at

### shortcut_photos

- id
- shortcut_id
- uploaded_by_user_id
- storage_key
- public_url
- caption
- latitude
- longitude
- created_at

### shortcut_reports

- id
- shortcut_id
- reported_by_user_id
- reason: blocked, unsafe, private_road, wrong_information
- message
- status: open, reviewed, resolved, dismissed
- reviewed_by_user_id
- created_at
- resolved_at

### shortcut_verifications

- id
- shortcut_id
- user_id
- action: worked_for_me
- created_at

### saved_shortcuts

- id
- user_id
- shortcut_id
- created_at

### pilot_feedback

- id
- user_id
- feedback_type
- rating
- message
- related_shortcut_id
- tester_area
- app_version
- device_info
- created_at

### admin_actions

- id
- admin_user_id
- action_type
- target_type
- target_id
- previous_value jsonb
- new_value jsonb
- notes
- created_at

## 4. API Endpoints

### Auth

- `POST /auth/request-otp`
- `POST /auth/verify-otp`
- `POST /auth/logout`
- `GET /auth/me`

### Shortcuts

- `GET /shortcuts`
- `GET /shortcuts/nearby`
- `GET /shortcuts/route-corridor`
- `GET /shortcuts/:id`
- `POST /shortcuts`
- `PATCH /shortcuts/:id`
- `DELETE /shortcuts/:id`

### Photos

- `POST /uploads/presign`
- `POST /shortcuts/:id/photos`
- `DELETE /shortcuts/:id/photos/:photoId`

### Verification and Reports

- `POST /shortcuts/:id/worked-for-me`
- `POST /shortcuts/:id/reports`
- `GET /shortcuts/:id/reports`

### Saved Shortcuts

- `GET /me/saved-shortcuts`
- `POST /me/saved-shortcuts/:shortcutId`
- `DELETE /me/saved-shortcuts/:shortcutId`

### Pilot Feedback

- `POST /pilot-feedback`
- `GET /admin/pilot-feedback`

### Admin

- `GET /admin/shortcuts/pending`
- `PATCH /admin/shortcuts/:id/approve`
- `PATCH /admin/shortcuts/:id/reject`
- `PATCH /admin/shortcuts/:id/verify`
- `PATCH /admin/shortcuts/:id/hide`
- `GET /admin/reports`
- `PATCH /admin/reports/:id`
- `GET /admin/analytics`

## 5. Authentication Plan

MVP recommendation:

- Use phone number OTP for Nepal-first usability.
- Allow anonymous local pilot use until backend launch.
- Convert local-only users to authenticated accounts later.
- Store tokens securely using Expo SecureStore when backend auth is added.

Roles:

- user: submit, save, verify, report
- moderator: review reports and submitted shortcuts
- admin: full approval, hiding, category management, analytics

## 6. Admin Panel Plan

The admin panel should be a Next.js web app.

Core screens:

- Pending shortcut review
- Shortcut detail with map, photos, and metadata
- Report queue
- Hidden/rejected routes
- User/contributor trust
- Pilot feedback dashboard
- Analytics by area and travel mode

Admin actions:

- approve
- reject
- mark verified
- hide
- edit metadata
- resolve reports
- flag private or unsafe routes

## 7. Photo Storage Plan

Recommended approach:

- Store original images in S3-compatible object storage.
- Use pre-signed upload URLs.
- Save storage keys and public URLs in `shortcut_photos`.
- Generate small thumbnails for admin and mobile list views.
- Strip sensitive EXIF metadata unless needed for verification.
- Apply file size and content type limits.

Photo rules:

- Minimum one photo for new pilot submissions.
- Require additional photo proof for disputed routes.
- Allow admin removal of inappropriate or unsafe photos.

## 8. Google Maps API Usage Plan

Current mobile app:

- Google Places autocomplete for destination search.
- Google Maps base map through `react-native-maps`.

Backend phase:

- Use Places API for search support where needed.
- Use Routes API or Directions API for baseline time comparison.
- Cache route comparisons where allowed.
- Avoid excessive server-side route recalculation.
- Keep Chhito Maps shortcut polylines in the app database rather than depending on Google road data.

Environment variables:

- `GOOGLE_MAPS_API_KEY`
- `GOOGLE_PLACES_API_KEY`

Client keys should be restricted by bundle ID / package name and API scope.

## 9. PostGIS Usage Plan

PostGIS should power route discovery.

Use cases:

- Find shortcuts near current location.
- Find shortcuts near a searched route corridor.
- Filter shortcuts by bounding box.
- Detect duplicate shortcut submissions.
- Calculate route length.
- Query by area and mode.

Important indexes:

- GiST index on `shortcuts.route_line`
- GiST index on `shortcuts.start_point`
- GiST index on `shortcuts.end_point`

Example queries:

- Shortcuts within 500 meters of user location.
- Shortcuts whose route line intersects a route corridor buffer.
- Potential duplicates within 20 meters and similar start/end points.

## 10. Deployment Plan

Recommended first production setup:

- API: Render, Fly.io, Railway, AWS ECS, or Google Cloud Run
- Database: managed PostgreSQL with PostGIS
- Object storage: S3 or Cloudflare R2
- Admin panel: Vercel or same cloud provider
- CI/CD: GitHub Actions
- Error tracking: Sentry

Environments:

- local
- staging
- production

Release strategy:

- Start with staging API.
- Import pilot JSON data into staging.
- Validate data model and admin review.
- Move approved data into production.

## 11. Security Considerations

- Never hardcode API keys.
- Restrict Google API keys.
- Validate all route submissions server-side.
- Rate-limit route submissions and reports.
- Scan uploaded photo types and sizes.
- Strip or control EXIF metadata.
- Use role-based access control for admin endpoints.
- Keep admin action audit logs.
- Avoid exposing exact user movement history publicly.
- Let users delete their own submissions where legally required.
- Hide routes with private-road or safety reports until reviewed.

## 12. Migration From Local Pilot Data

The app exports local shortcuts and feedback as JSON.

Backend migration steps:

1. Collect JSON exports from pilot testers.
2. Normalize route polyline data.
3. Upload photos or map local photo references manually for the pilot import.
4. Import shortcuts as `Pending` or `Approved` depending on review.
5. Import pilot feedback into `pilot_feedback`.
6. Run duplicate detection.
7. Admin review before public launch.
