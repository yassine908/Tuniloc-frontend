import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Phone, 
  User, 
  Calendar, 
  MessageSquare, 
  Send, 
  X, 
  Eye,
  CheckCircle,
  Clock,
  Archive,
  AlertCircle,
  Loader2
} from 'lucide-react';

// Configuration API
const apiUrl = "http://127.0.0.1:8000/api";

const token = () => {
  try {
    const userinfo = localStorage.getItem("userInfo");
    if (!userinfo) return null;
    const data = JSON.parse(userinfo);
    return data?.token || null;
  } catch (error) {
    console.error("Erreur token:", error);
    return null;
  }
};

// Toast Component
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const icons = {
    success: <CheckCircle size={20} />,
    error: <AlertCircle size={20} />,
    info: <MessageSquare size={20} />
  };

  return (
    <div className={`toast toast-${type}`}>
      <div className="toast-icon">{icons[type]}</div>
      <div className="toast-message">{message}</div>
      <button className="toast-close" onClick={onClose}>
        <X size={16} />
      </button>
    </div>
  );
};

const AdminContactMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [viewingMessage, setViewingMessage] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    read: 0,
    replied: 0,
    archived: 0
  });

  // Toast helpers
  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Helper pour les requêtes API
  const apiRequest = async (endpoint, method = 'GET', body = null) => {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    const authToken = token();
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const config = {
      method,
      headers,
    };

    if (body && method !== 'GET') {
      config.body = JSON.stringify(body);
    }

    const url = endpoint.startsWith('http') ? endpoint : `${apiUrl}${endpoint}`;
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }
    
    return await response.json();
  };

  // Charger les messages
  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    setLoading(true);
    try {
      const response = await apiRequest('/admin/contact-messages');
      
      if (response.success) {
        const msgs = response.data.data || response.data || [];
        setMessages(msgs);
        
        // Calculer les statistiques
        setStats({
          total: msgs.length,
          new: msgs.filter(m => m.status === 'new').length,
          read: msgs.filter(m => m.status === 'read').length,
          replied: msgs.filter(m => m.status === 'replied').length,
          archived: msgs.filter(m => m.status === 'archived').length
        });
      }
    } catch (error) {
      console.error('❌ Erreur chargement messages:', error);
      showToast('Erreur lors du chargement des messages', 'error');
    }
    setLoading(false);
  };

  // Envoyer une réponse
  const handleSendReply = async () => {
    if (!replyText.trim() || !selectedMessage) {
      showToast('Veuillez saisir une réponse', 'error');
      return;
    }
    
    setSendingReply(true);
    try {
      const response = await apiRequest(
        `/admin/contact-messages/${selectedMessage.id}/replies`,
        'POST',
        { reply_content: replyText }
      );
      
      if (response.success) {
        // Mettre à jour localement
        setMessages(messages.map(msg => 
          msg.id === selectedMessage.id 
            ? { 
                ...msg, 
                status: 'replied',
                replies: [...(msg.replies || []), response.data] 
              }
            : msg
        ));
        
        // Réinitialiser le formulaire
        setReplyText('');
        setSelectedMessage(null);
        
        // Recharger pour avoir les stats à jour
        await loadMessages();
        
        showToast('Réponse envoyée avec succès !', 'success');
      }
    } catch (error) {
      console.error('❌ Erreur envoi réponse:', error);
      showToast('Erreur lors de l\'envoi de la réponse', 'error');
    }
    setSendingReply(false);
  };

  // Marquer comme lu
  const markAsRead = async (messageId) => {
    try {
      const response = await apiRequest(
        `/admin/contact-messages/${messageId}/mark-read`,
        'PATCH'
      );
      
      if (response.success) {
        setMessages(messages.map(msg => 
          msg.id === messageId ? { ...msg, status: 'read' } : msg
        ));
      }
    } catch (error) {
      console.error('❌ Erreur marquage comme lu:', error);
    }
  };

  // Charger les réponses d'un message
  const loadMessageReplies = async (messageId) => {
    try {
      const response = await apiRequest(
        `/admin/contact-messages/${messageId}/replies`
      );
      
      if (response.success) {
        setMessages(messages.map(msg => 
          msg.id === messageId 
            ? { ...msg, replies: response.data }
            : msg
        ));
      }
    } catch (error) {
      console.error('❌ Erreur chargement réponses:', error);
    }
  };

  // Ouvrir le panel de réponse
  const handleOpenReply = async (message) => {
    setSelectedMessage(message);
    
    // Marquer comme lu si nouveau
    if (message.status === 'new') {
      await markAsRead(message.id);
    }
    
    // Charger les réponses si pas déjà chargées
    if (!message.replies || message.replies.length === 0) {
      await loadMessageReplies(message.id);
    }
  };

  // Obtenir l'icône de statut
  const getStatusIcon = (status) => {
    switch(status) {
      case 'new': return <AlertCircle className="status-icon new" />;
      case 'read': return <Clock className="status-icon read" />;
      case 'replied': return <CheckCircle className="status-icon replied" />;
      case 'archived': return <Archive className="status-icon archived" />;
      default: return null;
    }
  };

  // Obtenir le label de statut
  const getStatusLabel = (status) => {
    const labels = {
      new: 'Nouveau',
      read: 'Lu',
      replied: 'Répondu',
      archived: 'Archivé'
    };
    return labels[status] || status;
  };

  // Formater la date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Tronquer le texte
  const truncateText = (text, maxLength = 80) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <div className="admin-container">
        <div className="loading-container">
          <div className="loader">
            <Loader2 className="loader-icon" size={48} />
          </div>
          <p className="loading-text">Chargement des messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .admin-container {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: #f5f7fa;
          min-height: 100vh;
          padding: 2rem;
          position: relative;
        }

        /* Toast Notifications */
        .toast-container {
          position: fixed;
          top: 2rem;
          right: 2rem;
          z-index: 9999;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .toast {
          background: white;
          padding: 1rem 1.25rem;
          border-radius: 10px;
          box-shadow: 0 4px 16px rgba(0,0,0,0.15);
          display: flex;
          align-items: center;
          gap: 0.75rem;
          min-width: 320px;
          animation: slideInRight 0.3s ease;
        }

        @keyframes slideInRight {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .toast-success {
          border-left: 4px solid #059669;
        }

        .toast-error {
          border-left: 4px solid #dc2626;
        }

        .toast-info {
          border-left: 4px solid #1e40af;
        }

        .toast-icon {
          flex-shrink: 0;
        }

        .toast-success .toast-icon {
          color: #059669;
        }

        .toast-error .toast-icon {
          color: #dc2626;
        }

        .toast-info .toast-icon {
          color: #1e40af;
        }

        .toast-message {
          flex: 1;
          color: #1e293b;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .toast-close {
          background: none;
          border: none;
          cursor: pointer;
          color: #64748b;
          padding: 0.25rem;
          border-radius: 4px;
          transition: all 0.2s;
        }

        .toast-close:hover {
          background: #f1f5f9;
          color: #1e293b;
        }

        /* Loading */
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
          gap: 1.5rem;
        }

        .loader {
          position: relative;
          width: 80px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .loader::before {
          content: '';
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          border: 3px solid #e2e8f0;
          border-top-color: #1e40af;
          animation: spin 1s linear infinite;
        }

        .loader-icon {
          color: #1e40af;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .loading-text {
          font-size: 1.125rem;
          color: #64748b;
          font-weight: 500;
        }

        /* Header */
        .admin-header {
          margin-bottom: 2rem;
        }

        .admin-header h1 {
          font-size: 2rem;
          color: #1e3a8a;
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .admin-header p {
          color: #64748b;
        }

        /* Statistics */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.12);
        }

        .stat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .stat-label {
          color: #64748b;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .stat-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-icon.total { background: #dbeafe; color: #1e40af; }
        .stat-icon.new { background: #fef3c7; color: #d97706; }
        .stat-icon.replied { background: #d1fae5; color: #059669; }
        .stat-icon.archived { background: #e5e7eb; color: #6b7280; }

        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          color: #1e293b;
        }

        /* Table Container */
        .table-container {
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
          overflow: hidden;
        }

        .table-header {
          padding: 1.5rem;
          border-bottom: 1px solid #e2e8f0;
        }

        .table-header h2 {
          font-size: 1.25rem;
          color: #1e293b;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        /* Table */
        .messages-table {
          width: 100%;
          border-collapse: collapse;
        }

        .messages-table thead {
          background: #f8fafc;
        }

        .messages-table th {
          padding: 1rem;
          text-align: left;
          font-size: 0.875rem;
          font-weight: 600;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          white-space: nowrap;
        }

        .messages-table td {
          padding: 1rem;
          border-top: 1px solid #e2e8f0;
          vertical-align: middle;
        }

        .messages-table tbody tr {
          transition: background 0.2s;
        }

        .messages-table tbody tr:hover {
          background: #f8fafc;
        }

        /* Status */
        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.375rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.875rem;
          font-weight: 500;
          white-space: nowrap;
        }

        .status-badge.new {
          background: #fef3c7;
          color: #d97706;
        }

        .status-badge.read {
          background: #dbeafe;
          color: #1e40af;
        }

        .status-badge.replied {
          background: #d1fae5;
          color: #059669;
        }

        .status-badge.archived {
          background: #e5e7eb;
          color: #6b7280;
        }

        .status-icon {
          width: 16px;
          height: 16px;
        }

        /* Buttons */
        .btn {
          padding: 0.5rem 1rem;
          border-radius: 8px;
          border: none;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          white-space: nowrap;
        }

        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-primary {
          background: #1e40af;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background: #1e3a8a;
          transform: translateY(-1px);
        }

        .btn-secondary {
          background: #e2e8f0;
          color: #475569;
        }

        .btn-secondary:hover {
          background: #cbd5e1;
        }

        .btn-view {
          background: white;
          color: #1e40af;
          border: 2px solid #1e40af;
          padding: 0.5rem 1rem;
          font-weight: 600;
          
        }

        .btn-view:hover {
          background: #1e40af;
          color: white;
          transform: translateY(-1px);
          box-shadow: 0 4px 8px rgba(30, 64, 175, 0.2);
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        /* Reply Panel */
        .reply-panel {
          position: fixed;
          top: 0;
          right: 0;
          width: 500px;
          height: 100vh;
          background: white;
          box-shadow: -4px 0 20px rgba(0,0,0,0.15);
          transform: translateX(100%);
          transition: transform 0.3s ease;
          z-index: 1000;
          display: flex;
          flex-direction: column;
        }

        .reply-panel.open {
          transform: translateX(0);
        }

        .reply-header {
          padding: 1.5rem;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .reply-header h3 {
          font-size: 1.25rem;
          color: #1e293b;
        }

        .close-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #64748b;
          padding: 0.5rem;
          border-radius: 8px;
          transition: all 0.2s;
        }

        .close-btn:hover {
          background: #f1f5f9;
          color: #1e293b;
        }

        .reply-content {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem;
        }

        .message-detail {
          background: #f8fafc;
          padding: 1.5rem;
          border-radius: 8px;
          margin-bottom: 1.5rem;
        }

        .message-detail h4 {
          color: #1e293b;
          margin-bottom: 1rem;
        }

        .detail-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
          color: #475569;
          font-size: 0.875rem;
        }

        .detail-row svg {
          color: #64748b;
        }

        .message-text {
          margin-top: 1rem;
          padding: 1rem;
          background: white;
          border-radius: 8px;
          color: #334155;
          line-height: 1.6;
        }

        .replies-section {
          margin-top: 1.5rem;
        }

        .replies-section h4 {
          color: #1e293b;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .reply-item {
          background: #f8fafc;
          padding: 1rem;
          border-radius: 8px;
          margin-bottom: 0.75rem;
          border-left: 3px solid #1e40af;
        }

        .reply-meta {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
          font-size: 0.75rem;
          color: #64748b;
        }

        .reply-text {
          color: #334155;
          line-height: 1.5;
        }

        .reply-form {
          padding: 1.5rem;
          border-top: 1px solid #e2e8f0;
        }

        .reply-form textarea {
          width: 100%;
          min-height: 120px;
          padding: 0.75rem;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          font-family: inherit;
          font-size: 0.875rem;
          resize: vertical;
          margin-bottom: 1rem;
          transition: border-color 0.2s;
        }

        .reply-form textarea:focus {
          outline: none;
          border-color: #1e40af;
        }

        .reply-form-actions {
          display: flex;
          gap: 0.75rem;
        }

        /* Modal */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 999;
          animation: fadeIn 0.2s;
        }

        .modal-content {
          background: white;
          padding: 2rem;
          border-radius: 12px;
          max-width: 600px;
          width: 90%;
          max-height: 80vh;
          overflow-y: auto;
          animation: slideUp 0.3s;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .modal-header h3 {
          font-size: 1.5rem;
          color: #1e293b;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        /* Empty state */
        .empty-state {
          text-align: center;
          padding: 3rem;
          color: #64748b;
        }

        .empty-state svg {
          width: 64px;
          height: 64px;
          margin-bottom: 1rem;
          opacity: 0.5;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .admin-container {
            padding: 1rem;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .reply-panel {
            width: 100%;
          }

          .messages-table {
            font-size: 0.875rem;
          }

          .messages-table th,
          .messages-table td {
            padding: 0.75rem 0.5rem;
          }

          .action-buttons {
            flex-direction: column;
          }

          .toast-container {
            top: 1rem;
            right: 1rem;
            left: 1rem;
          }

          .toast {
            min-width: auto;
          }
        }
      `}</style>

      {/* Toast Container */}
      <div className="toast-container">
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>

      {/* Header */}
      <div className="admin-header">
        <h1>
          <Mail size={32} />
          Messages de Contact
        </h1>
        <p>Gérer et répondre aux messages des utilisateurs</p>
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Total Messages</span>
            <div className="stat-icon total">
              <MessageSquare size={20} />
            </div>
          </div>
          <div className="stat-value">{stats.total}</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Nouveaux</span>
            <div className="stat-icon new">
              <AlertCircle size={20} />
            </div>
          </div>
          <div className="stat-value">{stats.new}</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Répondus</span>
            <div className="stat-icon replied">
              <CheckCircle size={20} />
            </div>
          </div>
          <div className="stat-value">{stats.replied}</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Archivés</span>
            <div className="stat-icon archived">
              <Archive size={20} />
            </div>
          </div>
          <div className="stat-value">{stats.archived}</div>
        </div>
      </div>

      {/* Table */}
      <div className="table-container">
        <div className="table-header">
          <h2>Liste des messages</h2>
        </div>

        {messages.length === 0 ? (
          <div className="empty-state">
            <Mail size={64} />
            <h3>Aucun message</h3>
            <p>Les messages de contact apparaîtront ici</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="messages-table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Contact</th>
                  <th>Sujet</th>
                  <th>Message</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
              {messages.map(message => (
                <tr key={message.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <User size={16} color="#64748b" />
                      <strong>{message.name}</strong>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.25rem' }}>
                        <Mail size={14} />
                        {message.email}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Phone size={14} />
                        {message.phone}
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong style={{ fontSize: '0.875rem' }}>{message.subject}</strong>
                  </td>
                  <td>
                    <div style={{ maxWidth: '300px' }}>
                      {truncateText(message.message)}
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${message.status}`}>
                      {getStatusIcon(message.status)}
                      {getStatusLabel(message.status)}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.875rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Calendar size={14} />
                      {formatDate(message.created_at)}
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn-ghost"
                        onClick={() => setViewingMessage(message)}
                      >
                        <Eye size={16} />
                        Voir
                      </button>
                      <button 
                        className="btn-primary"
                        onClick={() => handleOpenReply(message)}
                      >
                        <MessageSquare size={16} />
                        Répondre
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>

      {/* Reply Panel */}
      <div className={`reply-panel ${selectedMessage ? 'open' : ''}`}>
        {selectedMessage && (
          <>
            <div className="reply-header">
              <h3>Répondre au message</h3>
              <button 
                className="close-btn"
                onClick={() => {
                  setSelectedMessage(null);
                  setReplyText('');
                }}
              >
                <X size={24} />
              </button>
            </div>

            <div className="reply-content">
              {/* Message Details */}
              <div className="message-detail">
                <h4>Détails du message</h4>
                <div className="detail-row">
                  <User size={16} />
                  <strong>{selectedMessage.name}</strong>
                </div>
                <div className="detail-row">
                  <Mail size={16} />
                  {selectedMessage.email}
                </div>
                <div className="detail-row">
                  <Phone size={16} />
                  {selectedMessage.phone}
                </div>
                <div className="detail-row">
                  <Calendar size={16} />
                  {formatDate(selectedMessage.created_at)}
                </div>
                <div className="message-text">
                  <strong>Sujet: {selectedMessage.subject}</strong>
                  <p style={{ marginTop: '0.5rem' }}>{selectedMessage.message}</p>
                </div>
              </div>

              {/* Previous Replies */}
              {selectedMessage.replies && selectedMessage.replies.length > 0 && (
                <div className="replies-section">
                  <h4>
                    <MessageSquare size={18} />
                    Historique des réponses ({selectedMessage.replies.length})
                  </h4>
                  {selectedMessage.replies.map(reply => (
                    <div key={reply.id} className="reply-item">
                      <div className="reply-meta">
                        <span><strong>{reply.admin?.name || 'Admin'}</strong></span>
                        <span>{formatDate(reply.created_at)}</span>
                      </div>
                      <div className="reply-text">{reply.reply_content}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reply Form */}
            <div className="reply-form">
              <textarea
                placeholder="Écrivez votre réponse ici..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <div className="reply-form-actions">
                <button 
                  className="btn btn-primary"
                  onClick={handleSendReply}
                  disabled={!replyText.trim() || sendingReply}
                >
                  <Send size={16} />
                  {sendingReply ? 'Envoi...' : 'Envoyer'}
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    setSelectedMessage(null);
                    setReplyText('');
                  }}
                >
                  Annuler
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* View Message Modal */}
      {viewingMessage && (
        <div className="modal-overlay" onClick={() => setViewingMessage(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Message complet</h3>
              <button className="close-btn" onClick={() => setViewingMessage(null)}>
                <X size={24} />
              </button>
            </div>
            <div className="message-detail">
              <div className="detail-row">
                <User size={16} />
                <strong>{viewingMessage.name}</strong>
              </div>
              <div className="detail-row">
                <Mail size={16} />
                {viewingMessage.email}
              </div>
              <div className="detail-row">
                <Phone size={16} />
                {viewingMessage.phone}
              </div>
              <div className="detail-row">
                <Calendar size={16} />
                {formatDate(viewingMessage.created_at)}
              </div>
              <div className="message-text">
                <strong>Sujet: {viewingMessage.subject}</strong>
                <p style={{ marginTop: '0.5rem' }}>{viewingMessage.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContactMessages;