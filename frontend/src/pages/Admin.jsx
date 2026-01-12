import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import { Trash2, Plus } from 'lucide-react';

const Admin = () => {
    const { user, token } = useAuth();
    const navigate = useNavigate();
    const [tab, setTab] = useState('overview');
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [courses, setCourses] = useState([]);

    // Add Course Form State
    const [showAddCourse, setShowAddCourse] = useState(false);
    const [newCourse, setNewCourse] = useState({ title: '', description: '', price: '', image: '', features: '' });

    useEffect(() => {
        if (!user || user.email !== 'admin@edupro.com') {
            navigate('/');
        } else {
            fetchStats();
            fetchUsers();
            fetchOrders();
            fetchCourses();
        }
    }, [user, navigate]);

    const fetchStats = () => fetch('http://localhost:3000/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(setStats);
    const fetchUsers = () => fetch('http://localhost:3000/api/admin/users', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(setUsers);
    const fetchOrders = () => fetch('http://localhost:3000/api/admin/orders', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(setOrders);
    const fetchCourses = () => fetch('http://localhost:3000/api/courses').then(r => r.json()).then(setCourses);

    const handleDeleteCourse = async (id) => {
        if (!confirm('Are you sure you want to delete this course?')) return;
        await fetch(`http://localhost:3000/api/courses/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
        });
        fetchCourses();
    };

    const handleAddCourse = async (e) => {
        e.preventDefault();
        const features = newCourse.features.split(',').map(f => f.trim());
        await fetch('http://localhost:3000/api/courses', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ ...newCourse, features })
        });
        setShowAddCourse(false);
        setNewCourse({ title: '', description: '', price: '', image: '', features: '' });
        fetchCourses();
    };

    if (!user || !stats) return <div className="container" style={{ padding: '40px' }}>Loading Admin Panel...</div>;

    return (
        <div className="container" style={{ padding: '40px 24px' }}>
            <h1 style={{ marginBottom: '32px', fontSize: '2rem', fontWeight: 'bold' }}>Admin Dashboard</h1>

            <div style={{ display: 'flex', gap: '16px', marginBottom: '32px', borderBottom: '1px solid var(--border-color)' }}>
                {['overview', 'courses', 'users', 'orders'].map(t => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        style={{
                            padding: '12px 24px',
                            background: 'none',
                            borderBottom: tab === t ? '2px solid var(--primary)' : 'none',
                            color: tab === t ? 'var(--primary)' : 'var(--text-secondary)',
                            fontWeight: '600',
                            textTransform: 'capitalize'
                        }}
                    >
                        {t}
                    </button>
                ))}
            </div>

            {tab === 'overview' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
                    <StatCard title="Total Users" value={stats.users} />
                    <StatCard title="Total Orders" value={stats.orders} />
                    <StatCard title="Total Courses" value={stats.courses} />
                    <StatCard title="Total Revenue" value={`$${stats.revenue}`} />
                </div>
            )}

            {tab === 'courses' && (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
                        <Button onClick={() => setShowAddCourse(!showAddCourse)}>
                            <Plus size={18} style={{ marginRight: '8px' }} /> Add Course
                        </Button>
                    </div>

                    {showAddCourse && (
                        <div style={{ padding: '24px', background: '#f9fafb', borderRadius: '8px', marginBottom: '32px' }}>
                            <form onSubmit={handleAddCourse} style={{ display: 'grid', gap: '16px', maxWidth: '600px' }}>
                                <input placeholder="Title" value={newCourse.title} onChange={e => setNewCourse({ ...newCourse, title: e.target.value })} required style={inputStyle} />
                                <input placeholder="Description" value={newCourse.description} onChange={e => setNewCourse({ ...newCourse, description: e.target.value })} required style={inputStyle} />
                                <input type="number" placeholder="Price" value={newCourse.price} onChange={e => setNewCourse({ ...newCourse, price: e.target.value })} required style={inputStyle} />
                                <input placeholder="Image URL" value={newCourse.image} onChange={e => setNewCourse({ ...newCourse, image: e.target.value })} required style={inputStyle} />
                                <input placeholder="Features (comma separated)" value={newCourse.features} onChange={e => setNewCourse({ ...newCourse, features: e.target.value })} required style={inputStyle} />
                                <Button type="submit">Create Course</Button>
                            </form>
                        </div>
                    )}

                    <div style={{ display: 'grid', gap: '16px' }}>
                        {courses.map(course => (
                            <div key={course.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px', background: 'white' }}>
                                <div>
                                    <div style={{ fontWeight: '600' }}>{course.title}</div>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>${course.price}</div>
                                </div>
                                <button onClick={() => handleDeleteCourse(course.id)} style={{ color: '#ef4444', background: 'none' }} title="Delete"><Trash2 size={20} /></button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'users' && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                            <th style={{ padding: '12px' }}>ID</th>
                            <th style={{ padding: '12px' }}>Email</th>
                            <th style={{ padding: '12px' }}>Joined</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '12px' }}>{u.id}</td>
                                <td style={{ padding: '12px' }}>{u.email}</td>
                                <td style={{ padding: '12px' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {tab === 'orders' && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                            <th style={{ padding: '12px' }}>Order ID</th>
                            <th style={{ padding: '12px' }}>User</th>
                            <th style={{ padding: '12px' }}>Course</th>
                            <th style={{ padding: '12px' }}>Price</th>
                            <th style={{ padding: '12px' }}>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(o => (
                            <tr key={o.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '12px' }}>{o.id}</td>
                                <td style={{ padding: '12px' }}>{o.user_email}</td>
                                <td style={{ padding: '12px' }}>{o.course_title}</td>
                                <td style={{ padding: '12px' }}>${o.price}</td>
                                <td style={{ padding: '12px' }}>{new Date(o.date).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

const StatCard = ({ title, value }) => (
    <div style={{ padding: '24px', background: 'white', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: 'var(--card-shadow)' }}>
        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>{title}</div>
        <div style={{ fontSize: '2rem', fontWeight: '700' }}>{value}</div>
    </div>
);

const inputStyle = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)' };

export default Admin;
