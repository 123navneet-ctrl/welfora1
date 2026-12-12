// NotificationContext: Demonstrates Context API + custom usePersistentState hook
// Syllabus Topic: Context API, Scoped State Architecture & Custom Hooks
import { createContext, useContext, useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { initialNotifications } from '../data/notifications';
import { usePersistentState } from '../hooks/usePersistentState';

const NotificationContext = createContext(null);

const defaultPreferences = {
  upcomingDeadlines: true,
  inAppTips: true,
  weeklyDigest: false,
};

export function NotificationProvider({ children }) {
  // Toast notification state
  const [toast, setToast] = useState('');
  const [toastType, setToastType] = useState('success'); // 'success' | 'error' | 'info'
  const toastTimerRef = useRef(null);

  // Persisted notifications feed and preferences via custom usePersistentState hook
  const [notifications, setNotifications] = usePersistentState(
    'welfora-notifications',
    initialNotifications
  );
  const [reminderPreferences, setReminderPreferences] = usePersistentState(
    'welfora-reminder-preferences',
    defaultPreferences
  );

  // Cleanup toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Helper to trigger transient toast feedback safely without overlapping timers
  const notify = useCallback((message, type = 'success') => {
    setToast(message);
    setToastType(type);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast('');
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  // Filtered notifications based on user preferences
  const visibleNotifications = useMemo(() => {
    return notifications
      .filter(n => n.kind !== 'deadline' || reminderPreferences.upcomingDeadlines)
      .filter(n => n.kind !== 'general' || reminderPreferences.inAppTips);
  }, [notifications, reminderPreferences]);

  const dismissNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(item => item.id !== id));
  }, [setNotifications]);

  const dismissAllNotifications = useCallback(() => {
    setNotifications([]);
  }, [setNotifications]);

  const restoreNotifications = useCallback(() => {
    setNotifications(initialNotifications);
    notify('Demo notifications restored');
  }, [setNotifications, notify]);

  const updatePreferences = useCallback((newPrefs) => {
    setReminderPreferences(prev =>
      typeof newPrefs === 'function' ? newPrefs(prev) : { ...prev, ...newPrefs }
    );
  }, [setReminderPreferences]);

  const value = useMemo(() => ({
    toast,
    toastType,
    notify,
    notifications,
    setNotifications,
    visibleNotifications,
    reminderPreferences,
    setReminderPreferences: updatePreferences,
    dismissNotification,
    dismissAllNotifications,
    restoreNotifications,
  }), [
    toast,
    toastType,
    notify,
    notifications,
    setNotifications,
    visibleNotifications,
    reminderPreferences,
    updatePreferences,
    dismissNotification,
    dismissAllNotifications,
    restoreNotifications,
  ]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}
