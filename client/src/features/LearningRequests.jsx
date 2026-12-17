import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import './LearningRequests.css';

function getErrorMessage(error) {
    return error.response?.data?.message || 'Could not load learning requests. Please try again.';
}

function formatStatus(status) {
    return status ? status[0].toUpperCase() + status.slice(1) : 'Unknown';
}

function groupAcceptedLearners(requests) {
    return requests
        .filter((request) => request.status === 'accepted')
        .reduce((groups, request) => {
            const skillId = request.skill?._id || 'unknown-skill';
            if (!groups[skillId]) groups[skillId] = { skill: request.skill, requests: [] };
            groups[skillId].requests.push(request);
            return groups;
        }, {});
}

function LearningRequests() {
    const navigate = useNavigate();
    const [sentRequests, setSentRequests] = useState([]);
    const [receivedRequests, setReceivedRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [actionError, setActionError] = useState('');
    const [notice, setNotice] = useState('');
    const [retryCount, setRetryCount] = useState(0);
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        let isCurrent = true;
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return () => { isCurrent = false; };
        }

        const config = { headers: { Authorization: `Bearer ${token}` } };
        Promise.all([
            api.get('/learning-requests/sent', config),
            api.get('/learning-requests/received', config),
        ])
            .then(([sentResponse, receivedResponse]) => {
                if (!isCurrent) return;
                setSentRequests(Array.isArray(sentResponse.data) ? sentResponse.data : []);
                setReceivedRequests(Array.isArray(receivedResponse.data) ? receivedResponse.data : []);
                setLoadError('');
            })
            .catch((requestError) => {
                if (!isCurrent) return;
                if (requestError.response?.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }
                setLoadError(getErrorMessage(requestError));
            })
            .finally(() => {
                if (isCurrent) setLoading(false);
            });

        return () => { isCurrent = false; };
    }, [navigate, retryCount]);

    const handleRetry = () => {
        setLoading(true);
        setLoadError('');
        setRetryCount((current) => current + 1);
    };

    const handleDecision = async (request, status) => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        setUpdatingId(request._id);
        setActionError('');
        setNotice('');
        try {
            const response = await api.patch(
                `/learning-requests/${request._id}/status`,
                { status },
                { headers: { Authorization: `Bearer ${token}` } },
            );
            setReceivedRequests((current) => current.map((item) => (
                item._id === request._id
                    ? { ...item, status: response.data.status }
                    : item
            )));
            setNotice(`Request ${status}.`);
        } catch (requestError) {
            if (requestError.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }
            setActionError(getErrorMessage(requestError));
        } finally {
            setUpdatingId(null);
        }
    };

    const acceptedLearnerGroups = groupAcceptedLearners(receivedRequests);
    const unprocessedReceivedRequests = receivedRequests.filter((request) => request.status !== 'accepted');

    return (
        <div className="learning-requests-page">
            <Navbar />
            <main className="learning-requests-main">
                <header className="learning-requests-heading">
                    <p className="learning-requests-eyebrow">LEARN TOGETHER</p>
                    <h1>Learning Requests</h1>
                    <p>Track the skills you want to learn and respond to learners interested in yours.</p>
                </header>

                {(loadError || actionError) && (
                    <div className="learning-requests-error" role="alert">
                        <span>{actionError || loadError}</span>
                        {loadError && !loading && <button type="button" onClick={handleRetry}>Try again</button>}
                    </div>
                )}
                {notice && <p className="learning-requests-notice" role="status">{notice}</p>}

                {loading ? (
                    <div className="learning-requests-loading" role="status">
                        <span className="learning-requests-spinner" /> Loading your requests…
                    </div>
                ) : !loadError && (
                    <div className="learning-requests-columns">
                        {Object.keys(acceptedLearnerGroups).length > 0 && (
                            <section className="learning-requests-section accepted-learners-section" aria-labelledby="accepted-learners-heading">
                                <div className="learning-requests-section-heading">
                                    <div>
                                        <h2 id="accepted-learners-heading">Accepted learners by skill</h2>
                                        <p>Choose a learner to create a session for one of your skills.</p>
                                    </div>
                                </div>
                                <div className="accepted-learner-groups">
                                    {Object.entries(acceptedLearnerGroups).map(([skillId, group]) => (
                                        <article className="accepted-learner-skill" key={skillId}>
                                            <h3>{group.skill?.title || 'Skill unavailable'}</h3>
                                            {group.skill?.category && <p className="accepted-learner-category">{group.skill.category}</p>}
                                            <ul className="accepted-learner-list">
                                                {group.requests.map((request) => (
                                                    <li className="accepted-learner-row" key={request._id}>
                                                        <span>{request.requester?.username || 'Learner'}</span>
                                                        <button type="button" className="learning-request-accept" onClick={() => navigate(`/sessions?requestId=${request._id}`)}>
                                                            Create session
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        )}
                        <section className="learning-requests-section" aria-labelledby="sent-requests-heading">
                            <div className="learning-requests-section-heading">
                                <div>
                                    <h2 id="sent-requests-heading">Sent requests</h2>
                                    <p>Skills you have asked to learn</p>
                                </div>
                                <span className="learning-requests-count">{sentRequests.length}</span>
                            </div>
                            {sentRequests.length === 0 ? (
                                <div className="learning-requests-empty">
                                    <h3>No sent requests yet</h3>
                                    <p>Explore skills and send a request when you find one you like.</p>
                                </div>
                            ) : (
                                <div className="learning-request-list">
                                    {sentRequests.map((request) => (
                                        <article className="learning-request-card" key={request._id}>
                                            <div className="learning-request-card-heading">
                                                <h3>{request.skill?.title || 'Skill unavailable'}</h3>
                                                <span className={`learning-request-status status-${request.status}`}>
                                                    {formatStatus(request.status)}
                                                </span>
                                            </div>
                                            <p className="learning-request-person">
                                                To <strong>{request.skillOwner?.username || 'Skill owner'}</strong>
                                            </p>
                                            {request.skill?.category && <span className="learning-request-category">{request.skill.category}</span>}
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="learning-requests-section" aria-labelledby="received-requests-heading">
                            <div className="learning-requests-section-heading">
                                <div>
                                    <h2 id="received-requests-heading">Received requests</h2>
                                    <p>Learners interested in your skills</p>
                                </div>
                                <span className="learning-requests-count">{unprocessedReceivedRequests.length}</span>
                            </div>
                            {unprocessedReceivedRequests.length === 0 ? (
                                <div className="learning-requests-empty">
                                    <h3>No open requests</h3>
                                    <p>New requests to learn your skills will appear here. Accepted learners are listed above.</p>
                                </div>
                            ) : (
                                <div className="learning-request-list">
                                    {unprocessedReceivedRequests.map((request) => (
                                        <article className="learning-request-card" key={request._id}>
                                            <div className="learning-request-card-heading">
                                                <h3>{request.skill?.title || 'Skill unavailable'}</h3>
                                                <span className={`learning-request-status status-${request.status}`}>
                                                    {formatStatus(request.status)}
                                                </span>
                                            </div>
                                            <p className="learning-request-person">
                                                From <strong>{request.requester?.username || 'Learner'}</strong>
                                            </p>
                                            {request.skill?.category && <span className="learning-request-category">{request.skill.category}</span>}
                                            {request.status === 'pending' && (
                                                <div className="learning-request-actions">
                                                    <button
                                                        type="button"
                                                        className="learning-request-accept"
                                                        disabled={updatingId === request._id}
                                                        onClick={() => handleDecision(request, 'accepted')}
                                                    >
                                                        {updatingId === request._id ? 'Saving…' : 'Accept'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="learning-request-reject"
                                                        disabled={updatingId === request._id}
                                                        onClick={() => handleDecision(request, 'rejected')}
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}

export default LearningRequests;
