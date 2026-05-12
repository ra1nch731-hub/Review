import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MessageSquareText, QrCode, ShieldCheck, Star } from 'lucide-react';
import AdminPage from './pages/AdminPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import QrPage from './pages/QrPage.jsx';
import ReviewPage from './pages/ReviewPage.jsx';
import { getToken } from './services/auth.js';

function App() {
  const location = useLocation();
  const isAdminArea = location.pathname.startsWith('/admin');
  const isAuthenticated = Boolean(getToken());

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <MessageSquareText size={20} />
          </span>
          <span>
            <strong>Review</strong>
            <small>Отзывы через QR-код</small>
          </span>
        </Link>
        <nav className="nav-links">
          <Link to="/review">
            <Star size={17} />
            Оценка
          </Link>
          {isAuthenticated && (
            <Link to="/admin/qr">
              <QrCode size={17} />
              QR
            </Link>
          )}
          <Link to="/admin">
            <ShieldCheck size={17} />
            Кабинет
          </Link>
        </nav>
      </header>

      <main className={isAdminArea ? 'main main-admin' : 'main'}>
        <Routes>
          <Route path="/" element={<ReviewPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/qr"
            element={
              <ProtectedRoute>
                <QrPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<ReviewPage />} />
        </Routes>
      </main>
    </div>
  );
}

function ProtectedRoute({ children }) {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default App;
