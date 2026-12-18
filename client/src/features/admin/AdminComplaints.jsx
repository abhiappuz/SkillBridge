import { useCallback, useEffect, useState } from 'react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';
import './AdminDashboard.css';
import './AdminComplaints.css';

const statuses = [
    'Pending',
    'In Progress',
    'Resolved',
    'Rejected',
];

function authConfig(token) {
    return {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
}

function AdminComplaints() {
    const [token] = useState(() => localStorage.getItem('token'));
    const [complaints, setComplaints] = useState([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [savingId, setSavingId] = useState('');
    const [retry, setRetry] = useState(0);

    // Fetch complaints without directly updating component state
    const fetchComplaints = useCallback(async () => {
        const params = statusFilter
            ? { status: statusFilter }
            : {};

        const { data } = await api.get('/admin/complaints', {
            ...authConfig(token),
            params,
        });

        return Array.isArray(data.complaints)
            ? data.complaints
            : [];
    }, [statusFilter, token]);

    // Load complaints whenever the filter or retry value changes
    useEffect(() => {
        let active = true;

        fetchComplaints()
            .then((loadedComplaints) => {
                if (active) {
                    setComplaints(loadedComplaints);
                    setError('');
                }
            })
            .catch((requestError) => {
                if (active) {
                    setError(
                        requestError.response?.data?.message ||
                        'Could not load complaints.'
                    );
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [fetchComplaints, retry]);

    const editComplaint = (id, field, value) => {
        setComplaints((current) =>
            current.map((complaint) => (
                complaint._id === id
                    ? { ...complaint, [field]: value }
                    : complaint
            ))
        );
    };

    // Update complaint status and response
    const saveComplaint = async (complaint) => {
        setSavingId(complaint._id);
        setError('');
        setNotice('');

        try {
            const { data } = await api.patch(
                `/admin/complaints/${complaint._id}`,
                {
                    status: complaint.status,
                    adminResponse: complaint.adminResponse || '',
                },
                authConfig(token)
            );

            setComplaints((current) =>
                current
                    .map((item) =>
                        item._id === complaint._id
                            ? data.complaint
                            : item
                    )
                    .filter(
                        (item) =>
                            !statusFilter ||
                            item.status === statusFilter
                    )
            );

            setNotice(`Updated “${complaint.subject}”.`);
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                'Could not update this complaint.'
            );
        } finally {
            setSavingId('');
        }
    };

    const retryLoading = () => {
        setLoading(true);
        setRetry((value) => value + 1);
    };

    return (
        <div className="admin-complaints-page">
            <Navbar />

            <main className="admin-dashboard-main">
                <header className="admin-dashboard-heading">
                    <div>
                        <p className="admin-dashboard-eyebrow">
                            SUPPORT
                        </p>

                        <h1>Complaints</h1>

                        <p>
                            Review user submissions and provide an update.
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
                            <button
                                type="button"
                                onClick={retryLoading}
                            >
                                Try again
                            </button>
                        )}
                    </div>
                )}

                {notice && (
                    <div
                        className="admin-dashboard-message is-success"
                        role="status"
                    >
                        {notice}
                    </div>
                )}

                <section className="admin-section admin-complaints-section">
                    <div className="admin-section-header">
                        <div>
                            <h2>Submitted complaints</h2>

                            <p>
                                Set a status and add a response the user can
                                see.
                            </p>
                        </div>

                        <label className="admin-status-filter">
                            Filter status

                            <select
                                value={statusFilter}
                                onChange={(event) => {
                                    setLoading(true);
                                    setStatusFilter(event.target.value);
                                }}
                            >
                                <option value="">All statuses</option>

                                {statuses.map((status) => (
                                    <option key={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    {loading ? (
                        <div className="admin-empty" role="status">
                            Loading complaints…
                        </div>
                    ) : complaints.length === 0 ? (
                        <div className="admin-empty">
                            No complaints match this status.
                        </div>
                    ) : (
                        <div className="admin-complaint-list">
                            {complaints.map((complaint) => (
                                <article
                                    className="admin-complaint-card"
                                    key={complaint._id}
                                >
                                    <div className="admin-complaint-top">
                                        <div>
                                            <span className="admin-complaint-category">
                                                {complaint.category}
                                            </span>

                                            <h3>{complaint.subject}</h3>

                                            <p>
                                                From{' '}
                                                {complaint.submitter?.username ||
                                                    'Unknown user'}
                                                {' · '}
                                                {complaint.submitter?.email || ''}
                                            </p>
                                        </div>

                                        <time dateTime={complaint.createdAt}>
                                            {new Date(
                                                complaint.createdAt
                                            ).toLocaleDateString()}
                                        </time>
                                    </div>

                                    <p className="admin-complaint-description">
                                        {complaint.description}
                                    </p>

                                    <div className="admin-complaint-controls">
                                        <label>
                                            Status

                                            <select
                                                value={complaint.status}
                                                onChange={(event) =>
                                                    editComplaint(
                                                        complaint._id,
                                                        'status',
                                                        event.target.value
                                                    )
                                                }
                                            >
                                                {statuses.map((status) => (
                                                    <option key={status}>
                                                        {status}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>

                                        <label className="admin-response-field">
                                            Admin response

                                            <textarea
                                                value={
                                                    complaint.adminResponse || ''
                                                }
                                                onChange={(event) =>
                                                    editComplaint(
                                                        complaint._id,
                                                        'adminResponse',
                                                        event.target.value
                                                    )
                                                }
                                                maxLength={5000}
                                                rows={3}
                                                placeholder="Write a response for the user"
                                            />
                                        </label>

                                        <button
                                            type="button"
                                            disabled={
                                                savingId === complaint._id
                                            }
                                            onClick={() =>
                                                saveComplaint(complaint)
                                            }
                                        >
                                            {savingId === complaint._id
                                                ? 'Saving…'
                                                : 'Save update'}
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default AdminComplaints;