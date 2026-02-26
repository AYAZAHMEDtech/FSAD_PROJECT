import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import { useCourses } from '../context/CoursesContext';
import { useAuth } from '../context/AuthContext';
import { useAssignments } from '../context/AssignmentsContext';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { getEnrolledCourses, getAvailableCourses, enrollInCourse, updateProgress, courses: allCourses } = useCourses();
  const { getStudentAssignments, submitAssignment, assignments: allAssignments } = useAssignments();
  const [activeSection, setActiveSection] = useState('overview');
  
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);

  // Update courses when context changes
  useEffect(() => {
    setEnrolledCourses(getEnrolledCourses(user.id));
    setAvailableCourses(getAvailableCourses(user.id));
  }, [user.id, allCourses]);

  // Update assignments when context changes
  useEffect(() => {
    setAssignments(getStudentAssignments(user.id));
  }, [user.id, allAssignments]);

  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleEnroll = (courseId) => {
    enrollInCourse(user.id, courseId);
  };

  const handleContinueLearning = (courseId) => {
    alert(`Continuing course... This would navigate to the course content page.`);
    // In a real app, navigate to course content
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleSubmitAssignment = (assignmentId) => {
    if (selectedFile) {
      submitAssignment(assignmentId, user.id, user.name, selectedFile);
      setSelectedAssignment(null);
      setSelectedFile(null);
      alert(`Assignment submitted successfully!\nFile: ${selectedFile.name}`);
    } else {
      alert('Please select a file to submit.');
    }
  };

  const handleOpenSubmissionForm = (assignmentId) => {
    setSelectedAssignment(assignmentId);
    setSelectedFile(null);
  };

  const handleCancelSubmission = () => {
    setSelectedAssignment(null);
    setSelectedFile(null);
  };

  const handleProgressUpdate = (courseId, newProgress) => {
    updateProgress(user.id, courseId, newProgress);
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Student Dashboard</h1>
          <p>Enroll in courses, submit assignments, and track your progress</p>
        </div>

        <div className="dashboard-cards">
          <Card
            icon="📚"
            title="My Courses"
            description={`${enrolledCourses.length} enrolled courses`}
            className="info-card"
            onClick={() => setActiveSection('courses')}
          />
          <Card
            icon="📝"
            title="Assignments"
            description={`${assignments.filter(a => a.status === 'pending').length} pending`}
            className="warning-card"
            onClick={() => setActiveSection('assignments')}
          />
          <Card
            icon="📊"
            title="Progress"
            description="Track your learning"
            className="success-card"
            onClick={() => setActiveSection('progress')}
          />
          <Card
            icon="🔍"
            title="Browse Courses"
            description={`${availableCourses.length} available`}
            className="action-card"
            onClick={() => setActiveSection('browse')}
          />
        </div>

        {activeSection === 'courses' && (
          <div className="section-content">
            <h2>My Enrolled Courses</h2>
            <div className="courses-grid">
              {enrolledCourses.map(course => (
                <div key={course.id} className="course-card">
                  <h3>{course.title}</h3>
                  <p className="instructor">👨‍🏫 {course.instructor}</p>
                  
                  <div className="progress-section">
                    <div className="progress-header">
                      <span>Progress</span>
                      <span className="progress-percentage">{course.progress || 0}%</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${course.progress || 0}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="next-lesson">
                    <span className="next-lesson-label">Next Lesson:</span>
                    <span className="next-lesson-title">{course.nextLesson || 'Introduction'}</span>
                  </div>

                  <button 
                    className="continue-btn"
                    onClick={() => handleContinueLearning(course.id)}
                  >
                    Continue Learning
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'assignments' && (
          <div className="section-content">
            <h2>My Assignments</h2>
            <div className="assignments-list">
              {assignments.map(assignment => (
                <div key={assignment.id} className="assignment-card">
                  <div className="assignment-header">
                    <div>
                      <h3>{assignment.title}</h3>
                      <p className="assignment-course">{assignment.course}</p>
                      <p className="assignment-due">Due: {assignment.dueDate}</p>
                      {assignment.submittedFile && (
                        <p className="assignment-file">📎 {assignment.submittedFile}</p>
                      )}
                      {assignment.submittedDate && (
                        <p className="assignment-submitted-date">Submitted on: {assignment.submittedDate}</p>
                      )}
                    </div>
                    <div className="assignment-status">
                      {assignment.status === 'pending' && (
                        <span className="status-badge pending">Pending</span>
                      )}
                      {assignment.status === 'submitted' && !assignment.grade && (
                        <span className="status-badge submitted">Submitted for Grading</span>
                      )}
                      {assignment.grade && (
                        <div className="grade-display">
                          <span className="status-badge graded">Graded</span>
                          <span className="grade-badge">Grade: {assignment.grade}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {assignment.status === 'pending' && selectedAssignment !== assignment.id && (
                    <button 
                      className="submit-btn"
                      onClick={() => handleOpenSubmissionForm(assignment.id)}
                    >
                      Submit Assignment
                    </button>
                  )}

                  {selectedAssignment === assignment.id && (
                    <div className="submission-form">
                      <div className="file-upload-section">
                        <label htmlFor={`file-${assignment.id}`} className="file-upload-label">
                          <span className="upload-icon">📁</span>
                          <span className="upload-text">
                            {selectedFile ? selectedFile.name : 'Choose file to upload'}
                          </span>
                        </label>
                        <input
                          id={`file-${assignment.id}`}
                          type="file"
                          className="file-input"
                          onChange={handleFileSelect}
                          accept=".pdf,.doc,.docx,.zip,.txt,.jpg,.png"
                        />
                      </div>
                      <div className="submission-actions">
                        <button 
                          className="submit-file-btn"
                          onClick={() => handleSubmitAssignment(assignment.id)}
                          disabled={!selectedFile}
                        >
                          Submit File
                        </button>
                        <button 
                          className="cancel-submission-btn"
                          onClick={handleCancelSubmission}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'progress' && (
          <div className="section-content">
            <h2>Learning Progress</h2>
            <div className="progress-overview">
              <div className="progress-card">
                <h3>Overall Progress</h3>
                <div className="circular-progress">
                  <span className="progress-value">
                    {enrolledCourses.length > 0 
                      ? Math.round(enrolledCourses.reduce((sum, c) => sum + (c.progress || 0), 0) / enrolledCourses.length)
                      : 0}%
                  </span>
                </div>
                <p>Average completion across all courses</p>
              </div>

              <div className="courses-progress">
                {enrolledCourses.map(course => (
                  <div key={course.id} className="course-progress-item">
                    <div className="course-progress-header">
                      <span className="course-title">{course.title}</span>
                      <span className="course-percentage">{course.progress || 0}%</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${course.progress || 0}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="achievements">
                <h3>Achievements</h3>
                <div className="achievements-grid">
                  <div className="achievement-badge">
                    <span className="achievement-icon">🏆</span>
                    <span>First Course</span>
                  </div>
                  <div className="achievement-badge">
                    <span className="achievement-icon">⭐</span>
                    <span>Quick Learner</span>
                  </div>
                  <div className="achievement-badge locked">
                    <span className="achievement-icon">🔒</span>
                    <span>Complete 5 Courses</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'browse' && (
          <div className="section-content">
            <h2>Browse Available Courses</h2>
            <div className="browse-grid">
              {availableCourses.length > 0 ? (
                availableCourses.map(course => (
                  <div key={course.id} className="browse-card">
                    <div className="course-thumbnail">📚</div>
                    <h3>{course.title}</h3>
                    <p className="course-instructor">👨‍🏫 {course.instructor}</p>
                    {course.description && (
                      <p className="course-description">{course.description}</p>
                    )}
                    <div className="course-info">
                      <span className="info-item">⏱️ {course.duration || '8 weeks'}</span>
                      <span className="info-item">👥 {course.students || 0} students</span>
                    </div>
                    <button 
                      className="enroll-btn"
                      onClick={() => handleEnroll(course.id)}
                    >
                      Enroll Now
                    </button>
                  </div>
                ))
              ) : (
                <div className="no-courses">
                  <p>🎉 You're enrolled in all available courses!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeSection === 'overview' && (
          <div className="section-content">
            <h2>Welcome Back!</h2>
            <p className="overview-text">
              Continue your learning journey. You have {assignments.filter(a => a.status === 'pending').length} pending 
              assignments and are enrolled in {enrolledCourses.length} courses.
            </p>

            <div className="quick-actions">
              <div className="action-card-large" onClick={() => setActiveSection('courses')}>
                <span className="action-icon">📚</span>
                <h3>Continue Learning</h3>
                <p>Resume your enrolled courses</p>
              </div>
              <div className="action-card-large" onClick={() => setActiveSection('browse')}>
                <span className="action-icon">🔍</span>
                <h3>Explore Courses</h3>
                <p>Discover new learning opportunities</p>
              </div>
            </div>

            <div className="recent-activity">
              <h3>Recent Activity</h3>
              <div className="activity-list">
                <div className="activity-item">
                  <span className="activity-icon">✅</span>
                  <span>Completed "Component Lifecycle" assignment</span>
                  <span className="activity-time">2 days ago</span>
                </div>
                <div className="activity-item">
                  <span className="activity-icon">📖</span>
                  <span>Started "Hooks Deep Dive" lesson</span>
                  <span className="activity-time">3 days ago</span>
                </div>
                <div className="activity-item">
                  <span className="activity-icon">🎯</span>
                  <span>Enrolled in "Advanced JavaScript"</span>
                  <span className="activity-time">1 week ago</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
