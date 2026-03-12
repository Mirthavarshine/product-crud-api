# Product Management (DummyJSON)

Simple Product Management CRUD web app built with:
- HTML (semantic)
- CSS
- Vanilla JavaScript (ES6 modules)
- DummyJSON API as backend

## Run
Because this project uses ES modules (`type="module"`), open it with a local server.

Examples:
- VS Code / Cursor: use a Live Server extension
- Or from the `product-management` folder:
  - `python3 -m http.server 5173`
  - then open `http://localhost:5173`

## Notes
- DummyJSON simulates create/update/delete (it returns responses, but doesn’t persist changes).
- Only `js/api.js` uses `fetch()` (all other modules import API functions).

