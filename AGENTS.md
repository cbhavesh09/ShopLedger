# Repository Guidelines

## Project Structure

ShopLedger is a Node.js and Express POS app for sales, inventory, Khata credit, and printable GST invoices. `server.js` serves the browser UI in `public/`, mounts the routers in `routes/` under `/api`, and serves printable invoices at `/orders/:id/invoice`. Put request parsing and HTTP responses in `routes/` and business logic in `lib/`. Shop, tax, and coupon settings live in `config.js`. The app reads and writes `data/db.json` through `lib/store.js`. See [the architecture diagram](docs/architecture.svg) for the order flow.

## Local Development

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`. Open `http://localhost:3000` or set the `PORT` environment variable to use another port.
- `npm test` is a placeholder that exits with an error. The repo has no configured build, lint, or test runner.

## Coding Style

Match the surrounding JavaScript. Use two-space indentation, single-quoted strings, semicolons, and CommonJS (`require` and `exports`). Follow the existing `camelCase` naming for functions and variables, and use lowercase module filenames such as `pricing.js`. Reuse the existing helpers for stock, discounts, tax, and persistence.

## Testing Changes

No automated suite, coverage threshold, or test naming convention is configured. Before exercising write endpoints, use a disposable checkout because order placement, cancellation, and settlements update `data/db.json`. For billing changes, check a mixed-GST cart with a capped coupon and compare the preview, saved order, printable invoice, and reconciliation report. For Khata or inventory changes, verify the saved balance and stock after both placement and cancellation.

## Commits and Pull Requests

Match the history with short, lowercase, descriptive subjects such as `support hsn gst slabs and coupon maxDiscount caps`. In the PR, explain the behavior change and list verification steps. Link the issue when available and include screenshots for UI or invoice layout changes. Keep customer records and credentials out of examples and screenshots.
