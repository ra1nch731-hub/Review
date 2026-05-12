import { AlertCircle } from 'lucide-react';

export default function ErrorBanner({ message }) {
  if (!message) return null;

  return (
    <div className="error-banner" role="alert">
      <AlertCircle size={18} />
      {message}
    </div>
  );
}
