import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, QrCode, RefreshCw } from 'lucide-react';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import StatCard from '../components/StatCard.jsx';
import { api } from '../services/api.js';
import { clearToken } from '../services/auth.js';

export default function AdminPage() {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [ratingFilter, setRatingFilter] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const maxCount = useMemo(() => {
    return Math.max(1, ...(stats?.distribution || []).map((item) => item.count));
  }, [stats]);

  const loadData = useCallback(async () => {
    setError('');
    setLoading(true);

    try {
      const query = ratingFilter === 'all' ? '' : `?rating=${ratingFilter}`;
      const [reviewsData, statsData] = await Promise.all([
        api(`/reviews${query}`),
        api('/reviews/stats')
      ]);
      setReviews(reviewsData.reviews);
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [ratingFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function logout() {
    clearToken();
    navigate('/login');
  }

  return (
    <section className="dashboard">
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>Отзывы клиентов</h1>
        </div>
        <div className="head-actions">
          <Link className="icon-button with-label" to="/admin/qr" title="QR-код">
            <QrCode size={18} />
            QR
          </Link>
          <button className="icon-button with-label" onClick={loadData} title="Обновить">
            <RefreshCw size={18} />
            Обновить
          </button>
          <button className="icon-button" onClick={logout} title="Выйти">
            <LogOut size={18} />
          </button>
        </div>
      </div>

      <ErrorBanner message={error} />

      <div className="stats-grid">
        <StatCard label="Средняя оценка" value={stats ? stats.average.toFixed(2) : '0.00'} />
        <StatCard label="Всего отзывов" value={stats?.total || 0} tone="soft" />
        <StatCard
          label="Негативных"
          value={stats?.distribution?.filter((item) => item.rating <= 3).reduce((sum, item) => sum + item.count, 0) || 0}
          tone="warning"
        />
      </div>

      <div className="dashboard-grid">
        <div className="analytics-panel">
          <div className="panel-head">
            <h2>Статистика</h2>
            <select value={ratingFilter} onChange={(event) => setRatingFilter(event.target.value)}>
              <option value="all">Все оценки</option>
              <option value="5">5 звезд</option>
              <option value="4">4 звезды</option>
              <option value="3">3 звезды</option>
              <option value="2">2 звезды</option>
              <option value="1">1 звезда</option>
            </select>
          </div>

          <div className="bars">
            {(stats?.distribution || []).map((item) => (
              <div className="bar-row" key={item.rating}>
                <span>{item.rating}★</span>
                <div className="bar-track">
                  <div style={{ width: `${(item.count / maxCount) * 100}%` }} />
                </div>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="reviews-panel">
          <div className="panel-head">
            <h2>Список отзывов</h2>
            <span>{loading ? 'Загрузка...' : `${reviews.length} записей`}</span>
          </div>

          {!loading && reviews.length === 0 ? (
            <EmptyState title="Отзывов нет" text="Попробуйте изменить фильтр или отправить первый отзыв." />
          ) : (
            <div className="review-list">
              {reviews.map((review) => (
                <article className="review-item" key={review.id}>
                  <div className="review-item-head">
                    <strong>{review.customerName || 'Гость'}</strong>
                    <span>{review.rating}★</span>
                  </div>
                  <p>{review.comment || review.privateComment || 'Без комментария'}</p>
                  {review.privateComment && <small>Внутренний комментарий: {review.privateComment}</small>}
                  <time>{new Date(review.createdAt).toLocaleString('ru-RU')}</time>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
