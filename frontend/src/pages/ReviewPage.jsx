import { useMemo, useState } from 'react';
import { ExternalLink, Send, Sparkles } from 'lucide-react';
import ErrorBanner from '../components/ErrorBanner.jsx';
import RatingPicker from '../components/RatingPicker.jsx';
import { api } from '../services/api.js';

export default function ReviewPage() {
  const [rating, setRating] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [comment, setComment] = useState('');
  const [privateComment, setPrivateComment] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const mood = useMemo(() => {
    if (rating >= 4) return 'positive';
    if (rating > 0) return 'negative';
    return 'neutral';
  }, [rating]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api('/reviews', {
        method: 'POST',
        body: JSON.stringify({ customerName, rating, comment, privateComment })
      });
      setResult(data.nextAction);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={`review-screen ${mood}`}>
      <div className="review-kiosk">
        <aside className="review-hero">
          <span className="eyebrow">Review</span>
          <h1>Как прошел ваш визит?</h1>
          <p>
            Оставьте короткую оценку. Если все понравилось, мы просто поблагодарим вас. Если
            что-то пошло не так, комментарий поможет команде быстро разобраться.
          </p>
          <div className="review-note">
            <strong>1 минута</strong>
            <span>Без регистрации и лишних вопросов</span>
          </div>
        </aside>

        <form className="review-panel" onSubmit={handleSubmit}>
          <div className="panel-caption">
            <span>Форма клиента</span>
            <strong>{rating ? `${rating}/5` : 'Оценка не выбрана'}</strong>
          </div>

          <ErrorBanner message={error} />

          <div className="rating-section">
            <span>Выберите оценку</span>
            <RatingPicker value={rating} onChange={setRating} />
          </div>

          {rating >= 4 && (
            <div className="reaction-box good">
              <Sparkles size={22} />
              <div>
                <strong>Спасибо за высокую оценку!</strong>
                <p>После отправки мы покажем короткое сообщение с благодарностью.</p>
              </div>
            </div>
          )}

          {rating > 0 && rating <= 3 && (
            <div className="reaction-box attention">
              <div>
                <strong>Расскажите, что не понравилось</strong>
                <p>Комментарий останется внутри системы, чтобы команда могла решить проблему.</p>
              </div>
            </div>
          )}

          <div className="form-grid">
            <label>
              Имя
              <input
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Можно не указывать"
              />
            </label>

            <label>
              Комментарий
              <textarea
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Что особенно запомнилось?"
                rows={4}
              />
            </label>
          </div>

          {rating > 0 && rating <= 3 && (
            <label>
              Что нужно исправить?
              <textarea
                value={privateComment}
                onChange={(event) => setPrivateComment(event.target.value)}
                placeholder="Опишите ситуацию подробнее"
                rows={4}
              />
            </label>
          )}

          <button className="primary-button" disabled={loading || !rating}>
            <Send size={18} />
            {loading ? 'Отправляем...' : 'Отправить отзыв'}
          </button>

          {result?.type === 'follow_up' && (
            <div className="success-panel">
              <h2>Отзыв сохранен</h2>
              <p>Спасибо, что поделились впечатлением. Это помогает нам становиться лучше.</p>
              <a className="secondary-button" href={result.url} target="_blank" rel="noreferrer">
                <ExternalLink size={18} />
                Продолжить
              </a>
            </div>
          )}

          {result?.type === 'private_follow_up' && (
            <div className="success-panel">
              <h2>Спасибо, мы передали отзыв команде</h2>
              <p>Ваш комментарий поможет быстрее найти и исправить проблему.</p>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
