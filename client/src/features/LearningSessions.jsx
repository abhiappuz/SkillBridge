import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import './LearningSessions.css';

const today = new Date().toISOString().slice(0, 10);

function authConfig(token) {
    return { headers: { Authorization: `Bearer ${token}` } };
}

function errorMessage(error) {
    return error.response?.data?.message || 'Could not load learning sessions. Please try again.';
}

function displayDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString(undefined, {
        year: 'numeric', month: 'long', day: 'numeric',
    });
}

function currentUserId() {
    try {
        const token = localStorage.getItem('token');
        const payload = token?.split('.')[1];
        if (!payload) return '';
        const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
        return decoded.id || decoded._id || decoded.sub || '';
    } catch {
        return '';
    }
}

function FeedbackForm({ session }) {
    const navigate = useNavigate();
    const [submittedFeedback, setSubmittedFeedback] = useState(null);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [review, setReview] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [checkRetry, setCheckRetry] = useState(0);

    useEffect(() => {
        let isCurrent = true;
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return () => { isCurrent = false; };
        }

        api.get(`/feedback/session/${session._id}`, authConfig(token))
            .then((response) => {
                if (!isCurrent) return;
                const userId = currentUserId();
                const ownFeedback = (Array.isArray(response.data) ? response.data : []).find((item) => (
                    String(item.reviewer?._id || item.reviewer) === String(userId)
                ));
                if (ownFeedback) setSubmittedFeedback(ownFeedback);
            })
            .catch((requestError) => {
                if (!isCurrent) return;
                if (requestError.response?.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }
                setError(requestError.response?.data?.message || 'Could not check your feedback status.');
            })
            .finally(() => {
                if (isCurrent) setLoading(false);
            });

        return () => { isCurrent = false; };
    }, [checkRetry, navigate, session._id]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!rating) {
            setError('Choose a star rating before submitting.');
            return;
        }
        const token = localStorage.getItem('token');
        if (!token) return navigate('/login');

        setSubmitting(true);
        setError('');
        setNotice('');
        try {
            const response = await api.post('/feedback', {
                sessionId: session._id,
                rating,
                review,
            }, authConfig(token));
            setSubmittedFeedback(response.data);
            setNotice('Thanks for sharing your feedback.');
        } catch (requestError) {
            if (requestError.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }
            if (requestError.response?.status === 409) {
                try {
                    const response = await api.get(`/feedback/session/${session._id}`, authConfig(token));
                    const userId = currentUserId();
                    const ownFeedback = response.data.find((item) => String(item.reviewer?._id || item.reviewer) === String(userId));
                    if (ownFeedback) setSubmittedFeedback(ownFeedback);
                    else setError(requestError.response.data.message);
                } catch {
                    setError(requestError.response?.data?.message || 'Feedback was already submitted for this session.');
                }
            } else {
                setError(requestError.response?.data?.message || 'Could not submit feedback. Please try again.');
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="session-feedback-loading" role="status">Checking feedback…</div>;
    if (error && !submittedFeedback && !rating) {
        return (
            <div className="session-feedback-check-error" role="alert">
                <span>{error}</span>
                <button type="button" onClick={() => { setLoading(true); setError(''); setCheckRetry((count) => count + 1); }}>Try again</button>
            </div>
        );
    }

    return (
        <section className="session-feedback" aria-label={`Feedback for ${session.title || 'completed session'}`}>
            <h4>Your Feedback</h4>
            {error && <p className="session-feedback-error" role="alert">{error}</p>}
            {notice && <p className="session-feedback-notice" role="status">{notice}</p>}
            {submittedFeedback ? (
                <div className="session-feedback-submitted">
                    <p>Feedback Submitted</p>
                    <span className="feedback-stars-display" aria-label={`${submittedFeedback.rating} out of 5 stars`}>
                        {'★'.repeat(submittedFeedback.rating)}{'☆'.repeat(5 - submittedFeedback.rating)}
                    </span>
                    {submittedFeedback.review && <p className="session-feedback-review">{submittedFeedback.review}</p>}
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    <div className="feedback-star-selector" role="group" aria-label="Rating from one to five stars" onMouseLeave={() => setHoverRating(0)}>
                        {[1, 2, 3, 4, 5].map((value) => (
                            <button
                                key={value}
                                type="button"
                                className={`feedback-star${value <= (hoverRating || rating) ? ' is-selected' : ''}`}
                                aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                                aria-pressed={rating === value}
                                onMouseEnter={() => setHoverRating(value)}
                                onFocus={() => setHoverRating(value)}
                                onBlur={() => setHoverRating(0)}
                                onClick={() => setRating(value)}
                            >★</button>
                        ))}
                    </div>
                    <label className="session-feedback-label">
                        Written review (optional)
                        <textarea value={review} onChange={(event) => setReview(event.target.value)} maxLength="2000" rows="3" placeholder="Share what went well…" />
                    </label>
                    <button className="session-primary-action" type="submit" disabled={submitting}>
                        {submitting ? 'Submitting…' : 'Submit feedback'}
                    </button>
                </form>
            )}
        </section>
    );
}

function LearnerFeedback({ session, learnerName, mentorId }) {
    const navigate = useNavigate();
    const [feedback, setFeedback] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let isCurrent = true;
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return () => { isCurrent = false; };
        }

        api.get(`/feedback/session/${session._id}`, authConfig(token))
            .then((response) => {
                if (!isCurrent) return;
                const learnerId = session.learner?._id || session.learner;
                const savedFeedback = (Array.isArray(response.data) ? response.data : []).find((item) => (
                    String(item.session?._id || item.session) === String(session._id)
                    && String(item.reviewer?._id || item.reviewer) === String(learnerId)
                    && String(item.reviewee?._id || item.reviewee) === String(mentorId)
                ));
                setFeedback(savedFeedback || null);
                setError('');
            })
            .catch((requestError) => {
                if (!isCurrent) return;
                if (requestError.response?.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }
                setError(requestError.response?.data?.message || 'Could not load learner feedback.');
            })
            .finally(() => {
                if (isCurrent) setLoading(false);
            });

        return () => { isCurrent = false; };
    }, [mentorId, navigate, retryCount, session._id, session.learner]);

    if (loading) return <div className="session-feedback-loading" role="status">Loading learner feedback…</div>;

    return (
        <section className="session-feedback" aria-label={`Learner feedback for ${session.title || 'completed session'}`}>
            <h4>Learner Feedback</h4>
            {error ? (
                <div className="session-feedback-check-error" role="alert">
                    <span>{error}</span>
                    <button type="button" onClick={() => { setLoading(true); setRetryCount((count) => count + 1); }}>Try again</button>
                </div>
            ) : feedback ? (
                <div className="learner-feedback-details">
                    <p className="learner-feedback-person">From: {learnerName}</p>
                    <div className="learner-feedback-rating">
                        <strong>Rating Received</strong>
                        <span className="feedback-stars-display" aria-label={`${feedback.rating} out of 5 stars`}>
                            {'★'.repeat(feedback.rating)}{'☆'.repeat(5 - feedback.rating)}
                        </span>
                    </div>
                    {feedback.review && <p className="session-feedback-review">{feedback.review}</p>}
                </div>
            ) : (
                <p className="session-feedback-empty">Feedback not received yet</p>
            )}
        </section>
    );
}

function LearningSessions() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [sessions, setSessions] = useState([]);
    const [acceptedRequests, setAcceptedRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [actionError, setActionError] = useState('');
    const [notice, setNotice] = useState('');
    const [busyId, setBusyId] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        learningRequestId: searchParams.get('requestId') || '',
        title: '', sessionDate: '', startTime: '', durationMinutes: '60', meetingMode: 'online', meetingLink: '', location: '',
    });

    const loadData = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        try {
            const config = authConfig(token);
            const [sessionsResponse, receivedResponse] = await Promise.all([
                api.get('/learning-sessions', config),
                api.get('/learning-requests/received', config),
            ]);
            setLoadError('');
            const acceptedRequests = (receivedResponse.data || [])
                .filter((request) => request.status === 'accepted')
                .map((request) => ({ ...request, counterpart: request.requester?.username }));
            const requestMap = new Map(acceptedRequests.map((request) => [request._id, request]));
            setSessions(Array.isArray(sessionsResponse.data) ? sessionsResponse.data : []);
            setAcceptedRequests(acceptedRequests);
            setForm((current) => {
                const requestedId = searchParams.get('requestId');
                const selected = requestedId && requestMap.has(requestedId)
                    ? requestedId
                    : (requestMap.has(current.learningRequestId) ? current.learningRequestId : '');
                return { ...current, learningRequestId: selected };
            });
        } catch (error) {
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }
            setLoadError(errorMessage(error));
        } finally {
            setLoading(false);
        }
    }, [navigate, searchParams]);

    useEffect(() => {
        Promise.resolve().then(loadData);
    }, [loadData]);

    const handleRetry = () => {
        setLoading(true);
        setLoadError('');
        loadData();
    };

    const acceptedLearnerGroups = useMemo(() => acceptedRequests.reduce((groups, request) => {
        const skillId = request.skill?._id || 'unknown-skill';
        if (!groups[skillId]) groups[skillId] = { title: request.skill?.title || 'Skill', requests: [] };
        groups[skillId].requests.push(request);
        return groups;
    }, {}), [acceptedRequests]);

    const groupedSessions = useMemo(() => {
        const sorted = [...sessions].sort((a, b) => String(a.sessionDate).slice(0, 10).localeCompare(String(b.sessionDate).slice(0, 10)));
        return {
            upcoming: sorted.filter((session) => String(session.sessionDate).slice(0, 10) >= today),
            past: sorted.filter((session) => String(session.sessionDate).slice(0, 10) < today).reverse(),
        };
    }, [sessions]);

    const changeForm = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
        if (name === 'learningRequestId') setSearchParams(value ? { requestId: value } : {});
    };

    const handlePropose = async (event) => {
        event.preventDefault();
        const token = localStorage.getItem('token');
        if (!token) return navigate('/login');
        setSubmitting(true);
        setActionError('');
        setNotice('');
        try {
            const payload = {
                learningRequestId: form.learningRequestId,
                title: form.title,
                sessionDate: form.sessionDate,
                startTime: form.startTime,
                durationMinutes: Number(form.durationMinutes),
                meetingMode: form.meetingMode,
                ...(form.meetingMode === 'online' ? { meetingLink: form.meetingLink } : { location: form.location }),
            };
            await api.post('/learning-sessions', payload, authConfig(token));
            setNotice('Session created. The learner can confirm it from this page.');
            setForm((current) => ({ ...current, title: '', sessionDate: '', startTime: '', meetingLink: '', location: '' }));
            await loadData();
        } catch (error) {
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }
            setActionError(error.response?.data?.message || 'Could not create the session. Please check the details and try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleAction = async (session, action) => {
        const token = localStorage.getItem('token');
        if (!token) return navigate('/login');
        setBusyId(session._id);
        setActionError('');
        setNotice('');
        try {
            await api.patch(`/learning-sessions/${session._id}/${action}`, {}, authConfig(token));
            const actionLabel = { confirm: 'confirmed', cancel: 'cancelled', complete: 'marked completed' }[action];
            setNotice(`Session ${actionLabel}.`);
            await loadData();
        } catch (error) {
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }
            setActionError(error.response?.data?.message || `Could not ${action} this session. Please try again.`);
        } finally {
            setBusyId('');
        }
    };

    const renderSession = (session) => {
        const userId = currentUserId();
        const learnerId = session.learner?._id || session.learner;
        const isLearner = userId && String(learnerId) === String(userId);
        const mentorId = session.skill?.owner?._id || session.skill?.owner;
        const sessionMentorId = session.mentor?._id || session.mentor;
        const isMentor = userId && String(mentorId) === String(userId) && String(sessionMentorId) === String(userId);
        const counterpartName = isMentor
            ? session.learner?.username || 'Learner'
            : isLearner
                ? session.skill?.owner?.username || session.mentor?.username || 'Mentor'
                : 'Participant';
        const counterpartRole = isMentor ? 'learner' : isLearner ? 'mentor' : 'participant';
        const proposerId = session.proposedBy?._id || session.proposedBy;
        const isProposer = userId && String(proposerId) === String(userId);
        const modeDetails = session.meetingMode === 'online' ? session.meetingLink : session.location;
        return (
            <article className="learning-session-card" key={session._id}>
                <div className="learning-session-card-top">
                    <div>
                        <h3>{session.title || 'Learning session'}</h3>
                        <p className="learning-session-skill">{session.skill?.title || 'Skill unavailable'}</p>
                        <p>{displayDate(session.sessionDate)} at {session.startTime}</p>
                    </div>
                    <span className={`learning-session-status session-status-${session.status}`}>{session.status}</span>
                </div>
                <div className="learning-session-details">
                    <span>{session.durationMinutes} minutes</span>
                    <span>{session.meetingMode === 'online' ? 'Online' : 'Offline'}{modeDetails ? ' · ' : ''}{session.meetingMode === 'online' && modeDetails ? <a href={modeDetails} target="_blank" rel="noreferrer">Open meeting link</a> : modeDetails}</span>
                    <span>With: {counterpartName} ({counterpartRole})</span>
                </div>
                {session.status === 'proposed' && <p className="learning-session-confirm-note">{isProposer ? 'Waiting for the learner to confirm.' : 'Please confirm this session with your mentor.'}</p>}
                {session.status === 'confirmed' && <p className="learning-session-confirm-note">Confirmed by {session.confirmedBy?.username || 'the other participant'}.</p>}
                <div className="learning-session-actions">
                    {session.status === 'proposed' && !isProposer && (
                        <button type="button" className="session-primary-action" disabled={busyId === session._id} onClick={() => handleAction(session, 'confirm')}>Confirm</button>
                    )}
                    {['proposed', 'confirmed'].includes(session.status) && (
                        <button type="button" className="session-secondary-action" disabled={busyId === session._id} onClick={() => handleAction(session, 'cancel')}>Cancel</button>
                    )}
                    {session.status === 'confirmed' && (
                        <button type="button" className="session-primary-action" disabled={busyId === session._id} onClick={() => handleAction(session, 'complete')}>Complete</button>
                    )}
                    {busyId === session._id && <span className="session-saving">Saving…</span>}
                </div>
                {session.status === 'completed' && isLearner && <FeedbackForm session={session} />}
                {session.status === 'completed' && isMentor && (
                    <LearnerFeedback session={session} learnerName={session.learner?.username || 'Learner'} mentorId={mentorId} />
                )}
            </article>
        );
    };

    const renderGroup = (title, items, description) => (
        <section className="learning-sessions-section">
            <div className="learning-sessions-section-heading"><div><h2>{title}</h2><p>{description}</p></div><span>{items.length}</span></div>
            {items.length ? <div className="learning-session-list">{items.map(renderSession)}</div> : (
                <div className="learning-sessions-empty"><h3>No {title.toLowerCase()} sessions</h3><p>Sessions you schedule will appear here.</p></div>
            )}
        </section>
    );

    return (
        <div className="learning-sessions-page">
            <Navbar />
            <main className="learning-sessions-main">
                <header className="learning-sessions-heading">
                    <p className="learning-sessions-eyebrow">MAKE TIME TO LEARN</p>
                    <h1>Learning Sessions</h1>
                    <p>Plan time with your learning partner and keep track of each session.</p>
                </header>

                {(loadError || actionError) && <div className="learning-sessions-error" role="alert"><span>{actionError || loadError}</span>{loadError && <button type="button" onClick={handleRetry}>Try again</button>}</div>}
                {notice && <p className="learning-sessions-notice" role="status">{notice}</p>}

                {!loading && !loadError && (acceptedRequests.length > 0 ? <section className="learning-session-form-card">
                    <div className="learning-sessions-section-heading"><div><h2>Create a session</h2><p>The learner will confirm the session after you create it.</p></div></div>
                        <form className="learning-session-form" onSubmit={handlePropose}>
                            <label className="session-field session-field-wide">Accepted learner and skill
                                <select name="learningRequestId" value={form.learningRequestId} onChange={changeForm} required>
                                    <option value="">Choose a skill and participant</option>
                                    {Object.entries(acceptedLearnerGroups).map(([skillId, group]) => (
                                        <optgroup key={skillId} label={group.title}>
                                            {group.requests.map((request) => <option key={request._id} value={request._id}>{request.counterpart || 'Learner'}</option>)}
                                        </optgroup>
                                    ))}
                                </select>
                            </label>
                            <label className="session-field session-field-wide">Session title or topic<input type="text" name="title" value={form.title} onChange={changeForm} maxLength="200" required /></label>
                            <label className="session-field">Date<input type="date" name="sessionDate" value={form.sessionDate} min={today} onChange={changeForm} required /></label>
                            <label className="session-field">Start time<input type="time" name="startTime" value={form.startTime} onChange={changeForm} required /></label>
                            <label className="session-field">Duration (minutes)<input type="number" name="durationMinutes" min="15" max="480" step="15" value={form.durationMinutes} onChange={changeForm} required /></label>
                            <label className="session-field">Meeting mode<select name="meetingMode" value={form.meetingMode} onChange={changeForm}><option value="online">Online</option><option value="offline">Offline</option></select></label>
                            {form.meetingMode === 'online' ? <label className="session-field session-field-wide">Meeting link<input type="url" name="meetingLink" value={form.meetingLink} onChange={changeForm} placeholder="https://…" required /></label> : <label className="session-field session-field-wide">Location<input type="text" name="location" value={form.location} onChange={changeForm} placeholder="Enter a place to meet" required /></label>}
                            <div className="session-form-submit"><button type="submit" className="session-primary-action" disabled={submitting}>{submitting ? 'Creating…' : 'Create session'}</button></div>
                        </form>
                </section> : <p className="learning-session-no-requests">You can view sessions created for you here. Session creation is available when you have accepted learners for a skill you own.</p>)}

                {loading ? <div className="learning-sessions-loading" role="status"><span className="learning-sessions-spinner" />Loading your sessions…</div> : !loadError && (
                    <div className="learning-sessions-groups">{renderGroup('Upcoming', groupedSessions.upcoming, 'Sessions scheduled for today or later')}{renderGroup('Past', groupedSessions.past, 'Earlier sessions and their final status')}</div>
                )}
            </main>
        </div>
    );
}

export default LearningSessions;
