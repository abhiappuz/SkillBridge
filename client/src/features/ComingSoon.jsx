import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './ComingSoon.css';

const sectionNames = {
    '/explore': 'Explore Skills',
    '/requests': 'Learning Requests',
    '/profile': 'My Profile',
};

function ComingSoon() {
    const { pathname } = useLocation();
    const sectionName = sectionNames[pathname] || 'This section';

    return (
        <div className="coming-soon-page">
            <Navbar />
            <main className="coming-soon-content">
                <span className="coming-soon-eyebrow">SKILLBRIDGE</span>
                <h1>{sectionName}</h1>
                <p>This section is coming soon. You can continue managing your skills or return to your dashboard.</p>
            </main>
        </div>
    );
}

export default ComingSoon;
