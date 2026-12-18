import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';
import './MySkills.css';

const EMPTY_FORM = {
    title: '',
    description: '',
    category: '',
    level: 'beginner',
};

const LEVELS = ['beginner', 'intermediate', 'advanced'];

function getErrorMessage(error, fallback) {
    return error.response?.data?.message || fallback;
}

function MySkills() {
    const navigate = useNavigate();

    const [skills, setSkills] = useState([]);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const getAuthConfig = useCallback(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            navigate('/login');
            return null;
        }

        return {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        };
    }, [navigate]);

    // Fetch skills without directly updating component state
    const fetchSkills = useCallback(async () => {
        const config = getAuthConfig();

        if (!config) return null;

        const [userResponse, skillsResponse] = await Promise.all([
            api.get('/auth/me', config),
            api.get('/skills', config),
        ]);

        const userId = String(
            userResponse.data.id || userResponse.data._id
        );

        const allSkills = Array.isArray(skillsResponse.data)
            ? skillsResponse.data
            : [];

        return allSkills.filter((skill) => {
            const ownerId =
                skill.owner?._id ||
                skill.owner?.id ||
                skill.owner;

            return ownerId && String(ownerId) === userId;
        });
    }, [getAuthConfig]);

    // Initial skill loading
    useEffect(() => {
        let active = true;

        fetchSkills()
            .then((loadedSkills) => {
                if (active && loadedSkills) {
                    setSkills(loadedSkills);
                    setError('');
                }
            })
            .catch((requestError) => {
                if (!active) return;

                if (requestError.response?.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }

                setError(
                    getErrorMessage(
                        requestError,
                        'Could not load your skills. Please try again.'
                    )
                );
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [fetchSkills, navigate]);

    const handleChange = (event) => {
        setForm((current) => ({
            ...current,
            [event.target.name]: event.target.value,
        }));

        setError('');
        setNotice('');
    };

    const resetForm = () => {
        setForm(EMPTY_FORM);
        setEditingId(null);
    };

    // Add or update a skill
    const handleSubmit = async (event) => {
        event.preventDefault();

        const trimmed = Object.fromEntries(
            Object.entries(form).map(([key, value]) => [
                key,
                value.trim(),
            ])
        );

        if (
            !trimmed.title ||
            !trimmed.description ||
            !trimmed.category
        ) {
            setError(
                'Please complete the title, description, and category.'
            );
            return;
        }

        const config = getAuthConfig();

        if (!config) return;

        setSaving(true);
        setError('');
        setNotice('');

        try {
            if (editingId) {
                await api.patch(
                    `/skills/${editingId}`,
                    trimmed,
                    config
                );

                setNotice('Skill updated successfully.');
            } else {
                await api.post('/skills', trimmed, config);

                setNotice('Skill added successfully.');
            }

            resetForm();

            // Refresh the skills list after a successful save
            try {
                const refreshedSkills = await fetchSkills();

                if (refreshedSkills) {
                    setSkills(refreshedSkills);
                }
            } catch (refreshError) {
                if (refreshError.response?.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }

                setError(
                    getErrorMessage(
                        refreshError,
                        'Could not load your skills. Please try again.'
                    )
                );
            }
        } catch (requestError) {
            if (requestError.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }

            setError(
                getErrorMessage(
                    requestError,
                    'Could not save this skill. Please try again.'
                )
            );
        } finally {
            setSaving(false);
        }
    };

    const startEditing = (skill) => {
        setEditingId(skill._id);

        setForm({
            title: skill.title || '',
            description: skill.description || '',
            category: skill.category || '',
            level: skill.level || 'beginner',
        });

        setError('');
        setNotice('');

        document.getElementById('skill-form')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        });
    };

    // Delete a skill
    const handleDelete = async (skill) => {
        if (
            !window.confirm(
                `Delete “${skill.title}”? This cannot be undone.`
            )
        ) {
            return;
        }

        const config = getAuthConfig();

        if (!config) return;

        setDeletingId(skill._id);
        setError('');
        setNotice('');

        try {
            await api.delete(`/skills/${skill._id}`, config);

            setSkills((current) =>
                current.filter((item) => item._id !== skill._id)
            );

            if (editingId === skill._id) {
                resetForm();
            }

            setNotice('Skill deleted successfully.');
        } catch (requestError) {
            if (requestError.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }

            setError(
                getErrorMessage(
                    requestError,
                    'Could not delete this skill. Please try again.'
                )
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="my-skills-page">
            <Navbar />

            <main className="skills-main">
                <div className="skills-heading">
                    <div>
                        <p className="skills-eyebrow">
                            YOUR KNOWLEDGE, YOUR WAY
                        </p>

                        <h1>My Skills</h1>

                        <p>
                            Share what you know and keep your teaching skills
                            up to date.
                        </p>
                    </div>

                    <div className="skills-count" aria-live="polite">
                        <strong>{skills.length}</strong>

                        <span>
                            {skills.length === 1
                                ? 'skill offered'
                                : 'skills offered'}
                        </span>
                    </div>
                </div>

                {error && (
                    <div
                        className="skills-message skills-error"
                        role="alert"
                    >
                        {error}
                    </div>
                )}

                {notice && (
                    <div
                        className="skills-message skills-success"
                        role="status"
                    >
                        {notice}
                    </div>
                )}

                <section
                    className="skills-list-section"
                    aria-labelledby="skills-list-heading"
                >
                    <div className="skills-section-title">
                        <div>
                            <h2 id="skills-list-heading">
                                Skills you offer
                            </h2>

                            <p>
                                Manage the skills other learners can find.
                            </p>
                        </div>

                        <a href="#skill-form" className="skills-add-link">
                            ＋ Add a skill
                        </a>
                    </div>

                    {loading ? (
                        <div className="skills-state" role="status">
                            <span className="skills-spinner" />
                            Loading your skills…
                        </div>
                    ) : skills.length === 0 ? (
                        <div className="skills-empty">
                            <div
                                className="skills-empty-icon"
                                aria-hidden="true"
                            >
                                ✳
                            </div>

                            <h3>Your skills list is ready</h3>

                            <p>
                                Add your first skill so learners can discover
                                what you teach.
                            </p>

                            <a
                                href="#skill-form"
                                className="skills-primary-button"
                            >
                                Add your first skill
                            </a>
                        </div>
                    ) : (
                        <div className="skills-grid">
                            {skills.map((skill) => (
                                <article
                                    className="skill-card"
                                    key={skill._id}
                                >
                                    <div className="skill-card-top">
                                        <span className="skill-category">
                                            {skill.category}
                                        </span>

                                        <span className="skill-level">
                                            {skill.level || 'beginner'}
                                        </span>
                                    </div>

                                    <h3>{skill.title}</h3>

                                    <p>{skill.description}</p>

                                    <div className="skill-card-actions">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                startEditing(skill)
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="skill-delete"
                                            onClick={() =>
                                                handleDelete(skill)
                                            }
                                            disabled={
                                                deletingId === skill._id
                                            }
                                        >
                                            {deletingId === skill._id
                                                ? 'Deleting…'
                                                : 'Delete'}
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <section
                    className="skill-form-panel"
                    id="skill-form"
                    aria-labelledby="skill-form-heading"
                >
                    <div className="skills-section-title">
                        <div>
                            <h2 id="skill-form-heading">
                                {editingId ? 'Edit skill' : 'Add a skill'}
                            </h2>

                            <p>
                                {editingId
                                    ? 'Update the details learners see.'
                                    : 'Tell learners what you can help them learn.'}
                            </p>
                        </div>

                        {editingId && (
                            <button
                                className="skills-cancel"
                                type="button"
                                onClick={resetForm}
                            >
                                Cancel edit
                            </button>
                        )}
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="skill-form-grid">
                            <label>
                                Skill name

                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={handleChange}
                                    placeholder="e.g. Web design"
                                    maxLength={80}
                                    required
                                />
                            </label>

                            <label>
                                Category

                                <input
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    placeholder="e.g. Design"
                                    maxLength={60}
                                    required
                                />
                            </label>

                            <label className="skill-level-field">
                                Level

                                <select
                                    name="level"
                                    value={form.level}
                                    onChange={handleChange}
                                >
                                    {LEVELS.map((level) => (
                                        <option key={level} value={level}>
                                            {level[0].toUpperCase() +
                                                level.slice(1)}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="skill-description-field">
                                Description

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="What can learners expect to learn from you?"
                                    rows="4"
                                    maxLength={500}
                                    required
                                />
                            </label>
                        </div>

                        <div className="skill-form-footer">
                            <span>
                                Keep it clear and specific (up to 500
                                characters).
                            </span>

                            <button
                                type="submit"
                                className="skills-primary-button"
                                disabled={saving}
                            >
                                {saving
                                    ? 'Saving…'
                                    : editingId
                                        ? 'Save changes'
                                        : 'Add skill'}
                            </button>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
}

export default MySkills;