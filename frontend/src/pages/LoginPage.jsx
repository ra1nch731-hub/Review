import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import ErrorBanner from '../components/ErrorBanner.jsx';
import { api } from '../services/api.js';
import { setToken } from '../services/auth.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: 'admin@reviewbridge.local',
    password: 'admin12345'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setToken(data.token);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-layout">
      <div className="auth-copy">
        <span className="eyebrow">Admin</span>
        <h1>Панель управления отзывами</h1>
        <p>
          Следите за оценками, разбирайте негативные обращения внутри команды и направляйте
          довольных клиентов на публичные площадки.
        </p>
      </div>

      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="form-title">
          <LockKeyhole size={22} />
          <h2>Вход администратора</h2>
        </div>
        <ErrorBanner message={error} />
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            required
          />
        </label>
        <label>
          Пароль
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
          />
        </label>
        <button className="primary-button" disabled={loading}>
          {loading ? 'Входим...' : 'Войти'}
        </button>
      </form>
    </section>
  );
}
