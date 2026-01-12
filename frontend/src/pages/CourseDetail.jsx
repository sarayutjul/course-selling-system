import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';

const CourseDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [buying, setBuying] = useState(false);
    const [purchased, setPurchased] = useState(false);

    useEffect(() => {
        fetch(`http://localhost:3000/api/courses/${id}`)
            .then(res => res.json())
            .then(data => {
                setCourse(data);
                // Clean up features if string (though backend sends object ideally)
                if (typeof data.features === 'string') {
                    data.features = JSON.parse(data.features);
                }
                setLoading(false);
            })
            .catch(err => console.error(err));
    }, [id]);

    const handleBuy = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        setBuying(true);
        try {
            const res = await fetch('http://localhost:3000/api/purchase', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ courseId: course.id })
            });
            const data = await res.json();
            if (data.success) {
                setPurchased(true);
            } else {
                alert(data.error || 'Failed to purchase');
            }
        } catch (err) {
            console.error(err);
            alert('Failed to purchase course');
        } finally {
            setBuying(false);
        }
    };

    if (loading) return <div className="container" style={{ padding: '40px' }}>Loading...</div>;
    if (!course) return <div className="container" style={{ padding: '40px' }}>Course not found</div>;

    return (
        <div className="container" style={{ padding: '40px 24px' }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', marginBottom: '32px' }}>
                <ArrowLeft size={20} /> Back to Courses
            </Link>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 400px)', gap: '48px', alignItems: 'start' }}>
                <div>
                    <h1 style={{ fontSize: '3rem', fontWeight: '800', lineHeight: '1.2', marginBottom: '24px' }}>{course.title}</h1>
                    <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '32px', lineHeight: '1.6' }}>
                        {course.description}
                    </p>

                    <div style={{ marginBottom: '40px' }}>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '16px' }}>What you'll learn</h3>
                        <ul style={{ listStyle: 'none', display: 'grid', gap: '12px' }}>
                            {course.features && course.features.map((feature, idx) => (
                                <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <CheckCircle size={20} color="var(--primary)" />
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div style={{
                    background: 'white',
                    border: '1px solid var(--border-color)',
                    borderRadius: '16px',
                    padding: '32px',
                    boxShadow: 'var(--card-shadow)',
                    position: 'sticky',
                    top: '100px'
                }}>
                    <img
                        src={course.image}
                        alt={course.title}
                        style={{ width: '100%', borderRadius: '8px', marginBottom: '24px' }}
                    />
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '24px', color: 'var(--text-main)' }}>
                        ${course.price}
                    </div>

                    {purchased ? (
                        <div style={{ padding: '16px', background: '#ecfdf5', color: '#047857', borderRadius: '8px', textAlign: 'center', fontWeight: '600' }}>
                            Successfully Enrolled!
                        </div>
                    ) : (
                        <Button
                            style={{ width: '100%', padding: '16px', fontSize: '1.125rem' }}
                            onClick={handleBuy}
                            disabled={buying}
                        >
                            {buying ? 'Processing...' : 'Enroll Now'}
                        </Button>
                    )}
                    <p style={{ marginTop: '16px', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        30-day money-back guarantee
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CourseDetail;
