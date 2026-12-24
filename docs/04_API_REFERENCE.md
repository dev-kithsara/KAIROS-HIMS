# API Reference

## Incidents (Manager Workflow)
- `GET /api/incidents/department/:departmentId` - Get all incidents for a department
- `PATCH /api/incidents/:id/accept` - Accept an OPEN incident
- `PATCH /api/incidents/:id/reject` - Reject an OPEN incident (Body: `{ reason: string }`)
- `PATCH /api/incidents/:id/assign-investigator` - Assign investigator (Body: `{ investigatorId: number }`)
- `PATCH /api/incidents/:id/assign-action-owner` - Assign action owner (Body: `{ actionOwnerId: number }`)
- `PATCH /api/incidents/:id/review` - Mark as UNDER_REVIEW
- `PATCH /api/incidents/:id/close` - Close the incident

## Risk Prediction (Manager Workflow)
All three endpoints are department-scoped like the other manager endpoints (an incident in another department returns 404) and return the same `data` shape:

`{ prediction, override, finalLevel }`
- `prediction`: `{ available: true, assessment: { totalScore, riskLevel, computedLevelBeforeFloor, insufficientHistory, breakdown } }`, or `{ available: false, reason, message }` when the ML service is down.
- `override`: the manager's human override `{ level, reason, overriddenBy, overriddenAt, aiLevelAtOverride, aiScoreAtOverride }`, or `null`.
- `finalLevel`: the override level if there is one, otherwise the AI level, otherwise `null`.

Endpoints:
- `GET /api/manager/incidents/:id/risk-assessment` - AI prediction plus any override. Always HTTP 200 (an ML-service outage is reported as `available: false`).
- `PUT /api/manager/incidents/:id/risk-override` - Body `{ "level": "Low|Medium|High|Critical", "reason": "min 10 characters" }`. Works even if the ML service is offline. Rejected with 409 on a CLOSED incident. Writes an audit entry (`RISK_OVERRIDDEN`).
- `DELETE /api/manager/incidents/:id/risk-override` - Removes the override (back to the AI level). 400 if there is none, 409 on a CLOSED incident. Writes an audit entry (`RISK_OVERRIDE_REVERTED`).

Settings: `AI_SERVICE_URL` (default `http://localhost:8001`) and `AI_SERVICE_TIMEOUT_MS` (default `8000`).

## Lessons Learned Library (Manager Workflow)
- `GET /api/manager/lessons/search?q=<text>` - Searches the lessons recorded when incidents were reviewed. `q` must be 2 to 200 characters.
  - Lessons are shared knowledge, so the search covers the whole organisation (it is not limited to the manager's department).
  - Always HTTP 200. Success: `{ success: true, data: { available: true, query, results: [{ lesson, category, department, matchPercent }] } }`. `results` can be empty.
  - If the ML service is down or returns something unexpected: `{ success: true, data: { available: false, reason, message } }`.
  - The id and title of the incident a lesson came from are deliberately not returned.

## Manager Analytics
- `GET /api/manager/analytics` - Analytics for the manager's own department. Returns `summary` (the five KPI numbers) and six widget blocks. The widget blocks are optional for the frontend, so an older backend does not break the page.
  - `incidentTrend`: `{ monthly, weekly }`, each a list of `{ period, label, count }`. The last 12 months and last 12 weeks (Monday start), empty periods are 0, dates grouped in UTC, counted by report date.
  - `resolutionTime`: `{ closedCount, bySeverity: [{ severity, count, avgDays, medianDays }], slowest: [{ id, title, severity, days }] }`. Days from report to closure, closed incidents only. `slowest` has up to 5 entries.
  - `rootCauses`: `{ items: [{ category, count }], recordedCount, investigatedCount }`. `items` is the top 8, biggest first.
  - `openAgeing`: `{ openCount, counts: { onTrack, dueSoon, overdue }, slaDays, oldest: [{ id, title, severity, status, ageDays, slaDays, band }] }`. Open means not Closed and not Rejected. `ageDays` counts from the report date. `slaDays` is the target per severity (placeholder values, set in `SLA_DAYS` in `analytics-metrics.ts`). `band` is `ON_TRACK`, `DUE_SOON` (75% of the target or more) or `OVERDUE` (past the target). `oldest` is the 8 most overdue.
  - `controlEffectiveness`: `{ total, counts: { effective, partiallyEffective, ineffective }, needsAttention: [{ id, incidentId, incidentTitle, controlType, effectiveness, failureReason, requiredImprovement }] }`. Counts control records, not incidents. `needsAttention` has up to 5 entries, ineffective first.
  - `severityCorrections`: `{ reviewedCount, changedCount, raised, lowered, keptFirstRatingPercent, recent: [{ incidentId, title, from, to, date }] }`. Built from the audit log (`RECORD_CORRECTED`). `keptFirstRatingPercent` is `null` until something has been reviewed.
  - The earlier `workflowStages`, `severityProfile` and `topCategories` fields were removed together with the three page sections that used them.