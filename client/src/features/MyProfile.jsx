import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import './MyProfile.css';

function authConfig(token) {
    return { headers: { Authorization: `Bearer ${token}` } };
}

function ReviewStars({ rating }) {
    return (
        <span className="profile-review-stars" aria-label={`${rating} out of 5 stars`}>
            {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
        </span>
    );
}

function MyProfile() {
    const navigate = useNavigate();
    const [feedback, setFeedback] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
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

        api.get('/feedback/received', authConfig(token))
            .then((response) => {
                if (!isCurrent) return;
                setFeedback(Array.isArray(response.data.feedback) ? response.data.feedback : []);
                setAverageRating(Number(response.data.averageRating) || 0);
                setTotalReviews(Number(response.data.totalReviews) || 0);
                setError('');
            })
            .catch((requestError) => {
                if (!isCurrent) return;
                if (requestError.response?.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }
                setError(requestError.response?.data?.message || 'Could not load your ratings and reviews.');
            })
            .finally(() => {
                if (isCurrent) setLoading(false);
            });

        return () => { isCurrent = false; };
    }, [navigate, retryCount]);

    const handleRetry = () => {
        setLoading(true);
        setRetryCount((count) => count + 1);
    };

    return (
        <div className="my-profile-page">
            <Navbar />
            <main className="my-profile-main">
                <header className="my-profile-heading">
                    <p className="my-profile-eyebrow">YOUR LEARNING COMMUNITY</p>
                    <h1>My Profile</h1>
                    <p>See ratings and reviews learners have shared about your mentoring.</p>
                </header>

                {error && <div className="my-profile-error" role="alert"><span>{error}</span><button type="button" onClick={handleRetry}>Try again</button></div>}

                {loading ? (
                    <div className="my-profile-loading" role="status"><span className="my-profile-spinner" />Loading your feedback…</div>
                ) : !error && (
                    <>
                        <section className="my-profile-rating-summary" aria-label="Your average rating">
                            <div className="my-profile-rating-value">{averageRating.toFixed(1)}</div>
                            <div>
                                <div className="my-profile-summary-stars" aria-label={`${averageRating.toFixed(1)} out of 5 stars`}>
                                    {'★'.repeat(Math.round(averageRating))}{'☆'.repeat(5 - Math.round(averageRating))}
                                </div>
                                <p>Average rating from {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}</p>
                            </div>
                            <span className="my-profile-review-count">{totalReviews}</span>
                        </section>

                        <section className="my-profile-feedback-section" aria-labelledby="received-feedback-heading">
                            <div className="my-profile-section-heading">
                                <div>
                                    <h2 id="received-feedback-heading">Feedback received</h2>
                                    <p>Learner feedback from completed sessions</p>
                                </div>
                            </div>
                            {feedback.length === 0 ? (
                                <div className="my-profile-empty">
                                    <h3>No reviews yet</h3>
                                    <p>After a completed session where you were the mentor, learner feedback will appear here.</p>
                                </div>
                            ) : (
                                <div className="my-profile-review-list">
                                    {feedback.map((item) => (
                                        <article className="my-profile-review-card" key={item._id}>
                                            <div className="my-profile-review-top">
                                                <div>
                                                    <h3>{item.reviewer?.username || 'SkillBridge participant'}</h3>
                                                    <p>{item.session?.title || 'Completed learning session'}{item.session?.skill?.title ? ` · ${item.session.skill.title}` : ''}</p>
                                                </div>
                                                <ReviewStars rating={item.rating} />
                                            </div>
                                            {item.review ? <p className="my-profile-review-text">{item.review}</p> : <p className="my-profile-no-comment">No written comment</p>}
                                            <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</time>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default MyProfile;
