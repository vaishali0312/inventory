const express = require('express');
const cors = require('cors');
const { db, initDb } = require('./db');

const app = express();
const PORT = 3001; // Different port from previous project

app.use(cors());
app.use(express.json());

async function startServer() {
  try {
    await initDb();
    console.log('DB initialized');
  } catch (err) {
    console.error('DB init error:', err);
  }
}

// POST /supplier {name, city}
app.post('/supplier', (req, res) => {
  const { name, city } = req.body;
  if (!name || !city) {
    return res.status(400).json({ error: 'name and city required' });
  }
  db.run('INSERT INTO suppliers (name, city) VALUES (?, ?)', [name, city], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

// POST /inventory {supplier_id, product_name, quantity, price}
app.post('/inventory', (req, res) => {
  const { supplier_id, product_name, quantity, price } = req.body;
  if (!supplier_id || !product_name || quantity === undefined || price === undefined) {
    return res.status(400).json({ error: 'supplier_id, product_name, quantity, price required' });
  }
  if (quantity < 0 || price <= 0) {
    return res.status(400).json({ error: 'quantity >= 0, price > 0 required' });
  }
  // Check supplier exists
  db.get('SELECT id FROM suppliers WHERE id = ?', [supplier_id], (err, supplier) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!supplier) return res.status(400).json({ error: 'Invalid supplier_id' });
    db.run(
      'INSERT INTO inventory (supplier_id, product_name, quantity, price) VALUES (?, ?, ?, ?)',
      [supplier_id, product_name, quantity, price],
      function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID });
      }
    );
  });
});

// GET /inventory (all)
app.get('/inventory', (req, res) => {
  db.all(`
    SELECT i.*, s.name as supplier_name, s.city 
    FROM inventory i 
    JOIN suppliers s ON i.supplier_id = s.id
  `, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// GET /inventory/grouped: grouped by supplier total_value DESC
app.get('/inventory/grouped', (req, res) => {
  db.all(`
    SELECT s.name, s.city, SUM(i.quantity * i.price) as total_value
    FROM suppliers s
    LEFT JOIN inventory i ON s.id = i.supplier_id
    GROUP BY s.id
    ORDER BY total_value DESC NULLS LAST
  `, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

startServer();

app.listen(PORT, () => {
  console.log(`Server on http://localhost:${PORT}`);
});

