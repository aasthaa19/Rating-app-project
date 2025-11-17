const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

const dbPath = path.join(__dirname, 'database.json');

async function readDB() {
  try {
    const data = await fs.readFile(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { users: [], stores: [], ratings: [] };
  }
}

async function writeDB(data) {
  await fs.writeFile(dbPath, JSON.stringify(data, null, 2));
}

async function initializeDatabase() {
  const db = await readDB();
  
  if (db.users.length === 0) {
    const adminUser = {
      id: 1,
      name: 'System Administrator',
      email: 'admin@admin.com',
      password: 'Admin123!',
      address: 'System Address',
      role: 'admin',
      created_at: new Date().toISOString()
    };
    
    db.users.push(adminUser);
    await writeDB(db);
    console.log('✓ Admin user created');
  }
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
}

// ========== PUBLIC ROUTES ==========

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = await readDB();
    const user = db.users.find(u => u.email === email);
    
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    
    if (user.password !== password) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        address: user.address
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, address } = req.body;
    
    if (!name || !email || !password || !address) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    const db = await readDB();
    const existingUser = db.users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    
    const newUser = {
      id: Date.now(),
      name,
      email,
      password: password,
      address,
      role: 'user',
      created_at: new Date().toISOString()
    };
    
    db.users.push(newUser);
    await writeDB(db);
    
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// ========== ADMIN ROUTES ==========

app.get('/api/admin/dashboard', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const db = await readDB();
    res.json({
      totalUsers: db.users.length,
      totalStores: db.stores.length,
      totalRatings: db.ratings.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

app.get('/api/admin/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const db = await readDB();
    res.json(db.users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.post('/api/admin/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const { name, email, password, address, role } = req.body;
    
    const db = await readDB();
    const existingUser = db.users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    
    const newUser = {
      id: Date.now(),
      name,
      email,
      password: password,
      address,
      role: role || 'user',
      created_at: new Date().toISOString()
    };
    
    db.users.push(newUser);
    await writeDB(db);
    
    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create user' });
  }
});

app.get('/api/admin/stores', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const db = await readDB();
    res.json(db.stores);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stores' });
  }
});

app.post('/api/admin/stores', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const { name, email, address, owner_id } = req.body;
    
    const db = await readDB();
    const existingStore = db.stores.find(s => s.email === email);
    if (existingStore) {
      return res.status(400).json({ error: 'Store email already exists' });
    }
    
    const newStore = {
      id: Date.now(),
      name,
      email,
      address,
      owner_id: parseInt(owner_id),
      created_at: new Date().toISOString()
    };
    
    db.stores.push(newStore);
    await writeDB(db);
    
    res.status(201).json({ message: 'Store created successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create store' });
  }
});

// ========== USER ROUTES ==========

app.get('/api/stores', authenticateToken, async (req, res) => {
  try {
    const db = await readDB();
    
    const stores = db.stores.map(store => {
      const storeRatings = db.ratings.filter(r => r.store_id === store.id);
      const avgRating = storeRatings.length > 0 
        ? storeRatings.reduce((sum, r) => sum + r.rating, 0) / storeRatings.length 
        : 0;
      
      const userRating = db.ratings.find(
        r => r.store_id === store.id && r.user_id === parseInt(req.user.id)
      );
      
      return {
        ...store,
        average_rating: avgRating,
        user_rating: userRating ? userRating.rating : null
      };
    });
    
    res.json(stores);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stores' });
  }
});

app.post('/api/ratings', authenticateToken, async (req, res) => {
  try {
    const { store_id, rating } = req.body;
    const user_id = parseInt(req.user.id);
    
    const db = await readDB();
    
    const existingRatingIndex = db.ratings.findIndex(
      r => r.store_id === parseInt(store_id) && r.user_id === user_id
    );
    
    if (existingRatingIndex !== -1) {
      db.ratings[existingRatingIndex].rating = parseInt(rating);
    } else {
      db.ratings.push({
        id: Date.now(),
        user_id,
        store_id: parseInt(store_id),
        rating: parseInt(rating),
        created_at: new Date().toISOString()
      });
    }
    
    await writeDB(db);
    res.json({ message: 'Rating submitted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit rating' });
  }
});

// ========== START SERVER ==========

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  await initializeDatabase();
  console.log(`🚀 Server running on port ${PORT}`);
  console.log('📁 JSON database initialized');
  console.log('🔑 Default admin login: admin@admin.com / Admin123!');
  console.log('\n📋 Available routes:');
  console.log('  POST /api/login');
  console.log('  POST /api/register');
  console.log('  GET  /api/admin/dashboard');
  console.log('  GET  /api/admin/users');
  console.log('  POST /api/admin/users');
  console.log('  GET  /api/admin/stores');
  console.log('  POST /api/admin/stores');
  console.log('  GET  /api/stores');
  console.log('  POST /api/ratings');
});