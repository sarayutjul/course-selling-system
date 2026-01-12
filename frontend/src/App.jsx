import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import CourseDetail from './pages/CourseDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Admin from './pages/Admin';

function App() {
  return (
    <AuthProvider>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/course/:id" element={<CourseDetail />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
        <footer style={{
          borderTop: '1px solid var(--border-color)',
          padding: '32px 0',
          textAlign: 'center',
          color: 'var(--text-secondary)',
          marginTop: '64px'
        }}>
          <div className="container">
            &copy; 2024 EduPro Inc. All rights reserved.
          </div>
        </footer>
      </div>
    </AuthProvider>
  );
}

export default App;
