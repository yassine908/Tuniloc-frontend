import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bell, BellDot, X, Check, Trash2, CheckCheck } from 'lucide-react';
import axios from 'axios';
import { apiUrl, token } from '../http';
import { useLanguage } from '../Language/LanguageContext';
import NotificationItem from './NotificationItem';
import './NotificationBell.css';

const NotificationBell = () => {
  const { t } = useLanguage();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const dropdownRef = useRef(null);

  // fetchUnreadCount en useCallback : référence stable, réutilisable
  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await axios.get(apiUrl + 'notifications/unread-count', {
        headers: { Authorization: `Bearer ${token()}` },
      });
      if (response.data.success) {
        setUnreadCount(response.data.count);
      }
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  }, []);

  // fetchNotifications en useCallback
  const fetchNotifications = useCallback(async (pageNum = 1) => {
    setLoading(true);
    try {
      const response = await axios.get(apiUrl + `notifications?per_page=15&page=${pageNum}`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      if (response.data.success) {
        const newNotifications = response.data.data;
        if (pageNum === 1) {
          setNotifications(newNotifications);
        } else {
          setNotifications(prev => [...prev, ...newNotifications]);
        }
        setHasMore(response.data.meta.current_page < response.data.meta.last_page);
        setUnreadCount(response.data.meta.unread_count);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // FIX react-hooks/set-state-in-effect:
    // fonction locale qui encapsule l'appel + le polling.
    async function pollUnreadCount() {
      await fetchUnreadCount();
    }
    pollUnreadCount();
    const interval = setInterval(() => { fetchUnreadCount(); }, 60000); // Poll every minute
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  useEffect(() => {
    if (showDropdown && notifications.length === 0) {
      // FIX react-hooks/set-state-in-effect: fonction locale dans l'effet
      async function loadFirstPage() {
        await fetchNotifications();
      }
      loadFirstPage();
    }
  }, [showDropdown, notifications.length, fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (notificationId) => {
    try {
      const response = await axios.post(
        apiUrl + `notifications/${notificationId}/read`,
        {},
        { headers: { Authorization: `Bearer ${token()}` } }
      );
      if (response.data.success) {
        setNotifications(prev =>
          prev.map(n => (n.id === notificationId ? { ...n, read_at: new Date().toISOString() } : n))
        );
        setUnreadCount(response.data.unread_count);
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await axios.post(
        apiUrl + 'notifications/mark-all-read',
        {},
        { headers: { Authorization: `Bearer ${token()}` } }
      );
      if (response.data.success) {
        setNotifications(prev =>
          prev.map(n => ({ ...n, read_at: new Date().toISOString() }))
        );
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleDelete = async (notificationId) => {
    try {
      const response = await axios.delete(apiUrl + `notifications/${notificationId}`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      if (response.data.success) {
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        setUnreadCount(response.data.unread_count);
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchNotifications(nextPage);
    }
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  return (
    <div className="notification-bell-container" ref={dropdownRef}>
      <button className="notification-bell-button" onClick={toggleDropdown} aria-label="Notifications">
        {unreadCount > 0 ? (
          <>
            <BellDot size={22} />
            <span className="notification-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
          </>
        ) : (
          <Bell size={22} />
        )}
      </button>

      {showDropdown && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>
              {t('Notifications', 'Notifications', 'الإشعارات')}
            </h3>
            {unreadCount > 0 && (
              <button
                className="mark-all-read-btn"
                onClick={handleMarkAllAsRead}
                title={t('Tout marquer comme lu', 'Mark all as read', 'وضع علامة مقروء على الكل')}
              >
                <CheckCheck size={18} />
              </button>
            )}
          </div>

          <div className="notification-list">
            {loading && page === 1 ? (
              <div className="notification-loading">
                <div className="tl-spinner"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="notification-empty">
                <Bell size={48} />
                <p>{t('Aucune notification', 'No notifications', 'لا توجد إشعارات')}</p>
              </div>
            ) : (
              <>
                {notifications.map(notification => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onMarkAsRead={handleMarkAsRead}
                    onDelete={handleDelete}
                  />
                ))}
                {hasMore && (
                  <button className="load-more-btn" onClick={loadMore} disabled={loading}>
                    {loading ? (
                      <div className="tl-spinner tl-spinner-sm"></div>
                    ) : (
                      t('Charger plus', 'Load more', 'تحميل المزيد')
                    )}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;