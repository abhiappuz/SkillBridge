import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';
import './Dashboard.css';

function Dashboard() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [skillCount, setSkillCount] = useState(null);
    const [skillsLoading, setSkillsLoading] = useState(true);
    const [skillsError, setSkillsError] = useState('');
    const [skillsRetry, setSkillsRetry] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            navigate('/login');
            return;
        }

        api.get('/auth/me', {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((response) => setUser(response.data))
            .catch((error) => {
                console.error(error);
                localStorage.removeItem('token');
                navigate('/login');
            })
            .finally(() => setLoading(false));
    }, [navigate]);

    useEffect(() => {
        if (!user) return undefined;

        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return undefined;
        }

        let isCurrent = true;
        api.get('/skills', {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((response) => {
                if (!isCurrent) return;
                const skills = Array.isArray(response.data) ? response.data : [];
                const userId = String(user.id || user._id);
                const count = skills.filter((skill) => {
                    const ownerId = skill.owner?._id || skill.owner?.id || skill.owner;
                    return ownerId && String(ownerId) === userId;
                }).length;
                setSkillCount(count);
                setSkillsError('');
            })
            .catch((error) => {
                if (!isCurrent) return;
                if (error.response?.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }
                setSkillCount(null);
                setSkillsError('Could not load your skills. Please try again.');
            })
            .finally(() => {
                if (isCurrent) setSkillsLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, [navigate, user, skillsRetry]);

    const retrySkills = () => {
        setSkillsLoading(true);
        setSkillsError('');
        setSkillsRetry((current) => current + 1);
    };

    if (loading) return <h2>Loading Dashboard...</h2>;
    if (!user) return null;

    return (
        <div className="dashboard-page">
            <Navbar />
            <main className="dashboard-content">
                <header>
                    <div>
                        <h1>Welcome back, {user.username}! 👋</h1>
                        <p>Let's continue learning and sharing knowledge.</p>
                    </div>
                </header>

                <section className="dashboard-cards">
                    <div className="dashboard-card">
                        <h3>My Skills</h3>
                        <h2>{skillsLoading ? '…' : skillCount ?? '—'}</h2>
                        <p>Skills you offer</p>
                        {skillsLoading && <p className="dashboard-card-status" role="status">Loading skill count…</p>}
                        {skillsError && (
                            <p className="dashboard-card-error" role="alert">
                                {skillsError}{' '}
                                <button type="button" onClick={retrySkills}>Retry</button>
                            </p>
                        )}
                    </div>
                    <div className="dashboard-card">
                        <h3>Learning Requests</h3>
                        <h2>0</h2>
                        <p>Requests received</p>
                    </div>
                    <div className="dashboard-card">
                        <h3>Skills Learning</h3>
                        <h2>0</h2>
                        <p>Skills you want to learn</p>
                    </div>
                </section>

                <section className="dashboard-welcome">
                    <h2>Share your knowledge. Learn something new.</h2>
                    <p>Every person has something to teach and something to learn.</p>
                    <button onClick={() => navigate('/explore')}>Explore Skills →</button>
                </section>
            </main>
        </div>
    );
}

export default Dashboard;
