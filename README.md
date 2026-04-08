# Zeerostock Inventory Search

## Setup
1. Install dependencies: `npm init -y && npm i express cors`
2. Start server: `node server.js`
3. Open `index.html` in browser

## Search Logic
- Loads data from `data.json`.
- GET /search?q=&category=&minPrice=&maxPrice=
- Filters:
  - `q`: Case-insensitive partial match on product name
  - `category`: Case-insensitive exact match
  - `minPrice/maxPrice`: Numeric range check
- Combines filters (AND logic); no filters returns all.
- Frontend fetches API, displays table or "No results".

## Edge Cases
- Empty q: Searches all (or filters others)
- Invalid prices: Ignored if non-numeric (parseFloat NaN > false)
- No matches: Empty array → "No results found"

## Performance Improvement for Large Datasets
Add indexing (e.g., category map, trie for names) or migrate to PostgreSQL with full-text search/GIN indexes for O(1) category lookups and fast partial matches on millions of records.

