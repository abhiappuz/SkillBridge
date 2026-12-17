import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Login from './features/auth/Login';
import './App.css';
import Register from './features/auth/Register';
import Dashboard from './features/dashboard/Dashboard';
import MySkills from './features/skills/MySkills';
import ExploreSkills from './features/ExploreSkills';
import LearningRequests from './features/LearningRequests';
import LearningSessions from './features/LearningSessions';
import MyProfile from './features/MyProfile';
import AccountSettings from './features/AccountSettings';
import Complaints from './features/Complaints';
import AdminDashboard from './features/admin/AdminDashboard';
import AdminRoute from './components/AdminRoute';
import UserRoute from './components/UserRoute';
import AdminComplaints from './features/admin/AdminComplaints';

function Home() {
const categories = [
'Programming',
'Design',
'Marketing',
'Photography',
'Communication',
'Business'
];

return (
    <div className="app">

        <nav className="navbar">
            <Link to="/" className="logo">
                Skill<span>Bridge</span>.
            </Link>

            <div className="nav-links">
                <a href="#home">Home</a>
                <a href="#explore">Explore Skills</a>
                <a href="#how-it-works">How It Works</a>
                <a href="#about">About</a>
            </div>

            <div className="nav-buttons">
                <Link to="/login" className="login-btn">Log In</Link>
                <Link to="/register" className="signup-btn">Get Started ↗</Link>
            </div>
        </nav>

        <section className="hero" id="home">
            <div className="hero-content">
                <div className="badge">
                    ✦ Learn Together. Grow Together.
                </div>

                <h1>
                    Share What You Know.
                    <br />
                    <span>Learn What You Love.</span>
                </h1>

                <p>
                    Connect with people who have the skills you want
                    and share the knowledge you already have.
                    Learning becomes better when we learn together.
                </p>

                <div className="hero-buttons">
                    <a href="#explore" className="primary-btn">
                        Explore Skills →
                    </a>

                    <Link to="/register" className="secondary-btn">
                        Become a Mentor
                    </Link>
                </div>

                <div className="hero-stats">
                    <div>
                        <h3>Learn</h3>
                        <p>New Skills</p>
                    </div>
                    <div>
                        <h3>Share</h3>
                        <p>Your Knowledge</p>
                    </div>
                    <div>
                        <h3>Connect</h3>
                        <p>With People</p>
                    </div>
                </div>
            </div>

            <div className="hero-visual">
                <div className="visual-card">
                    <div className="visual-icon">🌱</div>
                    <h2>Grow through sharing.</h2>
                    <p>
                        Every skill has value. Every person has
                        something to teach.
                    </p>

                    <div className="visual-tags">
                        <span>💻 Technology</span>
                        <span>🎨 Creativity</span>
                        <span>📈 Business</span>
                    </div>
                </div>

                <div className="floating-card">
                    ✨ Knowledge connects us
                </div>
            </div>
        </section>

        <section className="search-section" id="explore">
            <h2>What would you like to learn?</h2>
            <p>Discover skills shared by people in our community.</p>

            <div className="search-box">
                <span>🔍</span>
                <input placeholder="Search for Python, UI Design, Marketing..." />
                <button>Search</button>
            </div>

            <div className="categories">
                {categories.map(category => (
                    <button key={category}>{category}</button>
                ))}
            </div>
        </section>

        <section className="how-section" id="how-it-works">
            <div className="section-heading">
                <span>HOW IT WORKS</span>
                <h2>Learning is better together.</h2>
                <p>
                    A simple way to exchange knowledge and develop new skills.
                </p>
            </div>

            <div className="steps">
                <div className="step-card">
                    <div className="step-icon">🔎</div>
                    <h3>Discover</h3>
                    <p>Explore skills and find people who can teach what you want to learn.</p>
                    <span>01</span>
                </div>

                <div className="step-card">
                    <div className="step-icon">🤝</div>
                    <h3>Connect</h3>
                    <p>Send learning requests and connect with people who share your interests.</p>
                    <span>02</span>
                </div>

                <div className="step-card">
                    <div className="step-icon">🚀</div>
                    <h3>Grow</h3>
                    <p>Exchange knowledge, learn together and develop valuable skills.</p>
                    <span>03</span>
                </div>
            </div>
        </section>

        <section className="cta-section" id="about">
            <h2>Your knowledge can change someone's journey.</h2>
            <p>
                Join a community where everyone has something to teach
                and something to learn.
            </p>
            <Link to="/register" className="cta-button">
                Join SkillBridge →
            </Link>
        </section>

        <footer>
            <div className="logo">
                Skill<span>Bridge</span>.
            </div>
            <p>Connecting people through the power of shared knowledge.</p>
            <span>© 2026 SkillBridge. All rights reserved.</span>
        </footer>

    </div>
);

}

function App() {
return (
<BrowserRouter>
<Routes>
<Route path="/" element={<Home />} />
<Route path="/login" element={<Login />} />
<Route path="/register" element={<Register />} />
<Route path="/dashboard" element={<UserRoute><Dashboard /></UserRoute>} />
<Route path="/my-skills" element={<UserRoute><MySkills /></UserRoute>} />
<Route path="/explore" element={<UserRoute><ExploreSkills /></UserRoute>} />
<Route path="/requests" element={<UserRoute><LearningRequests /></UserRoute>} />
<Route path="/sessions" element={<UserRoute><LearningSessions /></UserRoute>} />
<Route path="/profile" element={<UserRoute><MyProfile /></UserRoute>} />
<Route path="/account-settings" element={<UserRoute><AccountSettings /></UserRoute>} />
<Route path="/complaints" element={<UserRoute><Complaints /></UserRoute>} />
<Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
<Route path="/admin/complaints" element={<AdminRoute><AdminComplaints /></AdminRoute>} />
</Routes>
</BrowserRouter>
);
}

export default App;
