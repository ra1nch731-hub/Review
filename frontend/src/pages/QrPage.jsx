import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, ExternalLink } from 'lucide-react';
import ErrorBanner from '../components/ErrorBanner.jsx';
import { api } from '../services/api.js';

export default function QrPage() {
  const [links, setLinks] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadLink() {
      try {
        const data = await api('/reviews/collection-link');
        setLinks(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadLink();
  }, []);

  async function copyLink() {
    if (!links?.reviewUrl) return;
    await navigator.clipboard.writeText(links.reviewUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <section className="qr-page">
      <div className="qr-copy">
        <span className="eyebrow">QR Collection</span>
        <h1>Ссылка для сбора отзывов</h1>
        <p>Разместите QR-код на стойке, чеке или столике, чтобы клиент мог быстро оценить сервис.</p>
      </div>

      <ErrorBanner message={error} />

      <div className="qr-layout">
        <div className="qr-card">
          <div className="qr-frame">
            {links?.reviewUrl ? <QRCodeSVG value={links.reviewUrl} size={220} /> : <span>QR</span>}
          </div>
          <strong>Сканируйте QR-код</strong>
          <p>Код ведет на публичную страницу оценки клиента.</p>
        </div>

        <div className="link-panel">
          <label>
            Ссылка
            <input value={links?.reviewUrl || 'Загрузка...'} readOnly />
          </label>
          <div className="button-row">
            <button className="primary-button" onClick={copyLink}>
              <Copy size={18} />
              {copied ? 'Скопировано' : 'Скопировать'}
            </button>
            <a className="secondary-button" href={links?.reviewUrl || '/review'} target="_blank" rel="noreferrer">
              <ExternalLink size={18} />
              Открыть
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
