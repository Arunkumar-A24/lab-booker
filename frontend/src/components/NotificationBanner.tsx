import { CheckCircle, XCircle, X } from 'lucide-react';

interface NotificationBannerProps {
  type: 'success' | 'error';
  message: string;
  onClose: () => void;
}

export function NotificationBanner({ type, message, onClose }: NotificationBannerProps) {
  return (
    <div className={`notification-banner ${type === 'success' ? 'notification-success' : 'notification-error'}`}>
      {type === 'success' ? (
        <CheckCircle className="w-5 h-5 flex-shrink-0" />
      ) : (
        <XCircle className="w-5 h-5 flex-shrink-0" />
      )}
      <span className="flex-1">{message}</span>
      <button onClick={onClose} className="hover:opacity-70 transition-opacity">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
