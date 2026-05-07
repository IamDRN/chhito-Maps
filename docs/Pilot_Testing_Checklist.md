# Chhito Maps Pilot Testing Checklist

## 1. Pilot Goal

Validate whether Chhito Maps helps real users discover, record, review, and trust local shortcut routes in Kathmandu Valley.

The pilot should test the app with 10-20 real users before backend development begins.

## 2. Recommended Test Group

Recruit 10-20 users:

- 4-6 scooter or bike commuters
- 3-5 walking users or students
- 2-4 car users
- 2-3 delivery riders or frequent local travelers
- 1-2 users unfamiliar with the selected test area

Include both technical and non-technical users.

## 3. Areas To Test

Start with 3-5 dense areas where shortcuts are common:

- Patan / Pulchowk / Patan Dhoka
- Koteshwor / New Baneshwor / Shantinagar
- Kirtipur inner roads
- Imadol / Gwarko
- Chabahil / Boudha

Avoid testing unsafe, private, or restricted roads.

## 4. Test Scenarios

### Scenario A: Search Destination

- Search a destination using Google Places.
- Confirm the app moves the map to the selected destination.
- Check whether nearby shortcuts are understandable.

### Scenario B: Record A Shortcut

- Start GPS recording.
- Walk or ride through a known public shortcut.
- Pause and resume once.
- Stop recording.
- Confirm the polyline looks reasonable.

### Scenario C: Submit Shortcut

Tester should fill:

- shortcut name
- area name
- supported travel modes
- road condition
- road width
- safety level
- lighting condition
- best time to use
- landmark instruction
- photo proof

### Scenario D: Verify Or Report Shortcut

Tester should use:

- Worked for me
- Route blocked
- Unsafe
- Private road
- Wrong information

### Scenario E: Admin Review

Pilot moderator should:

- open Admin tab
- approve a valid shortcut
- reject an invalid shortcut
- mark one shortcut verified
- hide one unsafe/private shortcut

### Scenario F: Submit Pilot Feedback

Tester should submit:

- route accuracy feedback
- app usability feedback
- bug report
- feature suggestion
- rating out of 5

### Scenario G: Export Data

Pilot moderator should:

- open Pilot Feedback tab
- tap export JSON
- share or save the exported local data

## 5. Shortcut Submission Checklist

A submitted shortcut is acceptable for pilot review if:

- It is publicly accessible.
- It does not require trespassing.
- It has at least two GPS points.
- It has a clear route name.
- It has a clear area name.
- It includes correct travel modes.
- It includes road condition and width.
- It includes safety and lighting details.
- It includes best time to use.
- It includes landmark-based directions.
- It includes at least one photo proof.

## 6. Feedback Form Questions

Ask testers:

- Was the route shown accurately on the map?
- Was the GPS recording understandable?
- Were the shortcut fields easy to fill?
- Were the travel mode labels clear?
- Were the safety/report options clear?
- Did landmark-based instructions feel useful?
- What confused you?
- What would stop you from using this app regularly?
- What feature should be added before public launch?
- Overall rating from 1 to 5.

## 7. Success Metrics

Target pilot success:

- 10-20 users complete testing.
- At least 30 local shortcuts submitted.
- At least 20 shortcuts approved by moderator.
- At least 80% of testers can submit a shortcut without help.
- Average app rating is 4.0 or higher.
- Less than 20% of recorded routes have unusable GPS traces.
- At least 10 useful feedback entries are collected.
- At least 1 JSON export is generated successfully per test group.

## 8. Known Limitations During Pilot

- No backend sync.
- No login.
- Data is stored only on each device.
- Photos are local file URIs.
- Admin review is local-only.
- Search requires a valid Google API key.
- Start Navigation is still a placeholder.
- Manual route creation uses a demo draft route.
- GPS may drift in narrow gallis or near tall buildings.

## 9. Pilot Moderator Notes

Before testing:

- Install the app on test devices.
- Add Google API key through environment config.
- Explain that unsafe/private routes should not be submitted.
- Choose test routes in daylight where possible.

After testing:

- Export local JSON from each device.
- Collect screenshots of major bugs.
- Review submitted shortcuts for duplicates.
- Summarize top 5 usability issues.
- Decide which shortcuts should seed the backend database.
