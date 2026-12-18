import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';
import './AdminDashboard.css';

const statCards = [
    ['totalUsers', 'Registered users'],
    ['totalSkills', 'Skills'],
    ['totalLearningRequests', 'Learning requests'],
    ['totalLearningSessions', 'Learning sessions'],
    ['totalComplaints', 'Complaints'],
    ['pendingComplaints', 'Pending complaints'],
];

function authConfig(token) {
    return { headers: { Authorization: `Bearer ${token}` } };
}

function AdminDashboard() {
    const [token] = useState(() => localStorage.getItem('token'));
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [usersLoading, setUsersLoading] = useState(true);
    const [error, setError] = useState('');
    const [usersError, setUsersError] = useState('');
    const [retry, setRetry] = useState(0);

    const usersRequestId = useRef(0);

    const fetchStats = useCallback(async () => {
        const { data } = await api.get('/admin/stats', authConfig(token));
        return data;
    }, [token]);

    const fetchUsers = useCallback(async (searchTerm = '') => {
        const params = searchTerm ? { search: searchTerm } : {};
        const { data } = await api.get('/admin/users', {
            ...authConfig(token),
            params,
        });

        return Array.isArray(data.users) ? data.users : [];
    }, [token]);

    // Load dashboard statistics
    useEffect(() => {
        let active = true;

        fetchStats()
            .then((loadedStats) => {
                if (active) {
                    setStats(loadedStats);
                    setError('');
                }
            })
            .catch((requestError) => {
                if (active) {
                    setError(
                        requestError.response?.data?.message ||
                        'Could not load dashboard statistics.'
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [fetchStats, retry]);

    // Load registered users
    useEffect(() => {
        let active = true;
        const requestId = ++usersRequestId.current;

        fetchUsers()
            .then((loadedUsers) => {
                if (active && requestId === usersRequestId.current) {
                    setUsers(loadedUsers);
                    setUsersError('');
                }
            })
            .catch((requestError) => {
                if (active && requestId === usersRequestId.current) {
                    setUsersError(
                        requestError.response?.data?.message ||
                        'Could not load the user list.'
                    );
                }
            })
            .finally(() => {
                if (active && requestId === usersRequestId.current) {
                    setUsersLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [fetchUsers]);

    // Search registered users
    const searchUsers = async (event) => {
        event.preventDefault();

        const requestId = ++usersRequestId.current;

        setUsersLoading(true);
        setUsersError('');

        try {
            const loadedUsers = await fetchUsers(search.trim());

            if (requestId === usersRequestId.current) {
                setUsers(loadedUsers);
            }
        } catch (requestError) {
            if (requestId === usersRequestId.current) {
                setUsersError(
                    requestError.response?.data?.message ||
                    'Could not search users.'
                );
            }
        } finally {
            if (requestId === usersRequestId.current) {
                setUsersLoading(false);
            }
        }
    };

    const retryLoading = () => {
        setLoading(true);
        setRetry((value) => value + 1);
    };

    return (
        <div className="admin-dashboard-page">
            <Navbar />

            <main className="admin-dashboard-main">
                <header className="admin-dashboard-heading">
                    <div>
                        <p className="admin-dashboard-eyebrow">
                            SKILLBRIDGE CONTROL
                        </p>
                        <h1>Admin Dashboard</h1>
                        <p>
                            Current activity across the SkillBridge community.
                        </p>
                    </div>

                    <span className="admin-dashboard-badge">
                        Administrator
                    </span>
                </header>

                {error && (
                    <div
                        className="admin-dashboard-message is-error"
                        role="alert"
                    >
                        <span>{error}</span>

                        {loading && (
                            <button type="button" onClick={retryLoading}>
                                Try again
                            </button>
                        )}
                    </div>
                )}

                {loading ? (
                    <div className="admin-dashboard-state" role="status">
                        Loading dashboard…
                    </div>
                ) : (
                    <>
                        <section
                            className="admin-stats-grid"
                            aria-label="Platform statistics"
                        >
                            {statCards.map(([key, label]) => (
                                <article
                                    className="admin-stat-card"
                                    key={key}
                                >
                                    <span>{label}</span>

                                    <strong>
                                        {Number(stats?.[key] || 0).toLocaleString()}
                                    </strong>
                                </article>
                            ))}
                        </section>

                        <section className="admin-complaint-entry">
                            <div>
                                <h2>Handle complaints</h2>
                                <p>
                                    Review submissions, update status, and
                                    respond to users.
                                </p>
                            </div>

                            <Link
                                className="admin-manage-complaints"
                                to="/admin/complaints"
                            >
                                Open complaints
                            </Link>
                        </section>

                        <section className="admin-section admin-users-section">
                            <div className="admin-section-header">
                                <div>
                                    <h2>Registered users</h2>
                                    <p>Search by username or email.</p>
                                </div>

                                <form
                                    className="admin-search-form"
                                    onSubmit={searchUsers}
                                >
                                    <input
                                        aria-label="Search users by username or email"
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        placeholder="Search username or email"
                                    />

                                    <button
                                        type="submit"
                                        disabled={usersLoading}
                                    >
                                        {usersLoading ? 'Loading…' : 'Search'}
                                    </button>
                                </form>
                            </div>

                            {usersError && (
                                <div
                                    className="admin-dashboard-message is-error"
                                    role="alert"
                                >
                                    {usersError}
                                </div>
                            )}

                            {usersLoading ? (
                                <div className="admin-empty" role="status">
                                    Loading users…
                                </div>
                            ) : users.length === 0 ? (
                                <div className="admin-empty">
                                    No matching users.
                                </div>
                            ) : (
                                <div className="admin-table-wrap">
                                    <table className="admin-users-table">
                                        <thead>
                                            <tr>
                                                <th>Username</th>
                                                <th>Email</th>
                                                <th>Registered</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {users.map((user) => (
                                                <tr key={user._id}>
                                                    <td>{user.username}</td>
                                                    <td>{user.email}</td>
                                                    <td>
                                                        {user.createdAt
                                                            ? new Date(
                                                                user.createdAt
                                                            ).toLocaleDateString()
                                                            : '—'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default AdminDashboard;