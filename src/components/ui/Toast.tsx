import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  isVisible: boolean;
  onClose: () => void;
}

export const Toast = ({ message, type = 'info', isVisible, onClose }: ToastProps) => {
  if (!isVisible) return null;

  const styles = {
    success: 'bg-green-600 text-white',
    error: 'bg-red-600 text-white',
    info: 'bg-primary text-white',
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className={cn('flex min-w-[300px] items-center gap-3 rounded-lg px-4 py-3 shadow-lg', styles[type])} role="status">
        <div className="flex-1 text-sm font-medium">{message}</div>
        <button type="button" onClick={onClose} className="text-white/70 hover:text-white" aria-label="Fermer">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
