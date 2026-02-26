import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import { useCourses } from '../context/CoursesContext';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { courses, updateCourse, deleteCourse: removeCourse } = useCourses();
  const [activeSection, setActiveSection] = useState('overview');
  const [users, setUsers] = useState([]);

  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'student' });

  // Load users from localStorage on mount
  useEffect(() => {
    const savedUsers = localStorage.getItem('lmsUsers');
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    } else {
      // Default users
      setUsers([
        { id: 1, name: 'John Doe', email: 'john@example.com', role: 'student' },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'instructor' },
        { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'content-creator' }
      ]);
    }
  }, []);

  // Save users to localStorage whenever they change
  useEffect(() => {
    if (users.length > 0) {
      localStorage.setItem('lmsUsers', JSON.stringify(users));
    }
  }, [users]);

  const handleAddUser = (e) => {
    e.preventDefault();
    if (newUser.name && newUser.email) {
      setUsers([...users, { ...newUser, id: users.length + 1 }]);
      setNewUser({ name: '', email: '', role: 'student' });
    }
  };

  const handleDeleteUser = (id) => {
    setUsers(users.filter(user => user.id !== id));
  };

  const handleDeleteCourse = (id) => {
    if (confirm('Are you sure you want to delete this course?')) {
      removeCourse(id);
    }
  };

  const handleToggleCourseStatus = (id) => {
    const course = courses.find(c => c.id === id);
    if (course) {
      updateCourse(id, { 
        status: course.status === 'active' ? 'draft' : 'active' 
      });
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <p>Manage platform settings, users, roles, and course content</p>
        </div>

        <div className="dashboard-cards">
          <Card
            icon="👥"
            title="Total Users"
            description={`${users.length} registered users`}
            className="info-card"
            onClick={() => setActiveSection('users')}
          />
          <Card
            icon="📚"
            title="Total Courses"
            description={`${courses.length} courses available`}
            className="success-card"
            onClick={() => setActiveSection('courses')}
          />
          <Card
            icon="⚙️"
            title="Platform Settings"
            description="Configure system settings"
            className="warning-card"
            onClick={() => setActiveSection('settings')}
          />
          <Card
            icon="📊"
            title="Analytics"
            description="View platform statistics"
            className="action-card"
            onClick={() => setActiveSection('analytics')}
          />
        </div>

        {activeSection === 'users' && (
          <div className="section-content">
            <h2>User Management</h2>
            
            <div className="add-user-form">
              <h3>Add New User</h3>
              <form onSubmit={handleAddUser}>
                <input
                  type="text"
                  placeholder="Name"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  required
                />
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                >
                  <option value="student">Student</option>
                  <option value="instructor">Instructor</option>
                  <option value="content-creator">Content Creator</option>
                  <option value="admin">Admin</option>
                </select>
                <button type="submit">Add User</button>
              </form>
            </div>

            <div className="users-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td><span className="role-badge">{user.role}</span></td>
                      <td>
                        <button className="delete-btn" onClick={() => handleDeleteUser(user.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSection === 'courses' && (
          <div className="section-content">
            <h2>Course Management</h2>
            <div className="courses-grid">
              {courses.map(course => (
                <div key={course.id} className="course-card">
                  <div className="course-header">
                    <h3>{course.title}</h3>
                    <span className={`status-badge ${course.status}`}>{course.status}</span>
                  </div>
                  <p className="course-instructor">👨‍🏫 {course.instructor}</p>
                  <p className="course-students">👥 {course.students || 0} students enrolled</p>
                  <div className="course-actions">
                    <button 
                      className="toggle-btn"
                      onClick={() => handleToggleCourseStatus(course.id)}
                    >
                      {course.status === 'active' ? 'Set Draft' : 'Activate'}
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteCourse(course.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'settings' && (
          <div className="section-content">
            <h2>Platform Settings</h2>
            <div className="settings-form">
              <div className="setting-item">
                <label>Platform Name</label>
                <input type="text" defaultValue="EduLearn LMS" />
              </div>
              <div className="setting-item">
                <label>Max Students per Course</label>
                <input type="number" defaultValue="100" />
              </div>
              <div className="setting-item">
                <label>Enable Course Reviews</label>
                <input type="checkbox" defaultChecked />
              </div>
              <div className="setting-item">
                <label>Auto-Approve Courses</label>
                <input type="checkbox" />
              </div>
              <button className="save-btn">Save Settings</button>
            </div>
          </div>
        )}

        {activeSection === 'analytics' && (
          <div className="section-content">
            <h2>Platform Analytics</h2>
            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>Total Revenue</h3>
                <p className="analytics-value">$24,500</p>
                <span className="analytics-change positive">+12% from last month</span>
              </div>
              <div className="analytics-card">
                <h3>Active Students</h3>
                <p className="analytics-value">1,234</p>
                <span className="analytics-change positive">+8% from last month</span>
              </div>
              <div className="analytics-card">
                <h3>Course Completion Rate</h3>
                <p className="analytics-value">78%</p>
                <span className="analytics-change positive">+5% from last month</span>
              </div>
              <div className="analytics-card">
                <h3>Avg. Rating</h3>
                <p className="analytics-value">4.6 ⭐</p>
                <span className="analytics-change positive">+0.3 from last month</span>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'overview' && (
          <div className="section-content">
            <h2>Platform Overview</h2>
            <p className="overview-text">
              Welcome to the Admin Dashboard. Here you can manage all aspects of the EduLearn platform.
              Use the cards above to navigate to different sections or view real-time analytics.
            </p>
            <div className="quick-stats">
              <div className="stat-box">
                <span className="stat-icon">👥</span>
                <span className="stat-number">{users.length}</span>
                <span className="stat-label">Total Users</span>
              </div>
              <div className="stat-box">
                <span className="stat-icon">📚</span>
                <span className="stat-number">{courses.length}</span>
                <span className="stat-label">Active Courses</span>
              </div>
              <div className="stat-box">
                <span className="stat-icon">✅</span>
                <span className="stat-number">{courses.filter(c => c.status === 'active').length}</span>
                <span className="stat-label">Published Courses</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
