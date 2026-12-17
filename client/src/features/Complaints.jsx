import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import './Complaints.css';

const categories = ['UI/Design Issue', 'Technical Issue', 'Account Issue', 'Feature Request', 'Other'];

function authConfig(token) {
    return { headers: { Authorization: `Bearer ${token}` } };
}

function formatDate(value) {
    return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function Complaints() {
    const navigate = useNavigate();
    const [token] = useState(() => localStorage.getItem('token'));
    const [complaints, setComplaints] = useState([]);
    const [form, setForm] = useState({ category: categories[0], subject: '', description: '' });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [retry, setRetry] = useState(0);

    const loadComplaints = useCallback(async () => {
        const { data } = await api.get('/complaints/mine', authConfig(token));
        setComplaints(Array.isArray(data.complaints) ? data.complaints : []);
    }, [token]);

    useEffect(() => {
        if (!token) {
            navigate('/login');
            return;
        }
        let active = true;
        api.get('/complaints/mine', authConfig(token))
            .then(({ data }) => { if (active) setComplaints(Array.isArray(data.complaints) ? data.complaints : []); })
            .catch((requestError) => {
                if (!active) return;
                if (requestError.response?.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }
                setError(requestError.response?.data?.message || 'Could not load your complaints.');
            })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [navigate, retry, token]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);
        try {
            const { data } = await api.post('/complaints', form, authConfig(token));
            setSuccess(data.message || 'Your complaint has been submitted.');
            setForm({ category: categories[0], subject: '', description: '' });
            await loadComplaints();
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Could not submit your complaint. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const retryLoading = () => {
        setLoading(true);
        setError('');
        setRetry((value) => value + 1);
    };

    return (
        <div className="complaints-page">
            <Navbar />
            <main className="complaints-main">
                <header className="complaints-heading">
                    <p className="complaints-eyebrow">WE’RE HERE TO HELP</p>
                    <h1>Complaints</h1>
                    <p>Tell us about an issue or share an idea for improving SkillBridge.</p>
                </header>

                {error && <div className="complaints-message is-error" role="alert"><span>{error}</span>{loading && <button type="button" onClick={retryLoading}>Try again</button>}</div>}
                {success && <div className="complaints-message is-success" role="status">{success}</div>}

                <section className="complaints-form-card">
                    <div className="complaints-section-title"><h2>Submit a complaint</h2><p>Our team will review your message and update its status here.</p></div>
                    <form className="complaints-form" onSubmit={handleSubmit}>
                        <label htmlFor="complaint-category">Category</label>
                        <select id="complaint-category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                        </select>
                        <label htmlFor="complaint-subject">Subject</label>
                        <input id="complaint-subject" value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} maxLength={160} required placeholder="Briefly describe the issue" />
                        <label htmlFor="complaint-description">Detailed description</label>
                        <textarea id="complaint-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength={5000} rows={5} required placeholder="Include what happened and any steps that may help us understand it." />
                        <button type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit complaint'}</button>
                    </form>
                </section>

                <section className="complaints-list-section">
                    <div className="complaints-section-title"><h2>Your submissions</h2><p>Only you can view your complaints and the responses from SkillBridge.</p></div>
                    {loading ? (
                        <div className="complaints-state" role="status">Loading your complaints…</div>
                    ) : complaints.length === 0 ? (
                        <div className="complaints-empty"><h3>No complaints yet</h3><p>When you submit a complaint, its status and any response will appear here.</p></div>
                    ) : (
                        <div className="complaints-list">
                            {complaints.map((complaint) => (
                                <article className="complaint-card" key={complaint._id}>
                                    <div className="complaint-card-header">
                                        <div><span className="complaint-category">{complaint.category}</span><h3>{complaint.subject}</h3></div>
                                        <span className={`complaint-status status-${complaint.status?.toLowerCase().replaceAll(' ', '-')}`}>{complaint.status}</span>
                                    </div>
                                    <p className="complaint-description">{complaint.description}</p>
                                    <time dateTime={complaint.createdAt}>Submitted {formatDate(complaint.createdAt)}</time>
                                    {complaint.adminResponse && <div className="complaint-response"><strong>SkillBridge response</strong><p>{complaint.adminResponse}</p></div>}
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default Complaints;
