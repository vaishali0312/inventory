# Inventory Database APIs (Task B)

## Database Schema
- **Suppliers**: id (PK AUTO), name, city
- **Inventory**: id (PK AUTO), supplier_id (FK to Suppliers.id), product_name, quantity (>=0), price (>0)

Relationship: One-to-many (supplier → inventory).

SQLite file: `inventory.db`

## Why SQL (SQLite)
Structured relational data with FK integrity, efficient JOINs/GROUP BY for query (total value per supplier). ACID transactions, no server needed.

## APIs
- POST /supplier `{name, city}` → {id}
- POST /inventory `{supplier_id, product_name, quantity, price}` (validates rules/supplier)
- GET /inventory → all with supplier details
- GET /inventory/grouped → suppliers w/ total_value = SUM(qty*price) DESC

## Optimization Suggestion
CREATE INDEX idx_supplier_product ON inventory(supplier_id, product_name); for fast supplier/product queries. For scale, partition by city or use PostgreSQL TimescaleDB.

## Run
cd inventory-db && npm install && npm start
Test with Postman/cURL.

