import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CoursesProvider } from './context/CoursesContext';
import { AssignmentsProvider } from './context/AssignmentsContext';
import Home from './pages/Home';                    // ✅ NEW
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import InstructorDashboard from './pages/InstructorDashboard';
import StudentDashboard from './pages/StudentDashboard';
import ContentCreatorDashboard from './pages/ContentCreatorDashboard';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRole }) => {
  const { isAuthenticated, user } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;       // 🔁 was "/", now go to /login
  }
  
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={`/${user.role}`} replace />;
  }
  
  return children;
};

function App() {
  return (
    <AuthProvider>
      <CoursesProvider>
        <AssignmentsProvider>
          <Router>
            <Routes>
              {/* ✅ Home page with EDULEARN LMS title */}
              <Route path="/" element={<Home />} />

              {/* ✅ Login page moved to /login */}
              <Route path="/login" element={<Login />} />
          
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
          
              <Route
                path="/instructor"
                element={
                  <ProtectedRoute allowedRole="instructor">
                    <InstructorDashboard />
                  </ProtectedRoute>
                }
              />
          
              <Route
                path="/student"
                element={
                  <ProtectedRoute allowedRole="student">
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
          
              <Route
                path="/content-creator"
                element={
                  <ProtectedRoute allowedRole="content-creator">
                    <ContentCreatorDashboard />
                  </ProtectedRoute>
                }
              />
          
              {/* any unknown route goes to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </AssignmentsProvider>
      </CoursesProvider>
    </AuthProvider>
  );
}

export default App;
