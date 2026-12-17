import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api/axios';
import './Navbar.css';

const navigationItems = [
    { label: 'Dashboard', to: '/dashboard', end: true },
    { label: 'Explore Skills', to: '/explore' },
    { label: 'My Skills', to: '/my-skills' },
    { label: 'Learning Requests', to: '/requests' },
    { label: 'Learning Sessions', to: '/sessions' },
    { label: 'My Profile', to: '/profile' },
    { label: 'Account Settings', to: '/account-settings' },
    { label: 'Complaints', to: '/complaints' },
];

const adminNavigationItems = [
    { label: 'Admin Dashboard', to: '/admin', end: true },
    { label: 'Complaints', to: '/admin/complaints' },
];

function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [accessRole, setAccessRole] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return undefined;
        let active = true;
        api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
            .then(({ data }) => { if (active) setAccessRole(data.accessRole === 'admin' ? 'admin' : 'user'); })
            .catch(() => { if (active) setAccessRole(null); });
        return () => { active = false; };
    }, [location.pathname]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        setAccessRole(null);
        navigate('/login');
    };

    const visibleNavigation = accessRole === 'admin'
        ? adminNavigationItems
        : accessRole === 'user' ? navigationItems : [];
    const homePath = accessRole === 'admin' ? '/admin' : '/dashboard';

    return (
        <header className="shared-navbar">
            <NavLink to={homePath} className="shared-navbar-brand" aria-label="SkillBridge home">
                Skill<span>Bridge</span>.
            </NavLink>
            <nav className="shared-navbar-links" aria-label="Main navigation">
                {visibleNavigation.map(({ label, to, end }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={end}
                        className={({ isActive }) => `shared-navbar-link${isActive ? ' is-active' : ''}`}
                    >
                        {label}
                    </NavLink>
                ))}
                <button type="button" className="shared-navbar-logout" onClick={handleLogout}>
                    Logout
                </button>
            </nav>
        </header>
    );
}

export default Navbar;
