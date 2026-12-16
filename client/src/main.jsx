/**
 * Main entry point for the SkillBridge React app.
 * Renders the root App component into the DOM.
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// ReactDOM.render is used in simple setups; for Vite we use createRoot.
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);