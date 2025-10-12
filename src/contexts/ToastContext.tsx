import React, { createContext, useContext, useState, ReactNode } from 'react';
import Toast, { ToastType } from '../components/Toast';
import { successFeedback, errorFeedback, warningFeedback } from '../utils/haptics';

interface ToastConfig {
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextValue {
  showToast: (config: ToastConfig) => void;
  showSuccess: (message: string, duration?: number) => void;
  showError: (message: string, duration?: number) => void;
  showInfo: (message: string, duration?: number) => void;
  showWarning: (message: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toast, setToast] = useState<ToastConfig | null>(null);
  const [visible, setVisible] = useState(false);

  const showToast = (config: ToastConfig) => {
    // Trigger haptic feedback based on toast type
    if (config.type === 'success') {
      successFeedback();
    } else if (config.type === 'error') {
      errorFeedback();
    } else if (config.type === 'warning') {
      warningFeedback();
    }

    setToast(config);
    setVisible(true);
  };

  const showSuccess = (message: string, duration?: number) => {
    showToast({ message, type: 'success', duration });
  };

  const showError = (message: string, duration?: number) => {
    showToast({ message, type: 'error', duration });
  };

  const showInfo = (message: string, duration?: number) => {
    showToast({ message, type: 'info', duration });
  };

  const showWarning = (message: string, duration?: number) => {
    showToast({ message, type: 'warning', duration });
  };

  const handleHide = () => {
    setVisible(false);
    // Clear toast after animation completes
    setTimeout(() => {
      setToast(null);
    }, 300);
  };

  return (
    <ToastContext.Provider
      value={{
        showToast,
        showSuccess,
        showError,
        showInfo,
        showWarning,
      }}
    >
      {children}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          visible={visible}
          onHide={handleHide}
          duration={toast.duration}
        />
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
