# Analytics Widgets: Setup Guide

The manager's **Analytics** page now shows the KPI cards and six widgets:

1. **Incident Frequency Trends**: incidents reported per month (last 12) or per week (last 12), with a Monthly / Weekly switch.
2. **Time to Resolution**: days from report to closure by severity, with the slowest incidents.
3. **Root Cause Distribution**: the root cause categories investigators recorded most.
4. **Open Incidents Ageing**: how long open incidents have been open, against a target per severity.
5. **Control Effectiveness**: how well the safeguards (controls) worked, and which ones need attention.
6. **Severity Corrections**: how often the first severity rating had to be changed by a manager.

Three older sections were **removed**: Workflow Stage Distribution, Severity Risk Profile and Top Incident Categories.

These are plain database calculations. They do **not** use the ML service, so there is no model, no Docker profile and no database migration.

## 1. Where every file goes

Paths are from the repository root. Copy each file to the same path in your repo (the zip already has this layout).

| File | New or changed | What it does |
|---|---|---|
| `backend/src/modules/manager/analytics-metrics.ts` | **New** | The calculations for all six widgets. Pure functions with no database access, so they are easy to test. The ageing targets (`SLA_DAYS`) live here |
| `backend/src/modules/manager/manager.service.ts` | Changed | `getAnalytics()` loads the data for the six widgets in one `Promise.all` and no longer runs the three queries behind the removed sections |
| `frontend/src/features/manager/api/manager.api.ts` | Changed | Types for the widget data. The three removed types are gone |
| `frontend/src/features/manager/pages/ManagerAnalytics.tsx` | Changed | Draws the six cards with the chart library already in the project (`recharts`) and no longer draws the removed sections |
| `docs/04_API_REFERENCE.md`, `docs/09_DECISION_LOG.md`, `docs/12_ANALYTICS_WIDGETS_SETUP.md` | Changed / new | Documentation |

The existing endpoint `GET /api/manager/analytics` is reused: no new route, controller or permission.

```
KAIROS-HIMS/
├── backend/src/modules/manager/
│   ├── analytics-metrics.ts        (new)
│   └── manager.service.ts          (changed: getAnalytics)
├── frontend/src/features/manager/
│   ├── api/manager.api.ts          (changed)
│   └── pages/ManagerAnalytics.tsx  (changed)
└── docs/                           (documentation)
```

## 2. Install it (Docker)

From the repository root. If your Docker only has the newer command, write `docker compose` instead of `docker-compose`.

1. **Copy the files** into your repo, keeping their paths.
2. **Build the frontend** (your README requires this before the Docker build): `cd frontend && npm run build && cd ..`
3. **Rebuild and start:** `docker-compose up -d --build`
4. No migration is needed, and the ML service is not involved (no `--profile ml`).
5. Log in as a manager and open **Analytics**.

Without Docker: run the backend with `npm run dev` and the frontend with `npm run dev`.

## 3. How each widget is calculated

Every widget looks only at **the manager's own department**.

### Incident Frequency Trends
- Counts incidents by the date they were **reported** (`createdAt`). Your system has no separate "occurred at" time.
- Monthly shows the last 12 months, weekly the last 12 weeks (Monday to Sunday). Periods with no incidents show 0.
- Dates are grouped in **UTC**. An incident reported shortly after midnight local time can land on the neighbouring day.
- The last point is the current month or week, which is not finished yet ("reported this month so far").

### Time to Resolution
- Closed incidents only. Resolution time = days from `createdAt` to `closedAt`.
- Shows the **average** and the **median** per severity. The median is next to the average because a few very slow cases pull the average up.
- "Slowest to close" lists the 5 longest, each linking to the incident.

### Root Cause Distribution
- Counts incidents per root cause category. Investigators choose it from a fixed list, so the groups are clean.
- Only investigated incidents have a root cause, so the card shows "X of Y investigated incidents have a root cause recorded". Y counts incidents that reached investigation or later.
- Shows the 8 biggest categories.

### Open Incidents Ageing
- An incident is **open** when it is not Closed and not Rejected (a rejected incident is finished too).
- Age = days since the incident was **reported**.
- Each severity has a **target number of days**. These are **placeholders**: Critical 2, High 5, Medium 10, Low 20. They have not been agreed with the business. To change them, edit `SLA_DAYS` in `analytics-metrics.ts` (nothing else needs to change; the page reads the targets from the response).
- Status: **On track** (under 75% of the target), **Due soon** (75% up to and including the target), **Overdue** (past the target).
- The list shows the 8 incidents furthest past their target first, so a 3-day-old Critical incident ranks above a 10-day-old Low one. The tiles count all open incidents.

### Control Effectiveness
- Counts **control records** by rating (Effective, Partially Effective, Ineffective), not incidents: one incident can have several controls. There is no "Not tested" rating in your data.
- "Needs attention" lists up to 5 controls that did not fully work, ineffective first and newest first. It shows the control's failure reason, or the improvement needed if there is no failure reason.
- The control type is free text, so the widget shows it as written rather than grouping by type.

### Severity Corrections
- Built from the **audit log**: every time a manager corrects an incident record, the system stores the change. Entries that changed the severity are used.
- If one incident was corrected several times, only the net result counts (Low to High to Low is no change).
- **Reviewed** = incidents past the first review step, plus any incident corrected while still waiting for review. The big number is the share of reviewed incidents that kept their first severity rating.
- **Raised** means the severity ended higher than first reported (rated too low at first). **Lowered** means the opposite.
- "Recent changes" lists the latest 5 individual changes with the date.
- This measures corrections made by the manager through the record correction. It is not a comparison with a final severity after investigation, because no such value is stored.

## 4. Empty states

A new department shows a short message in each card (for example "No open incidents", "No controls recorded yet"). Nothing is blank or broken.

## 5. If something is wrong

| What you see | Cause and fix |
|---|---|
| The new cards are missing | The backend was not rebuilt (an older backend does not send the new data, and the page hides the cards instead of failing). Run step 3 |
| The new cards are missing but the backend is new | The frontend was not rebuilt. Run `cd frontend && npm run build`, then `docker-compose up -d --build` |
| "Analytics Unavailable" (with a "Reconnect Analytics Engine" button) | The analytics request failed. Check `docker logs kairos_backend`, then press the button |
| Counts look one day off | Dates are grouped in UTC (see section 3) |
| Every open incident shows Overdue | The placeholder targets are shorter than your real handling times. Set real targets in `SLA_DAYS` |
| Severity Corrections shows 100% | No manager has changed a severity yet, or the audit log is new |
| Time to Resolution has no data | No incident in your department is closed yet |

## 6. Limits to know

- The trend covers the last 12 months or weeks. The other widgets cover all time, with no date filter yet.
- Root cause categories are counted as written. If the fixed list ever changes, old and new names appear as separate bars.
- The ageing targets are placeholders until the business agrees real ones.
- Severity Corrections only reflects corrections recorded in the audit log.
