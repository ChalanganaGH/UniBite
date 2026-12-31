import React, { useEffect, useState, useCallback } from 'react';
import { Bell } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import NotificationPanel from '../../components/NotificationPanel';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function NotificationsPage() {
  const { setUnreadNotifications } = useAuth();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/notifications/list.php');
      setNotifications(res.data.data.notifications || []);
      setUnreadNotifications(res.data.data.unread_count || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [setUnreadNotifications]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id) => {
    try {
      const res = await api.post('/notifications/mark-read.php', { id });
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      setUnreadNotifications(res.data.data.unread_count);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/mark-read.php', { mark_all: true });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadNotifications(0);
      showToast('All notifications marked as read.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <DashboardLayout role="student" title="Notifications" subtitle="Stay alerted as your campus orders move through the kitchen">
      <ErrorMessage message={error} onRetry={loadNotifications} />
      {loading ? (
        <LoadingSpinner label="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="Notifications for order confirmations, kitchen preparation, and ready alerts appear here."
        />
      ) : (
        <NotificationPanel
          notifications={notifications}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
        />
      )}
    </DashboardLayout>
  );
}
