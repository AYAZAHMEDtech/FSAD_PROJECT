import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState(''); // can contain anything while typing
  const [role, setRole] = useState('student');
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { login } = useAuth();

  const demoCredentials = [
    { role: 'admin', email: 'admin@edulearn.com', password: 'admin123', label: 'Admin' },
    { role: 'instructor', email: 'instructor@edulearn.com', password: 'instructor123', label: 'Instructor' },
    { role: 'student', email: 'student@edulearn.com', password: 'student123', label: 'Student' },
    { role: 'content-creator', email: 'creator@edulearn.com', password: 'creator123', label: 'Content Creator' }
  ];

  const handleDemoLogin = (credential) => {
    setEmail(credential.email);
    setPassword(credential.password);
    setRole(credential.role);
    setIsSignup(false);
    setErrors({});
  };

  // Validation on submit
  const validate = () => {
    const newErrors = {};

    // basic email pattern check
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password || password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (isSignup) {
      // extract only digits from whatever user typed
      const digitsOnly = phone.replace(/\D/g, '');
      if (digitsOnly.length !== 10) {
        newErrors.phone = 'Phone number must contain exactly 10 digits';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) return;

    if (isSignup) {
      const digitsOnly = phone.replace(/\D/g, '');

      // SIGNUP FLOW – replace this console with real signup logic later
      console.log('Signup with:', { email, password, phone: digitsOnly, role });
      alert('Account created! Please log in.');
      setIsSignup(false);
      setPassword('');
      setPhone('');
      return;
    }

    // LOGIN FLOW
    login(email, password, role);

    switch (role) {
      case 'admin':
        navigate('/admin');
        break;
      case 'instructor':
        navigate('/instructor');
        break;
      case 'student':
        navigate('/student');
        break;
      case 'content-creator':
        navigate('/content-creator');
        break;
      default:
        navigate('/');
    }
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="shape shape1"></div>
        <div className="shape shape2"></div>
        <div className="shape shape3"></div>
      </div>

      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">📚</div>
          <h1>{isSignup ? 'Create your EduLearn account' : 'Welcome to EduLearn'}</h1>
          <p>
            {isSignup
              ? 'Join EduLearn and start your learning journey'
              : 'Your comprehensive learning management platform'}
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {/* EMAIL FIRST */}
          <div className="form-group">
            <label htmlFor="email">{isSignup ? 'Email Address*' : 'Email Address'}</label>
            <input
              type="email"
              id="email"
              placeholder="example@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {errors.email && <p className="error-text">{errors.email}</p>}
          </div>

          {/* PASSWORD SECOND */}
          <div className="form-group">
            <label htmlFor="password">{isSignup ? 'Password*' : 'Password'}</label>
            <input
              type="password"
              id="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
            {errors.password && <p className="error-text">{errors.password}</p>}
          </div>

          {/* PHONE THIRD – only in signup; can type anything but must be 10 digits when validated */}
          {isSignup && (
            <div className="form-group">
              <label htmlFor="phone">Phone Number*</label>
              <input
                type="text"
                id="phone"
                placeholder="Enter your phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              {errors.phone && <p className="error-text">{errors.phone}</p>}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="role">Select Your Role</label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="role-select"
            >
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
              <option value="admin">Admin</option>
              <option value="content-creator">Content Creator</option>
            </select>
          </div>

          <button type="submit" className="login-btn">
            {isSignup ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <div className="login-footer">
          {!isSignup && (
            <>
              <p className="demo-title">Quick Demo Login</p>
              <div className="demo-credentials">
                {demoCredentials.map((credential) => (
                  <button
                    key={credential.role}
                    type="button"
                    className="demo-btn"
                    onClick={() => handleDemoLogin(credential)}
                  >
                    <span className="demo-role">{credential.label}</span>
                    <span className="demo-email">{credential.email}</span>
                    <span className="demo-password">{credential.password}</span>
                  </button>
                ))}
              </div>
              <p className="demo-note">Click any button above to auto-fill demo credentials</p>
            </>
          )}

          <p className="toggle-auth-text">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}
            <button
              type="button"
              className="toggle-auth-btn"
              onClick={() => {
                setIsSignup((prev) => !prev);
                setPassword('');
                setPhone('');
                setErrors({});
              }}
            >
              {isSignup ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
