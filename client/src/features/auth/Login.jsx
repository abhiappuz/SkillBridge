import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './Auth.css';

function Login() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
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
            const response = await api.post('/auth/login', form);

            localStorage.setItem('token', response.data.token);

            navigate('/dashboard');
        } catch (err) {
            setError(
                err.response?.data?.message || 'Invalid email or password.'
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
                    <h1>Welcome back to your learning journey.</h1>
                    <p>
                        Continue connecting, sharing knowledge
                        and discovering new opportunities.
                    </p>
                </div>

                <div className="auth-footer">
                    Your next skill starts here.
                </div>
            </div>

            <div className="auth-right">
                <form className="auth-form" onSubmit={handleSubmit}>

                    <span className="auth-label">WELCOME BACK</span>

                    <h2>Log in to SkillBridge</h2>

                    <p className="auth-subtitle">
                        Enter your details to access your account.
                    </p>

                    {error && <div className="auth-error">{error}</div>}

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
                        placeholder="Enter your password"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Log In →'}
                    </button>

                    <p className="auth-switch">
                        Don't have an account?
                        <Link to="/register"> Create an account</Link>
                    </p>

                </form>
            </div>

        </div>
    );
}

export default Login;