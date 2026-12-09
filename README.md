# BuildWise — Construction Project Cost Estimation System

A responsive construction cost management application built around the seven modules in the project brief.

## Run the application

**No npm install is required.** This is a browser-based project.

1. Extract `BuildWise_Construction_Cost_Estimation_System.zip`.
2. Open the `BuildWise` folder.
3. Double-click `index.html` to launch the application in Chrome or Edge.

If your browser blocks the remote Three.js module when opening a local file, start a simple local server from the `BuildWise` folder:

```powershell
py -m http.server 8000
```

Then open http://localhost:8000

No Node.js, npm, PowerShell execution-policy changes, database, or API key are required. An internet connection is needed to load the Three.js module from its CDN and Google Fonts; all non-3D dashboard features still work if the 3D library cannot load.

## Included project modules

1. **Project overview** — portfolio KPIs, project list, budget performance chart and cost allocation.
2. **Cost estimation form** — project details, direct cost inputs, contingency and tax calculations, cost per sq. ft., and saved estimates.
3. **Material cost calculator** — editable material rows, quantity × rate, wastage allowance, add/remove rows and CSV export.
4. **Labour cost calculator** — trade/role, worker count, working days, wage, overtime calculations, add/remove rows and CSV export.
5. **Budget comparison** — planned vs actual by category, variance, utilization, health indicators and editable actuals.
6. **Expense analysis** — expense ledger, categories, payment methods, filters, totals, category mix and CSV export.
7. **Financial reports** — financial summary, budget health, auto-generated observations, CSV download and print-to-PDF.

## Digital Twin dashboard edition

The overview page has a cinematic dark digital-twin workspace inspired by futuristic construction command-center dashboards:
- Central interactive Three.js scene with three illuminated high-rise towers, multiple tower cranes, holographic facade edges, animated orbit rings, floating site nodes and particles.
- Pointer-responsive 3D model; click the focus icon in the model toolbar to recenter the scene.
- Left project timeline panel with milestone progress and a miniature Gantt-style schedule.
- Right resource allocation panel with live workforce count, budget utilization, material cost mix and equipment allocation.
- The digital-twin resource figures read from the editable project data in the application. The milestone schedule and 3D geometry are illustrative demo visuals, not a live BIM/CAD integration.

## Additional features

- Premium construction-management dashboard with responsive desktop, tablet and mobile layouts.
- Interactive Three.js 3D building and tower-crane scene with lighting, orbit ring, floating particles and pointer-responsive movement.
- CSS 3D building illustration and animated interface accents as a visual fallback if WebGL or the CDN is unavailable.
- Live cost calculations and Indian Rupee (INR) formatting.
- Browser `localStorage` persistence. Changes remain saved in the same browser on the same device.
- CSV exports for cost modules and reports.
- Print-friendly financial report.
- Sample construction projects and sample line items so the dashboard is populated on first launch.

## Important project notes

This is a complete front-end demonstration/prototype. It stores data in browser localStorage and uses illustrative sample data. It does not include user authentication, multi-user collaboration, cloud database, vendor price feeds, or cloud backup. Before production deployment, connect an approved backend/database, implement user roles and audit logs, configure backups, and have local tax and accounting assumptions reviewed. The configurable tax/GST percentage is a calculation input, not tax advice.

## Files

- `index.html` — app layout and all seven module views
- `styles.css` — responsive design, charts, 3D-inspired effects and animations
- `app.js` — calculations, state management, persistence, tables, reports and exports
- `scene3d.js` — interactive Three.js construction scene
