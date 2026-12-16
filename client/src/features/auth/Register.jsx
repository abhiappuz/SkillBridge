import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './Auth.css';

function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: '',
        email: '',
        password: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await api.post('/auth/register', form);

            localStorage.setItem('token', response.data.token);

            navigate('/dashboard');
        } catch (err) {
            setError(
                err.response?.data?.message || 'Registration failed.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-left">
                <Link to="/" className="auth-logo">
                    Skill<span>Bridge</span>.
                </Link>

                <div>
                    <h1>Every skill has a story. Start yours here.</h1>
                    <p>
                        Join a community where knowledge is shared,
                        connections are built and everyone grows together.
                    </p>
                </div>

                <div className="auth-footer">
                    Learn Together. Grow Together.
                </div>
            </div>

            <div className="auth-right">
                <form className="auth-form" onSubmit={handleSubmit}>

                    <span className="auth-label">GET STARTED</span>

                    <h2>Create your account</h2>

                    <p className="auth-subtitle">
                        Join SkillBridge and start sharing your knowledge.
                    </p>

                    {error && <div className="auth-error">{error}</div>}

                    <label>Username</label>
                    <input
                        type="text"
                        name="username"
                        placeholder="Enter your username"
                        value={form.username}
                        onChange={handleChange}
                        required
                    />

                    <label>Email Address</label>
                    <input
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        placeholder="Create a password"
                        value={form.password}
                        onChange={handleChange}
                        required
                        minLength={8}
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? 'Creating account...' : 'Create Account →'}
                    </button>

                    <p className="auth-switch">
                        Already have an account?
                        <Link to="/login"> Log in</Link>
                    </p>

                </form>
            </div>

        </div>
    );
}

export default Register;