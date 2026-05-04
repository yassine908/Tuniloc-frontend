import React from 'react';
import { X, CheckCircle, AlertCircle, Bell, MessageCircle, User, Home, Star, XOctagon, UserX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../Language/LanguageContext';
import './NotificationItem.css';

const NotificationItem = ({ notification, onMarkAsRead, onDelete }) => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const data = notification.data || {};
  const isUnread = !notification.read_at;

  const getNotificationIcon = () => {
    const type = data.type;
    switch (type) {
      case 'reservation_created':
      case 'reservation_status_changed':
        return <Bell size={20} />;
      case 'partner_request_status_changed':
        return data.status === 'approved' ? <CheckCircle size={20} /> : <AlertCircle size={20} />;
      case 'new_partner_request':
        return <User size={20} />;
      case 'new_contact_message':
        return <MessageCircle size={20} />;
      case 'new_service_created':
        return <Home size={20} />;
      case 'partnership_revoked':
        return <UserX size={20} />;
      case 'partnership_cancellation_request':
        return <XOctagon size={20} />;
      case 'new_review_posted':
        return <Star size={20} />;
      case 'contact_message_replied':
        return <MessageCircle size={20} />;
      default:
        return <Bell size={20} />;
    }
  };

  const getNotificationColor = () => {
    const type = data.type;
    switch (type) {
      case 'reservation_created':
        return '#3b82f6'; // Blue
      case 'reservation_status_changed':
        if (data.new_status === 'confirmed') return '#10b981'; // Green
        if (data.new_status === 'cancelled' || data.new_status === 'rejected') return '#ef4444'; // Red
        return '#f59e0b'; // Amber
      case 'partner_request_status_changed':
        return data.status === 'approved' ? '#10b981' : '#ef4444';
      case 'new_partner_request':
        return '#8b5cf6'; // Purple
      case 'new_contact_message':
        return '#3b82f6'; // Blue
      case 'new_service_created':
        return '#06b6d4'; // Cyan
      case 'partnership_revoked':
        return '#ef4444'; // Red
      case 'partnership_cancellation_request':
        return '#f97316'; // Orange
      case 'new_review_posted':
        return '#f59e0b'; // Amber
      case 'contact_message_replied':
        return '#10b981'; // Green
      default:
        return '#6b7280'; // Gray
    }
  };

  const getMessage = () => {
    if (!data.message) return '';
    const langMap = { fr: 'fr', en: 'en', ar: 'ar' };
    const currentLang = langMap[language] || 'fr';
    return data.message[currentLang] || data.message.fr || '';
  };

  const getTimeAgo = () => {
    const createdAt = data.created_at || notification.created_at;
    if (!createdAt) return '';

    const now = new Date();
    const notifDate = new Date(createdAt);
    const diffMs = now - notifDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) {
      return language === 'fr' ? 'À l\'instant' : language === 'en' ? 'Just now' : 'الآن';
    } else if (diffMins < 60) {
      return language === 'fr' ? `Il y a ${diffMins} min` : language === 'en' ? `${diffMins} min ago` : `منذ ${diffMins} دقيقة`;
    } else if (diffHours < 24) {
      return language === 'fr' ? `Il y a ${diffHours}h` : language === 'en' ? `${diffHours}h ago` : `منذ ${diffHours} ساعة`;
    } else {
      return language === 'fr' ? `Il y a ${diffDays}j` : language === 'en' ? `${diffDays}d ago` : `منذ ${diffDays} يوم`;
    }
  };

  const handleClick = () => {
    if (isUnread) {
      onMarkAsRead(notification.id);
    }
    if (data.url) {
      navigate(data.url);
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete(notification.id);
  };

  return (
    <div
      className={`notification-item ${isUnread ? 'unread' : ''}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
    >
      <div className="notification-icon" style={{ backgroundColor: getNotificationColor() }}>
        {getNotificationIcon()}
      </div>
      <div className="notification-content">
        <p className="notification-message">{getMessage()}</p>
        <span className="notification-time">{getTimeAgo()}</span>
      </div>
      <button
        className="notification-delete"
        onClick={handleDelete}
        aria-label="Delete notification"
      >
        <X size={16} />
      </button>
    </div>
  );
};

export default NotificationItem;
