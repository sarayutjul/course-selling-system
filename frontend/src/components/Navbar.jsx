import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ShoppingCart, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from './Button';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav style={{
            borderBottom: '1px solid var(--border-color)',
            padding: '16px 0',
            backgroundColor: 'white',
            position: 'sticky',
            top: 0,
            zIndex: 100
        }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700', fontSize: '20px' }}>
                    <GraduationCap color="var(--primary)" size={32} />
                    <span style={{ color: 'var(--text-main)' }}>Edu<span style={{ color: 'var(--primary)' }}>Pro</span></span>
                </Link>
                <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
                    <Link to="/" style={{ fontWeight: '500', color: 'var(--text-secondary)' }}>Courses</Link>
                    {user && user.email === 'admin@edupro.com' && (
                        <Link to="/admin" style={{ fontWeight: '500', color: 'var(--primary)' }}>Dashboard</Link>
                    )}

                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>{user.email}</span>
                            <button
                                onClick={logout}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: 'var(--text-secondary)',
                                    display: 'flex',
                                    alignItems: 'center'
                                }}
                                title="Logout"
                            >
                                <LogOut size={20} />
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <Link to="/login">
                                <Button variant="outline" style={{ padding: '8px 16px' }}>Login</Button>
                            </Link>
                            <Link to="/register">
                                <Button style={{ padding: '8px 16px' }}>Sign Up</Button>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
