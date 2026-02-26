import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate('/login');
  };

  return (
    <div className="home-container">
      <div className="home-background">
        <div className="home-shape home-shape1"></div>
        <div className="home-shape home-shape2"></div>
        <div className="home-shape home-shape3"></div>
      </div>

      <header className="home-header">
        <div className="home-logo-circle">
          <span className="home-logo-icon">📚</span>
        </div>
        <h1 className="home-title">EDULEARN LMS</h1>
        <p className="home-subtitle">
          A modern learning management system for students, instructors, and admins.
        </p>
      </header>

      <main className="home-main">
        <section className="home-highlight">
          <div className="home-highlight-card">
            <h2>All-in-one learning platform</h2>
            <p>
              Access courses, track progress, manage content, and analyze performance – all from a
              single, beautiful dashboard.
            </p>

            <div className="home-badges">
              <span className="home-badge">Students</span>
              <span className="home-badge">Instructors</span>
              <span className="home-badge">Admins</span>
              <span className="home-badge">Creators</span>
            </div>

            <button className="home-cta-btn" onClick={handleGetStarted}>
              Get Started
            </button>
          </div>

          <div className="home-showcase">
            <div className="home-card home-card-1">
              <h3>Interactive Courses</h3>
              <p>Engaging modules, quizzes, and assignments to make learning fun and effective.</p>
            </div>
            <div className="home-card home-card-2">
              <h3>Role-based Dashboards</h3>
              <p>Customized views for students, instructors, admins, and content creators.</p>
            </div>
            <div className="home-card home-card-3">
              <h3>Progress Tracking</h3>
              <p>Monitor performance with clean analytics and reports.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <p>© {new Date().getFullYear()} EduLearn LMS • Built for smart learning</p>
      </footer>
    </div>
  );
};

export default Home;
