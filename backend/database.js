const mysql = require('mysql2');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || 'rootpassword',
  database: process.env.DB_NAME || 'courses_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const promisePool = pool.promise();

const init = async () => {
  let retries = 5;
  while (retries) {
    try {
      console.log('Initializing database tables...');

      await promisePool.query(`
                CREATE TABLE IF NOT EXISTS courses (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    title VARCHAR(255) NOT NULL,
                    description TEXT,
                    price DECIMAL(10, 2),
                    image VARCHAR(255),
                    features JSON
                )
            `);

      await promisePool.query(`
                CREATE TABLE IF NOT EXISTS users (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    email VARCHAR(255) UNIQUE NOT NULL,
                    password_hash VARCHAR(255) NOT NULL,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);

      await promisePool.query(`
                CREATE TABLE IF NOT EXISTS orders (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    course_id INT,
                    user_id INT,
                    date DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users(id),
                    FOREIGN KEY (course_id) REFERENCES courses(id)
                )
            `);

      // Seed Courses if empty
      const [rows] = await promisePool.query('SELECT count(*) as count FROM courses');
      if (rows[0].count === 0) {
        console.log('Seeding courses...');
        const seedCourses = [
          {
            title: 'Complete Web Development Bootcamp',
            description: 'Learn HTML, CSS, JavaScript, Node.js and React from scratch.',
            price: 49.99,
            image: 'https://images.unsplash.com/photo-1593720213428-28a5b9e94613',
            features: JSON.stringify(['50 hours of video', 'Certificate of completion', 'Full lifetime access'])
          },
          {
            title: 'Advanced React Patterns',
            description: 'Master modern React concepts with hooks, context, and performance optimization.',
            price: 39.99,
            image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee',
            features: JSON.stringify(['Advanced Hooks', 'State Management', 'Performance Tuning'])
          },
          {
            title: 'Node.js Microservices Architecture',
            description: 'Build scalable and robust backend systems using Node.js and Docker.',
            price: 59.99,
            image: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97',
            features: JSON.stringify(['Docker & Kubernetes', 'Event-Driven Architecture', 'Scalability'])
          }
        ];

        for (const course of seedCourses) {
          await promisePool.query(
            'INSERT INTO courses (title, description, price, image, features) VALUES (?, ?, ?, ?, ?)',
            [course.title, course.description, course.price, course.image, course.features]
          );
        }
        console.log('Courses seeded.');
      } else {
        console.log('Courses already seeded.');
      }

      // If successful, break the loop
      break;

    } catch (error) {
      console.error('Database initialization failed:', error.message);
      retries -= 1;
      console.log(`Retries left: ${retries}`);
      if (retries === 0) {
        console.error('Could not connect to database after multiple retries.');
        process.exit(1);
      }
      // Wait 5 seconds before retrying
      await new Promise(res => setTimeout(res, 5000));
    }
  }
};

module.exports = { pool: promisePool, init };
