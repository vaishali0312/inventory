const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));  // Serve static files like index.html

// Load inventory data
async function loadData() {
  try {
    const dataPath = path.join(__dirname, 'data.json');
    const data = await fs.readFile(dataPath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error loading data:', err);
    return [];
  }
}

// GET /search endpoint
app.get('/search', async (req, res) => {
  try {
    const { q, category, minPrice, maxPrice } = req.query;
    const inventory = await loadData();

    let results = inventory.filter(item => {
      const nameMatch = !q || item.name.toLowerCase().includes(q.toLowerCase());
      const categoryMatch = !category || item.category.toLowerCase() === category.toLowerCase();
      const price = item.price;
      const priceMatch = (!minPrice || price >= parseFloat(minPrice)) &&
                         (!maxPrice || price <= parseFloat(maxPrice));

      return nameMatch && categoryMatch && priceMatch;
    });

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

