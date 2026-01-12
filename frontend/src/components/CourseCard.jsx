import React from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';

const CourseCard = ({ course }) => {
    return (
        <div style={{
            background: 'white',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid var(--border-color)',
            transition: 'transform 0.2s, box-shadow 0.2s',
            display: 'flex',
            flexDirection: 'column',
            height: '100%'
        }}
            onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = 'var(--card-hover-shadow)';
            }}
            onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
            }}
        >
            <div style={{ height: '200px', overflow: 'hidden' }}>
                <img
                    src={course.image}
                    alt={course.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
            </div>
            <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', fontWeight: '600' }}>{course.title}</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '16px', flex: 1, lineHeight: '1.6' }}>
                    {course.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                    <span style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)' }}>
                        ${course.price}
                    </span>
                    <Link to={`/course/${course.id}`}>
                        <Button variant="outline">View Details</Button>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default CourseCard;
