import { createContext, useState, useContext, useEffect } from 'react';

const AssignmentsContext = createContext();

export const useAssignments = () => {
  const context = useContext(AssignmentsContext);
  if (!context) {
    throw new Error('useAssignments must be used within AssignmentsProvider');
  }
  return context;
};

export const AssignmentsProvider = ({ children }) => {
  const [assignments, setAssignments] = useState([]);

  useEffect(() => {
    const savedAssignments = localStorage.getItem('lmsAssignments');
    if (savedAssignments) {
      setAssignments(JSON.parse(savedAssignments));
    } else {
      // Initialize with default assignments
      setAssignments([
        { 
          id: 1, 
          title: 'Build a Todo App', 
          course: 'React Fundamentals', 
          courseId: 1,
          studentId: null,
          studentName: null,
          dueDate: '2025-12-05', 
          status: 'pending',
          submittedFile: null,
          submittedDate: null,
          grade: null
        },
        { 
          id: 2, 
          title: 'Async Programming Exercise', 
          course: 'Advanced JavaScript', 
          courseId: 2,
          studentId: null,
          studentName: null,
          dueDate: '2025-12-08', 
          status: 'pending',
          submittedFile: null,
          submittedDate: null,
          grade: null
        },
        { 
          id: 3, 
          title: 'Component Lifecycle', 
          course: 'React Fundamentals', 
          courseId: 1,
          studentId: 'student@example.com',
          studentName: 'Alice Johnson',
          dueDate: '2025-11-20', 
          status: 'graded', 
          submittedFile: 'component-lifecycle.pdf',
          submittedDate: '2025-11-20',
          grade: 'A'
        }
      ]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('lmsAssignments', JSON.stringify(assignments));
  }, [assignments]);

  const submitAssignment = (assignmentId, studentId, studentName, file) => {
    setAssignments(assignments.map(a =>
      a.id === assignmentId ? {
        ...a,
        status: 'submitted',
        studentId,
        studentName,
        submittedFile: file.name,
        submittedDate: new Date().toLocaleDateString()
      } : a
    ));
  };

  const gradeAssignment = (assignmentId, grade) => {
    setAssignments(assignments.map(a =>
      a.id === assignmentId ? { ...a, grade, status: 'graded' } : a
    ));
  };

  const createAssignment = (assignmentData) => {
    const newAssignment = {
      ...assignmentData,
      id: Date.now(),
      studentId: null,
      studentName: null,
      status: 'pending',
      submittedFile: null,
      submittedDate: null,
      grade: null
    };
    setAssignments([...assignments, newAssignment]);
    return newAssignment;
  };

  const getAssignmentsByCourse = (courseId) => {
    return assignments.filter(a => a.courseId === courseId);
  };

  const getStudentAssignments = (studentId) => {
    return assignments.filter(a => a.studentId === studentId || a.studentId === null);
  };

  const getSubmittedAssignments = (instructorCourses) => {
    const courseIds = instructorCourses.map(c => c.id);
    return assignments.filter(a => 
      (a.status === 'submitted' || a.status === 'graded') && 
      courseIds.includes(a.courseId) && 
      a.studentId !== null
    );
  };

  const value = {
    assignments,
    submitAssignment,
    gradeAssignment,
    createAssignment,
    getStudentAssignments,
    getSubmittedAssignments,
    getAssignmentsByCourse
  };

  return <AssignmentsContext.Provider value={value}>{children}</AssignmentsContext.Provider>;
};
