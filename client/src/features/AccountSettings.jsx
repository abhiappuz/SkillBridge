import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import './AccountSettings.css';

function authConfig(token) {
    return { headers: { Authorization: `Bearer ${token}` } };
}

function AccountSettings() {
    const navigate = useNavigate();
    const [token] = useState(() => localStorage.getItem('token'));
    const [username, setUsername] = useState('');
    const [currentUsername, setCurrentUsername] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(true);
    const [savingUsername, setSavingUsername] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (!token) {
            navigate('/login');
            return;
        }
        let active = true;
        api.get('/auth/me', authConfig(token))
            .then(({ data }) => {
                if (!active) return;
                setCurrentUsername(data.username || '');
                setUsername(data.username || '');
            })
            .catch((requestError) => {
                if (!active) return;
                if (requestError.response?.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }
                setError(requestError.response?.data?.message || 'Could not load account settings.');
            })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [navigate, token]);

    const saveUsername = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        setSavingUsername(true);
        try {
            const { data } = await api.patch('/users/account', { username }, authConfig(token));
            setCurrentUsername(data.user.username);
            setUsername(data.user.username);
            setSuccess(data.message || 'Username updated successfully.');
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Could not update your username.');
        } finally {
            setSavingUsername(false);
        }
    };

    const savePassword = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        if (newPassword !== confirmPassword) {
            setError('New password and confirmation do not match.');
            return;
        }
        setSavingPassword(true);
        try {
            const { data } = await api.patch('/users/account', {
                currentPassword,
                newPassword,
                confirmPassword,
            }, authConfig(token));
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setSuccess(data.message || 'Password updated successfully.');
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Could not update your password.');
        } finally {
            setSavingPassword(false);
        }
    };

    return (
        <div className="account-settings-page">
            <Navbar />
            <main className="account-settings-main">
                <header className="account-settings-heading">
                    <p className="account-settings-eyebrow">ACCOUNT</p>
                    <h1>Account Settings</h1>
                    <p>Manage your username and password securely.</p>
                </header>

                {error && <div className="account-settings-message is-error" role="alert">{error}</div>}
                {success && <div className="account-settings-message is-success" role="status">{success}</div>}

                {loading ? (
                    <div className="account-settings-state" role="status">Loading account settings…</div>
                ) : (
                    <div className="account-settings-grid">
                        <section className="account-settings-card">
                            <div>
                                <h2>Username</h2>
                                <p>Your username is currently <strong>{currentUsername || 'not available'}</strong>.</p>
                            </div>
                            <form onSubmit={saveUsername}>
                                <label htmlFor="account-username">New username</label>
                                <input id="account-username" name="username" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} maxLength={50} required />
                                <button type="submit" disabled={savingUsername || username.trim() === currentUsername}>
                                    {savingUsername ? 'Saving…' : 'Update username'}
                                </button>
                            </form>
                        </section>

                        <section className="account-settings-card">
                            <div>
                                <h2>Change password</h2>
                                <p>Enter your current password and choose a new password with at least 8 characters.</p>
                            </div>
                            <form onSubmit={savePassword}>
                                <label htmlFor="current-password">Current password</label>
                                <input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
                                <label htmlFor="new-password">New password</label>
                                <input id="new-password" type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required />
                                <label htmlFor="confirm-password">Confirm new password</label>
                                <input id="confirm-password" type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
                                <button type="submit" disabled={savingPassword}>
                                    {savingPassword ? 'Saving…' : 'Update password'}
                                </button>
                            </form>
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}

export default AccountSettings;
