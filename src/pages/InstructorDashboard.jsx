import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import { useCourses } from '../context/CoursesContext';
import { useAuth } from '../context/AuthContext';
import { useAssignments } from '../context/AssignmentsContext';
import './InstructorDashboard.css';

const InstructorDashboard = () => {
  const { user } = useAuth();
  const { courses: allCourses, addCourse } = useCourses();
  const { getSubmittedAssignments, gradeAssignment, createAssignment, assignments: allAssignments } = useAssignments();
  const [activeSection, setActiveSection] = useState('overview');
  
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);

  // Update courses when context changes
  useEffect(() => {
    const instructorCourses = allCourses.filter(c => 
      c.instructorId === user.id || 
      c.instructorId === user.email ||
      c.instructor === user.name
    );
    setCourses(instructorCourses);
  }, [allCourses, user.id, user.name, user.email]);

  // Update assignments when courses or assignments context changes
  useEffect(() => {
    if (courses.length > 0) {
      setAssignments(getSubmittedAssignments(courses));
    }
  }, [courses, allAssignments]);

  const [newCourse, setNewCourse] = useState({ title: '', description: '', duration: '' });
  const [newAssignment, setNewAssignment] = useState({ 
    title: '', 
    course: '', 
    courseId: '', 
    dueDate: '' 
  });
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [grade, setGrade] = useState('');

  const handleCreateCourse = (e) => {
    e.preventDefault();
    if (newCourse.title) {
      addCourse({
        ...newCourse,
        instructor: user.name,
        instructorId: user.id,
        createdBy: 'instructor',
        status: 'active'
      });
      setNewCourse({ title: '', description: '', duration: '' });
      alert('Course created successfully! Students can now enroll.');
      setActiveSection('courses');
    }
  };

  const handleCreateAssignment = (e) => {
    e.preventDefault();
    if (newAssignment.title && newAssignment.courseId && newAssignment.dueDate) {
      const selectedCourse = courses.find(c => c.id === parseInt(newAssignment.courseId));
      createAssignment({
        title: newAssignment.title,
        course: selectedCourse.title,
        courseId: selectedCourse.id,
        dueDate: newAssignment.dueDate,
        instructorId: user.id
      });
      setNewAssignment({ title: '', course: '', courseId: '', dueDate: '' });
      alert('Assignment created successfully! Students can now see and submit it.');
      setActiveSection('courses');
    }
  };

  const handleGradeAssignment = (assignmentId) => {
    if (grade) {
      gradeAssignment(assignmentId, grade);
      setSelectedAssignment(null);
      setGrade('');
      alert('Grade submitted successfully!');
    }
  };

  const handleEditCourse = (courseId) => {
    alert(`Editing course... This would open a form to edit course details.`);
  };

  const handleViewStudents = (courseId) => {
    alert(`Viewing students for course... This would show enrolled students list.`);
  };

  const handleSendMessage = (studentName) => {
    alert(`Opening message composer for ${studentName}...`);
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Instructor Dashboard</h1>
          <p>Create and manage courses, grade assignments, and interact with students</p>
        </div>

        <div className="dashboard-cards">
          <Card
            icon="📚"
            title="My Courses"
            description={`${courses.length} active courses`}
            className="info-card"
            onClick={() => setActiveSection('courses')}
          />
          <Card
            icon="✏️"
            title="Grade Assignments"
            description={`${assignments.filter(a => !a.grade).length} pending`}
            className="warning-card"
            onClick={() => setActiveSection('grading')}
          />
          <Card
            icon="📝"
            title="Create Assignment"
            description="Add new assignment"
            className="success-card"
            onClick={() => setActiveSection('createAssignment')}
          />
          <Card
            icon="➕"
            title="Create Course"
            description="Start a new course"
            className="action-card"
            onClick={() => setActiveSection('create')}
          />
        </div>

        {activeSection === 'courses' && (
          <div className="section-content">
            <h2>My Courses</h2>
            {courses.length === 0 ? (
              <div className="no-courses-message">
                <p>📚 You haven't created any courses yet. Click "Create Course" above to get started!</p>
              </div>
            ) : (
              <div className="courses-grid">
                {courses.map(course => (
                  <div key={course.id} className="course-card">
                    <h3>{course.title}</h3>
                    <div className="course-stats">
                      <div className="stat">
                        <span className="stat-icon">👥</span>
                        <span>{course.students || 0} Students</span>
                      </div>
                      <div className="stat">
                        <span className="stat-icon">📝</span>
                        <span>{course.assignments || 0} Assignments</span>
                      </div>
                      <div className="stat">
                        <span className="stat-icon">⏳</span>
                        <span>{course.pending || 0} Pending</span>
                      </div>
                    </div>
                    <div className="course-actions">
                      <button 
                        className="btn-primary"
                        onClick={() => handleEditCourse(course.id)}
                      >
                        Edit Course
                      </button>
                      <button 
                        className="btn-secondary"
                        onClick={() => handleViewStudents(course.id)}
                      >
                        View Students
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === 'grading' && (
          <div className="section-content">
            <h2>Grade Assignments</h2>
            {assignments.length === 0 ? (
              <div className="no-assignments-message">
                <p>📝 No assignments submitted yet.</p>
              </div>
            ) : (
              <div className="assignments-list">
                {assignments.map(assignment => (
                  <div key={assignment.id} className="assignment-card">
                    <div className="assignment-header">
                      <div>
                        <h3>{assignment.title}</h3>
                        <p className="assignment-meta">
                          Student: {assignment.studentName} | Course: {assignment.course}
                        </p>
                        <p className="assignment-date">Submitted: {assignment.submittedDate}</p>
                        {assignment.submittedFile && (
                          <p className="assignment-file">📎 File: {assignment.submittedFile}</p>
                        )}
                        {!assignment.grade && (
                          <p className="assignment-status-text">⏳ Awaiting Grade</p>
                        )}
                      </div>
                      <div className="assignment-grade">
                        {assignment.grade ? (
                          <div className="graded-display">
                            <span className="graded-label">Graded</span>
                            <span className="grade-badge">Grade: {assignment.grade}</span>
                          </div>
                        ) : (
                          <button 
                            className="grade-btn"
                            onClick={() => setSelectedAssignment(assignment.id)}
                          >
                            Grade Now
                          </button>
                        )}
                      </div>
                    </div>
                    
                    {selectedAssignment === assignment.id && (
                      <div className="grading-form">
                        <input
                          type="text"
                          placeholder="Enter grade (e.g., A, B+, 85/100)"
                          value={grade}
                          onChange={(e) => setGrade(e.target.value)}
                        />
                        <button 
                          className="submit-grade-btn"
                          onClick={() => handleGradeAssignment(assignment.id)}
                        >
                          Submit Grade
                        </button>
                        <button 
                          className="cancel-btn"
                          onClick={() => {
                            setSelectedAssignment(null);
                            setGrade('');
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === 'students' && (
          <div className="section-content">
            <h2>Student Interactions</h2>
            <div className="students-grid">
              <div className="student-card">
                <div className="student-avatar">👨‍🎓</div>
                <h3>Alice Johnson</h3>
                <p>React Fundamentals</p>
                <p className="student-progress">Progress: 75%</p>
                <button 
                  className="contact-btn"
                  onClick={() => handleSendMessage('Alice Johnson')}
                >
                  Send Message
                </button>
              </div>
              <div className="student-card">
                <div className="student-avatar">👩‍🎓</div>
                <h3>Bob Smith</h3>
                <p>React Fundamentals</p>
                <p className="student-progress">Progress: 60%</p>
                <button 
                  className="contact-btn"
                  onClick={() => handleSendMessage('Bob Smith')}
                >
                  Send Message
                </button>
              </div>
              <div className="student-card">
                <div className="student-avatar">👨‍🎓</div>
                <h3>Carol White</h3>
                <p>Advanced JavaScript</p>
                <p className="student-progress">Progress: 85%</p>
                <button 
                  className="contact-btn"
                  onClick={() => handleSendMessage('Carol White')}
                >
                  Send Message
                </button>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'create' && (
          <div className="section-content">
            <h2>Create New Course</h2>
            <form className="create-course-form" onSubmit={handleCreateCourse}>
              <div className="form-group">
                <label>Course Title</label>
                <input
                  type="text"
                  placeholder="Enter course title"
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({...newCourse, title: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Course Description</label>
                <textarea
                  placeholder="Enter course description"
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({...newCourse, description: e.target.value})}
                  rows="5"
                />
              </div>
              <div className="form-group">
                <label>Duration (in weeks)</label>
                <input
                  type="number"
                  placeholder="Enter course duration"
                  value={newCourse.duration}
                  onChange={(e) => setNewCourse({...newCourse, duration: e.target.value})}
                />
              </div>
              <button type="submit" className="submit-btn">Create Course</button>
            </form>
          </div>
        )}

        {activeSection === 'createAssignment' && (
          <div className="section-content">
            <h2>Create New Assignment</h2>
            {courses.length === 0 ? (
              <div className="no-courses-message">
                <p>📚 Please create a course first before adding assignments!</p>
                <button 
                  className="submit-btn" 
                  onClick={() => setActiveSection('create')}
                  style={{ marginTop: '1rem' }}
                >
                  Create Course
                </button>
              </div>
            ) : (
              <form className="create-course-form" onSubmit={handleCreateAssignment}>
                <div className="form-group">
                  <label>Assignment Title</label>
                  <input
                    type="text"
                    placeholder="Enter assignment title"
                    value={newAssignment.title}
                    onChange={(e) => setNewAssignment({...newAssignment, title: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Select Course</label>
                  <select
                    value={newAssignment.courseId}
                    onChange={(e) => setNewAssignment({...newAssignment, courseId: e.target.value})}
                    required
                  >
                    <option value="">Choose a course</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Due Date</label>
                  <input
                    type="date"
                    value={newAssignment.dueDate}
                    onChange={(e) => setNewAssignment({...newAssignment, dueDate: e.target.value})}
                    required
                  />
                </div>
                <button type="submit" className="submit-btn">Create Assignment</button>
              </form>
            )}
          </div>
        )}

        {activeSection === 'overview' && (
          <div className="section-content">
            <h2>Welcome Back, Instructor!</h2>
            <p className="overview-text">
              Manage your courses, grade student assignments, and engage with your students.
              Click on any card above to get started.
            </p>
            <div className="overview-stats">
              <div className="stat-card">
                <span className="stat-icon">📚</span>
                <div className="stat-info">
                  <span className="stat-number">{courses.length}</span>
                  <span className="stat-label">Active Courses</span>
                </div>
              </div>
              <div className="stat-card">
                <span className="stat-icon">👥</span>
                <div className="stat-info">
                  <span className="stat-number">{courses.reduce((sum, c) => sum + (c.students || 0), 0)}</span>
                  <span className="stat-label">Total Students</span>
                </div>
              </div>
              <div className="stat-card">
                <span className="stat-icon">⏳</span>
                <div className="stat-info">
                  <span className="stat-number">{assignments.filter(a => !a.grade).length}</span>
                  <span className="stat-label">Pending Grades</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InstructorDashboard;
