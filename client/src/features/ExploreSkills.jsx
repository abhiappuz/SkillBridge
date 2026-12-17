import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import './ExploreSkills.css';

function getErrorMessage(error) {
    return error.response?.data?.message || 'Could not load skills. Please try again.';
}

function ExploreSkills() {
    const navigate = useNavigate();
    const [skills, setSkills] = useState([]);
    const [currentUserId, setCurrentUserId] = useState(null);
    const [identityError, setIdentityError] = useState(false);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [retryCount, setRetryCount] = useState(0);
    const [sendingSkillId, setSendingSkillId] = useState(null);
    const [requestFeedback, setRequestFeedback] = useState(null);

    useEffect(() => {
        let isCurrent = true;
        const token = localStorage.getItem('token');
        const identityRequest = token
            ? api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
                .then((response) => ({ user: response.data }))
                .catch(() => ({ error: true }))
            : Promise.resolve({ user: null });

        Promise.all([api.get('/skills'), identityRequest])
            .then(([skillsResponse, identityResult]) => {
                if (!isCurrent) return;
                setSkills(Array.isArray(skillsResponse.data) ? skillsResponse.data : []);
                const userId = identityResult.user?.id || identityResult.user?._id;
                setCurrentUserId(userId ? String(userId) : null);
                setIdentityError(Boolean(identityResult.error || (token && !userId)));
                setError('');
            })
            .catch((requestError) => {
                if (isCurrent) setError(getErrorMessage(requestError));
            })
            .finally(() => {
                if (isCurrent) setLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, [retryCount]);

    const categories = useMemo(() => (
        [...new Set(skills.map((skill) => skill.category).filter(Boolean))]
            .sort((first, second) => first.localeCompare(second))
    ), [skills]);

    const filteredSkills = useMemo(() => {
        const normalizedSearch = search.trim().toLocaleLowerCase();
        return skills.filter((skill) => {
            const matchesTitle = (skill.title || '').toLocaleLowerCase().includes(normalizedSearch);
            const matchesCategory = !category || skill.category === category;
            return matchesTitle && matchesCategory;
        });
    }, [category, search, skills]);

    const handleRequest = async (skill) => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        setSendingSkillId(skill._id);
        setRequestFeedback(null);
        try {
            await api.post('/learning-requests', { skillId: skill._id }, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setRequestFeedback({
                skillId: skill._id,
                type: 'success',
                message: 'Learning request sent successfully.',
            });
        } catch (requestError) {
            if (requestError.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }
            setRequestFeedback({
                skillId: skill._id,
                type: 'error',
                message: requestError.response?.data?.message || 'Could not send your request. Please try again.',
            });
        } finally {
            setSendingSkillId(null);
        }
    };

    const handleRetry = () => {
        setLoading(true);
        setError('');
        setRetryCount((current) => current + 1);
    };

    const clearFilters = () => {
        setSearch('');
        setCategory('');
        setRequestFeedback(null);
    };

    return (
        <div className="explore-skills-page">
            <Navbar />
            <main className="explore-main">
                <section className="explore-heading">
                    <div>
                        <p className="explore-eyebrow">FIND YOUR NEXT SKILL</p>
                        <h1>Explore Skills</h1>
                        <p>Discover what our community can teach you.</p>
                    </div>
                    {!loading && !error && (
                        <div className="explore-result-count" aria-live="polite">
                            {filteredSkills.length} {filteredSkills.length === 1 ? 'skill' : 'skills'}
                        </div>
                    )}
                </section>

                <section className="explore-filters" aria-label="Filter skills">
                    <label className="explore-search-field">
                        <span>Search by skill</span>
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setRequestFeedback(null);
                            }}
                            placeholder="Try photography or Python"
                        />
                    </label>
                    <label className="explore-category-field">
                        <span>Category</span>
                        <select
                            value={category}
                            onChange={(event) => {
                                setCategory(event.target.value);
                                setRequestFeedback(null);
                            }}
                        >
                            <option value="">All categories</option>
                            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                    </label>
                    {(search || category) && (
                        <button className="explore-clear-filters" type="button" onClick={clearFilters}>
                            Clear filters
                        </button>
                    )}
                </section>

                {identityError && !error && (
                    <p className="explore-identity-note" role="status">
                        We couldn’t verify your account, so learning requests are temporarily unavailable.
                    </p>
                )}
                {requestFeedback && (
                    <p className={`explore-request-note explore-request-${requestFeedback.type}`} role={requestFeedback.type === 'error' ? 'alert' : 'status'}>
                        {requestFeedback.message}
                    </p>
                )}

                {loading ? (
                    <div className="explore-state" role="status">
                        <span className="explore-spinner" /> Loading skills…
                    </div>
                ) : error ? (
                    <div className="explore-state explore-error-state">
                        <p role="alert">{error}</p>
                        <button type="button" className="explore-primary-button" onClick={handleRetry}>Try again</button>
                    </div>
                ) : filteredSkills.length === 0 ? (
                    <div className="explore-empty">
                        <div className="explore-empty-icon" aria-hidden="true">✳</div>
                        <h2>{skills.length === 0 ? 'No skills shared yet' : 'No skills match those filters'}</h2>
                        <p>{skills.length === 0
                            ? 'Check back soon as more people share what they know.'
                            : 'Try another search or category to see more skills.'}</p>
                        {skills.length > 0 && (
                            <button type="button" className="explore-secondary-button" onClick={clearFilters}>
                                Clear filters
                            </button>
                        )}
                    </div>
                ) : (
                    <section className="explore-skill-grid" aria-label="Available skills">
                        {filteredSkills.map((skill) => {
                            const ownerId = skill.owner?._id || skill.owner?.id || skill.owner;
                            const isOwnSkill = currentUserId && ownerId && String(ownerId) === currentUserId;

                            return (
                                <article className="explore-skill-card" key={skill._id}>
                                    <div className="explore-skill-meta">
                                        <span className="explore-category-chip">{skill.category}</span>
                                        <span className="explore-level">{skill.level || 'beginner'}</span>
                                    </div>
                                    <h2>{skill.title}</h2>
                                    <p className="explore-description">{skill.description}</p>
                                    <p className="explore-owner">
                                        <span>Offered by</span> {skill.owner?.username || 'SkillBridge member'}
                                    </p>
                                    {!isOwnSkill && !identityError && (
                                        <button
                                            type="button"
                                            className="explore-primary-button"
                                    disabled={sendingSkillId === skill._id}
                                            onClick={() => handleRequest(skill)}
                                        >
                                    {sendingSkillId === skill._id ? 'Sending…' : 'Request to Learn'}
                                        </button>
                                    )}
                                </article>
                            );
                        })}
                    </section>
                )}
            </main>
        </div>
    );
}

export default ExploreSkills;
