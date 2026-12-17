import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../api/axios';

function authConfig(token) {
    return { headers: { Authorization: `Bearer ${token}` } };
}

function AdminRoute({ children }) {
    const token = localStorage.getItem('token');
    const [state, setState] = useState(() => ({ loading: Boolean(token), allowed: false, error: '' }));

    useEffect(() => {
        if (!token) return undefined;

        let active = true;
        api.get('/auth/me', authConfig(token))
            .then(({ data }) => {
                if (active) setState({ loading: false, allowed: data.accessRole === 'admin', error: '' });
            })
            .catch((requestError) => {
                if (!active) return;
                if (requestError.response?.status === 401) {
                    localStorage.removeItem('token');
                    setState({ loading: false, allowed: false, error: '' });
                    return;
                }
                if (requestError.response?.status === 403) {
                    setState({ loading: false, allowed: false, error: '' });
                    return;
                }
                setState({ loading: false, allowed: false, error: 'Could not verify administrator access. Please try again.' });
            });
        return () => { active = false; };
    }, [token]);

    if (state.loading) return <main className="admin-route-state" role="status">Checking administrator access…</main>;
    if (state.error) return <main className="admin-route-state" role="alert">{state.error} <button type="button" onClick={() => window.location.reload()}>Retry</button></main>;
    if (!state.allowed) return <Navigate to={localStorage.getItem('token') ? '/dashboard' : '/login'} replace />;
    return children;
}

export default AdminRoute;
