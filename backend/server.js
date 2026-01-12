const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool, init } = require('./database');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'super-secret-key-change-this-in-prod';

// Initialize DB
init();

// Middleware to authenticate token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Unauthorized: No token provided' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Forbidden: Invalid token' });
        req.user = user;
        next();
    });
};

// Register
app.post('/api/register', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            'INSERT INTO users (email, password_hash, created_at) VALUES (?, ?, NOW())',
            [email, hashedPassword]
        );

        // Auto login after register
        const token = jwt.sign({ id: result.insertId, email }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, user: { id: result.insertId, email } });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Email already exists' });
        }
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Login
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        const user = rows[0];

        if (!user) return res.status(400).json({ error: 'User not found' });

        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, user: { id: user.id, email: user.email } });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// === Admin APIs ===

// Admin Middleware
const authenticateAdmin = (req, res, next) => {
    authenticateToken(req, res, () => {
        // Hardcoded admin for simplicity as per plan
        if (req.user.email === 'admin@edupro.com') {
            next();
        } else {
            res.status(403).json({ error: 'Forbidden: Admin access required' });
        }
    });
};

// Stats
app.get('/api/admin/stats', authenticateAdmin, async (req, res) => {
    try {
        const [usersRes] = await pool.query('SELECT count(*) as count FROM users');
        const [coursesRes] = await pool.query('SELECT count(*) as count FROM courses');
        const [ordersRes] = await pool.query('SELECT count(*) as count FROM orders');
        const [revenueRes] = await pool.query(`
            SELECT SUM(c.price) as total
            FROM orders o
            JOIN courses c ON o.course_id = c.id
        `);

        res.json({
            users: usersRes[0].count,
            courses: coursesRes[0].count,
            orders: ordersRes[0].count,
            revenue: revenueRes[0].total || 0
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Users
app.get('/api/admin/users', authenticateAdmin, async (req, res) => {
    try {
        const [users] = await pool.query('SELECT id, email, created_at FROM users ORDER BY id DESC');
        res.json(users);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Orders
app.get('/api/admin/orders', authenticateAdmin, async (req, res) => {
    try {
        const [orders] = await pool.query(`
            SELECT o.id, o.date, u.email as user_email, c.title as course_title, c.price
            FROM orders o
            JOIN users u ON o.user_id = u.id
            JOIN courses c ON o.course_id = c.id
            ORDER BY o.id DESC
        `);
        res.json(orders);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Add Course
app.post('/api/courses', authenticateAdmin, async (req, res) => {
    const { title, description, price, image, features } = req.body;
    try {
        await pool.query(
            'INSERT INTO courses (title, description, price, image, features) VALUES (?, ?, ?, ?, ?)',
            [title, description, price, image, JSON.stringify(features || [])]
        );
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Delete Course
app.delete('/api/courses/:id', authenticateAdmin, async (req, res) => {
    try {
        await pool.query('DELETE FROM courses WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// === End Admin APIs ===

// Get all courses
app.get('/api/courses', async (req, res) => {
    try {
        const [courses] = await pool.query('SELECT * FROM courses');
        const coursesWithFeatures = courses.map(c => ({
            ...c,
            features: typeof c.features === 'string' ? JSON.parse(c.features || '[]') : c.features
        }));
        res.json(coursesWithFeatures);
    } catch (error) {
        console.error('Error fetching courses:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get single course
app.get('/api/courses/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
        const course = rows[0];
        if (course) {
            course.features = typeof course.features === 'string' ? JSON.parse(course.features || '[]') : course.features;
            res.json(course);
        } else {
            res.status(404).json({ error: 'Course not found' });
        }
    } catch (error) {
        console.error('Error fetching course:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Purchase course (Protected)
app.post('/api/purchase', authenticateToken, async (req, res) => {
    const { courseId } = req.body;
    if (!courseId) return res.status(400).json({ error: 'Missing courseId' });

    try {
        const [result] = await pool.query(
            'INSERT INTO orders (course_id, user_id, date) VALUES (?, ?, NOW())',
            [courseId, req.user.id]
        );
        console.log(`Order created for course ${courseId} by user ${req.user.id}`);
        res.json({ success: true, orderId: result.insertId });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ error: 'Failed to process purchase' });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
