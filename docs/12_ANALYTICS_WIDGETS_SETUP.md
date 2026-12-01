# Analytics Widgets: Setup Guide

Three widgets were added to the manager's **Analytics** page, between the KPI cards and the existing charts:

- **Incident Frequency Trends**: how many incidents were reported per month (last 12) or per week (last 12), with a Monthly / Weekly switch.
- **Time to Resolution**: how many days incidents take from report to closure, by severity, with the slowest incidents listed.
- **Root Cause Distribution**: which root cause categories investigators recorded most.

They are plain database calculations. They do **not** use the ML service, so there is no model, no Docker profile and no database migration involved.

## 1. Where every file goes

Paths are from the repository root. Copy each file to the same path in your repo (the zip already has this layout).

| File | New or changed | What it does |
|---|---|---|
| `backend/src/modules/manager/analytics-metrics.ts` | **New** | The calculations: monthly and weekly buckets, average and median resolution days, root cause counts. Pure functions with no database access, so they are easy to test |
| `backend/src/modules/manager/manager.service.ts` | Changed | `getAnalytics()` now also loads the data for the three widgets (three extra queries in the same `Promise.all`) and returns `incidentTrend`, `resolutionTime` and `rootCauses` |
| `frontend/src/features/manager/api/manager.api.ts` | Changed | Adds the types for the three new parts of the analytics response |
| `frontend/src/features/manager/pages/ManagerAnalytics.tsx` | Changed | Draws the three new cards with the chart library already in the project (`recharts`) |
| `docs/04_API_REFERENCE.md`, `docs/09_DECISION_LOG.md`, `docs/12_ANALYTICS_WIDGETS_SETUP.md` | Changed / new | Documentation |

The existing endpoint `GET /api/manager/analytics` is reused: no new route, controller or permission. The existing numbers on the page are unchanged.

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

All three look only at **the manager's own department** (the same department filter as the rest of the Analytics page).

### Incident Frequency Trends
- Counts incidents by the date they were **reported** (`createdAt`). Your system has no separate "occurred at" time.
- Monthly shows the last 12 months, weekly the last 12 weeks (Monday to Sunday). Months and weeks with no incidents show 0, so the line does not skip.
- Dates are grouped in **UTC**. An incident reported shortly after midnight local time can fall on the neighbouring day.
- The last point is the current month or week, which is not finished yet. The text above the chart says "reported this month so far".

### Time to Resolution
- Counts all closed incidents. Resolution time = days from `createdAt` to `closedAt`; if `closedAt` is missing, the closure audit timestamp is used when available.
- Closed incidents without either timestamp are counted but excluded from the resolution-time calculations, with a message explaining why.
- Shows the **average** and the **median** for each severity. The median is next to the average because a few very slow cases pull the average up.
- "Slowest to close" lists the 5 longest, each linking to the incident.
- Severities with no closed incidents show "none closed".

### Root Cause Distribution
- Counts the incidents per root cause category. Investigators choose the category from a fixed list, so the groups are clean.
- Only investigated incidents have a root cause, so the card shows "X of Y investigated incidents have a root cause recorded". Y counts incidents that reached investigation or later (Investigating, Pending Action, Under Review, Closed).
- The chart shows the 8 biggest categories.

## 4. Empty states

A new department simply shows a message in each card: "No incidents were reported in this period", "No closed incidents yet" and "No root causes recorded yet". If closed records lack both closure timestamps, the resolution card explains that instead of claiming there are no closed incidents.

## 5. If something is wrong

| What you see | Cause and fix |
|---|---|
| The three new cards are missing | The backend was not rebuilt (an older backend does not send the new data, and the page hides the cards instead of failing). Run step 3 |
| The three cards are missing but the backend is new | The frontend was not rebuilt. Run `cd frontend && npm run build`, then `docker-compose up -d --build` |
| "Analytics Unavailable" (with a "Reconnect Analytics Engine" button) | The analytics request failed. Check `docker logs kairos_backend`, then press the button |
| Counts look one day off | Dates are grouped in UTC (see section 3) |
| Time to Resolution has no data | Check whether closed incidents have `closedAt` or an `INCIDENT_CLOSED` audit record; without either, their resolution duration cannot be calculated |
| Root Cause shows few incidents | Only investigated incidents have a root cause. That is the "X of Y" line |

## 6. Limits to know

- The trend covers the last 12 months or weeks. Time to Resolution covers all closed incidents, with no date filter yet.
- Root cause categories are counted as written. If the fixed list ever changes, old and new names will appear as separate bars.
- The chart colours and layout follow the existing Analytics page.
