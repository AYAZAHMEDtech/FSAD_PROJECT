import { createContext, useState, useContext, useEffect } from 'react';

const CoursesContext = createContext();

export const useCourses = () => {
  const context = useContext(CoursesContext);
  if (!context) {
    throw new Error('useCourses must be used within CoursesProvider');
  }
  return context;
};

export const CoursesProvider = ({ children }) => {
  const [courses, setCourses] = useState([
    { 
      id: 1, 
      title: 'React Fundamentals', 
      instructor: 'Jane Smith', 
      instructorId: 'instructor@example.com',
      students: 45, 
      assignments: 8, 
      pending: 12,
      status: 'active',
      description: 'Learn the basics of React including components, props, and state management.',
      duration: '8 weeks',
      createdBy: 'instructor'
    },
    { 
      id: 2, 
      title: 'Advanced JavaScript', 
      instructor: 'Jane Smith', 
      instructorId: 'instructor@example.com',
      students: 32, 
      assignments: 6, 
      pending: 5,
      status: 'active',
      description: 'Master advanced JavaScript concepts including async programming and ES6+.',
      duration: '6 weeks',
      createdBy: 'instructor'
    },
    { 
      id: 3, 
      title: 'Python Basics', 
      instructor: 'John Instructor', 
      instructorId: 'instructor2@example.com',
      students: 28, 
      assignments: 0, 
      pending: 0,
      status: 'draft',
      description: 'Introduction to Python programming for beginners.',
      duration: '10 weeks',
      createdBy: 'instructor'
    }
  ]);

  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    const savedCourses = localStorage.getItem('lmsCourses');
    const savedEnrollments = localStorage.getItem('lmsEnrollments');
    
    if (savedCourses) {
      setCourses(JSON.parse(savedCourses));
    }
    if (savedEnrollments) {
      setEnrollments(JSON.parse(savedEnrollments));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('lmsCourses', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('lmsEnrollments', JSON.stringify(enrollments));
  }, [enrollments]);

  const addCourse = (course) => {
    const newCourse = {
      ...course,
      id: Date.now(),
      students: 0,
      assignments: 0,
      pending: 0,
      status: course.status || 'draft'
    };
    setCourses([...courses, newCourse]);
    return newCourse;
  };

  const updateCourse = (courseId, updates) => {
    setCourses(courses.map(course => 
      course.id === courseId ? { ...course, ...updates } : course
    ));
  };

  const deleteCourse = (courseId) => {
    setCourses(courses.filter(course => course.id !== courseId));
    // Remove enrollments for this course
    setEnrollments(enrollments.filter(e => e.courseId !== courseId));
  };

  const enrollInCourse = (userId, courseId) => {
    // Check if already enrolled
    const alreadyEnrolled = enrollments.some(e => e.userId === userId && e.courseId === courseId);
    if (alreadyEnrolled) {
      return;
    }

    const enrollment = {
      id: Date.now(),
      userId,
      courseId,
      progress: 0,
      enrolledDate: new Date().toISOString()
    };
    setEnrollments([...enrollments, enrollment]);
    
    // Increment student count
    setCourses(courses.map(course =>
      course.id === courseId ? { ...course, students: (course.students || 0) + 1 } : course
    ));
  };

  const getEnrolledCourses = (userId) => {
    const userEnrollments = enrollments.filter(e => e.userId === userId);
    return userEnrollments.map(enrollment => {
      const course = courses.find(c => c.id === enrollment.courseId);
      return course ? { ...course, progress: enrollment.progress, enrollmentId: enrollment.id } : null;
    }).filter(Boolean);
  };

  const getAvailableCourses = (userId) => {
    const enrolledCourseIds = enrollments
      .filter(e => e.userId === userId)
      .map(e => e.courseId);
    
    return courses.filter(course => 
      !enrolledCourseIds.includes(course.id) && course.status === 'active'
    );
  };

  const isEnrolled = (userId, courseId) => {
    return enrollments.some(e => e.userId === userId && e.courseId === courseId);
  };

  const updateProgress = (userId, courseId, progress) => {
    setEnrollments(enrollments.map(e =>
      e.userId === userId && e.courseId === courseId
        ? { ...e, progress }
        : e
    ));
  };

  const value = {
    courses,
    enrollments,
    addCourse,
    updateCourse,
    deleteCourse,
    enrollInCourse,
    getEnrolledCourses,
    getAvailableCourses,
    isEnrolled,
    updateProgress
  };

  return <CoursesContext.Provider value={value}>{children}</CoursesContext.Provider>;
};
