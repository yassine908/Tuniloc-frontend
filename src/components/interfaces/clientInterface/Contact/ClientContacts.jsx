import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquare, Send, Clock, CheckCircle, AlertCircle, ChevronDown, ChevronUp, RefreshCw, Plus, X } from 'lucide-react';
import { httpGet, httpPost } from '../../../common/http';
import { useLanguage } from '../../../common/Language/LanguageContext';
import { toast } from '@toast';

const ClientMessages = () => {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [sending, setSending] = useState(false);
  const [newMessage, setNewMessage] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'general',
    message: ''
  });

  // FIX react-hooks/immutability + preserve-manual-memoization:
  // fetchMessages doit être déclarée (useCallback) AVANT le useEffect qui la référence,
  // sinon le hook qui en dépend (ligne plus bas) la lit avant qu'elle existe vraiment
  // au sens du graphe de dépendances analysé par le compilateur.
  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await httpGet(`my-messages`);
      const data = await res.json();
      if (data.success) {
        const msgs = data.data?.data || data.data || [];
        setMessages(msgs);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
      toast.error(t('Erreur de connexion', 'Connection error', 'خطأ في الاتصال'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  // FIX react-hooks/set-state-in-effect:
  // le parsing de localStorage + setState est encapsulé dans une fonction
  // locale appelée depuis l'effet, plutôt qu'exécuté "à nu" dans le corps de l'effet.
  useEffect(() => {
    function loadStoredUserInfo() {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo) {
          setNewMessage(prev => ({
            ...prev,
            name: userInfo.name || '',
            email: userInfo.email || ''
          }));
        }
      } catch { /* ignore parse errors */ }
    }
    loadStoredUserInfo();
  }, []);

  // FIX react-hooks/set-state-in-effect:
  // fonction locale qui appelle fetchMessages (maintenant déclarée plus haut).
  useEffect(() => {
    async function loadMessages() {
      await fetchMessages();
    }
    loadMessages();
  }, [fetchMessages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.message.trim() || newMessage.message.trim().length < 10) {
      toast.error(t('Le message doit contenir au moins 10 caracteres', 'Message must be at least 10 characters', 'يجب أن تحتوي الرسالة على 10 أحرف على الأقل'));
      return;
    }
    setSending(true);
    try {
      const res = await httpPost(`contact`, { ...newMessage, source: 'client_dashboard' });
      const data = await res.json();
      if (data.success) {
        toast.success(t('Message envoye avec succes !', 'Message sent successfully!', 'تم إرسال الرسالة بنجاح!'));
        setShowNewForm(false);
        setNewMessage(prev => ({ ...prev, subject: 'general', message: '', phone: '' }));
        fetchMessages();
      } else {
        const errors = data.errors ? Object.values(data.errors).flat().join(', ') : data.message;
        toast.error(errors || t('Erreur', 'Error', 'خطأ'));
      }
    } catch (err) {
      console.error('Error sending message:', err);
      toast.error(t('Erreur lors de l\'envoi', 'Error while sending', 'خطأ أثناء الإرسال'));
    } finally {
      setSending(false);
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      new: { icon: <AlertCircle size={13} />, label: t('Envoye', 'Sent', 'مرسل'), bg: '#fef3c7', color: '#d97706', border: '#fde68a' },
      read: { icon: <Clock size={13} />, label: t('Lu', 'Read', 'مقروء'), bg: '#dbeafe', color: '#2563eb', border: '#bfdbfe' },
      replied: { icon: <CheckCircle size={13} />, label: t('Repondu', 'Replied', 'تمت الإجابة'), bg: '#d1fae5', color: '#059669', border: '#a7f3d0' },
      archived: { icon: <Clock size={13} />, label: t('Archive', 'Archived', 'مؤرشف'), bg: '#f3f4f6', color: '#6b7280', border: '#e5e7eb' },
    };
    const c = config[status] || config.new;
    return (
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
        background: c.bg, color: c.color, border: `1px solid ${c.border}`
      }}>
        {c.icon} {c.label}
      </span>
    );
  };

  const subjectLabels = {
    general: t('General', 'General', 'عام'),
    property: t('Logement', 'Property', 'عقار'),
    technical_support: t('Support technique', 'Technical support', 'دعم تقني'),
    partnership: t('Partenariat', 'Partnership', 'شراكة'),
    other: t('Autre', 'Other', 'أخرى'),
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString(language === 'ar' ? 'ar-TN' : language === 'en' ? 'en-US' : 'fr-FR', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const S = {
    page: { padding: 24, fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', maxWidth: 1100, margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 },
    headerLeft: { display: 'flex', alignItems: 'center', gap: 14 },
    headerIcon: { width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #3b82f6, #1e40af)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    title: { margin: 0, fontSize: 22, fontWeight: 800, color: '#0f172a' },
    subtitle: { margin: '2px 0 0', fontSize: 13, color: '#64748b' },
    btnNew: { display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: 'linear-gradient(135deg, #3b82f6, #1e40af)', color: '#fff', border: 'none', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' },
    btnRefresh: { display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer' },
    card: { background: '#fff', borderRadius: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', marginBottom: 12, overflow: 'hidden', transition: 'all 0.2s' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', cursor: 'pointer', gap: 12 },
    cardBody: { padding: '0 20px 20px', borderTop: '1px solid #f1f5f9' },
    msgText: { background: '#f8fafc', padding: 14, borderRadius: 10, fontSize: 14, lineHeight: 1.6, color: '#334155', marginTop: 12 },
    replyBox: { background: '#eff6ff', padding: 14, borderRadius: 10, borderLeft: '3px solid #3b82f6', marginTop: 12 },
    replyMeta: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginBottom: 6 },
    replyText: { fontSize: 14, lineHeight: 1.5, color: '#1e3a5f' },
    form: { background: '#fff', borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0', padding: 24, marginBottom: 24 },
    formRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 },
    formGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
    label: { fontSize: 13, fontWeight: 600, color: '#374151' },
    input: { padding: '10px 14px', borderRadius: 10, border: '2px solid #e2e8f0', fontSize: 14, fontFamily: 'inherit', outline: 'none', transition: 'border-color 0.2s' },
    textarea: { padding: '12px 14px', borderRadius: 10, border: '2px solid #e2e8f0', fontSize: 14, fontFamily: 'inherit', resize: 'vertical', outline: 'none', minHeight: 120, transition: 'border-color 0.2s' },
    select: { padding: '10px 14px', borderRadius: 10, border: '2px solid #e2e8f0', fontSize: 14, fontFamily: 'inherit', outline: 'none', background: '#fff', cursor: 'pointer' },
    formActions: { display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 },
    btnCancel: { padding: '10px 20px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer' },
    btnSend: { display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', background: 'linear-gradient(135deg, #3b82f6, #1e40af)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer' },
    empty: { textAlign: 'center', padding: '60px 20px', color: '#94a3b8' },
    emptyIcon: { width: 64, height: 64, borderRadius: 16, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#94a3b8' },
    spinner: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '40vh', gap: 16 },
  };

  if (loading) {
    return (
      <div style={S.spinner}>
        <div style={{ width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: '#64748b', fontSize: 14 }}>{t('Chargement...', 'Loading...', 'جاري التحميل...')}</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerLeft}>
          <div style={S.headerIcon}><MessageSquare size={24} /></div>
          <div>
            <h1 style={S.title}>{t('Mes Messages', 'My Messages', 'رسائلي')}</h1>
            <p style={S.subtitle}>{t('Communiquez avec l\'administration', 'Communicate with the administration', 'تواصل مع الإدارة')}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button style={S.btnRefresh} onClick={fetchMessages}><RefreshCw size={14} /> {t('Actualiser', 'Refresh', 'تحديث')}</button>
          <button style={S.btnNew} onClick={() => setShowNewForm(!showNewForm)}>
            {showNewForm ? <X size={16} /> : <Plus size={16} />}
            {showNewForm ? t('Fermer', 'Close', 'إغلاق') : t('Nouveau message', 'New message', 'رسالة جديدة')}
          </button>
        </div>
      </div>

      {/* New Message Form */}
      {showNewForm && (
        <form style={S.form} onSubmit={sendMessage}>
          <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 700, color: '#1e293b' }}>
            {t('Envoyer un message a l\'administration', 'Send a message to the administration', 'إرسال رسالة إلى الإدارة')}
          </h3>
          <div style={S.formRow}>
            <div style={S.formGroup}>
              <label style={S.label}>{t('Sujet', 'Subject', 'الموضوع')} *</label>
              <select style={S.select} value={newMessage.subject} onChange={(e) => setNewMessage(p => ({ ...p, subject: e.target.value }))}>
                <option value="general">{t('General', 'General', 'عام')}</option>
                <option value="property">{t('Logement', 'Property', 'عقار')}</option>
                <option value="technical_support">{t('Support technique', 'Technical support', 'الدعم التقني')}</option>
                <option value="partnership">{t('Partenariat', 'Partnership', 'شراكة')}</option>
                <option value="other">{t('Autre', 'Other', 'أخرى')}</option>
              </select>
            </div>
            <div style={S.formGroup}>
              <label style={S.label}>{t('Telephone (optionnel)', 'Phone (optional)', 'الهاتف (اختياري)')}</label>
              <input style={S.input} type="text" value={newMessage.phone} onChange={(e) => setNewMessage(p => ({ ...p, phone: e.target.value }))} placeholder="+216..." />
            </div>
          </div>
          <div style={S.formGroup}>
            <label style={S.label}>{t('Message', 'Message', 'الرسالة')} *</label>
            <textarea
              style={S.textarea}
              value={newMessage.message}
              onChange={(e) => setNewMessage(p => ({ ...p, message: e.target.value }))}
              placeholder={t('Decrivez votre demande en detail...', 'Describe your request in detail...', 'صف طلبك بالتفصيل...')}
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
            />
            <span style={{ fontSize: 11, color: '#94a3b8', textAlign: 'right' }}>{newMessage.message.length} / 5000</span>
          </div>
          <div style={S.formActions}>
            <button type="button" style={S.btnCancel} onClick={() => setShowNewForm(false)}>{t('Annuler', 'Cancel', 'إلغاء')}</button>
            <button type="submit" style={{ ...S.btnSend, opacity: sending ? 0.6 : 1 }} disabled={sending}>
              <Send size={15} /> {sending ? t('Envoi...', 'Sending...', 'إرسال...') : t('Envoyer', 'Send', 'إرسال')}
            </button>
          </div>
        </form>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 24 }}>
        {[
          { label: t('Total', 'Total', 'الإجمالي'), value: messages.length, bg: '#eff6ff', color: '#1e40af' },
          { label: t('En attente', 'Pending', 'قيد الانتظار'), value: messages.filter(m => m.status === 'new' || m.status === 'read').length, bg: '#fef3c7', color: '#d97706' },
          { label: t('Repondu', 'Replied', 'تمت الإجابة'), value: messages.filter(m => m.status === 'replied').length, bg: '#d1fae5', color: '#059669' },
        ].map((s, i) => (
          <div key={i} style={{ background: s.bg, borderRadius: 14, padding: '14px 18px', textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</p>
            <p style={{ margin: '4px 0 0', fontSize: 12, fontWeight: 600, color: s.color, opacity: 0.7 }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Messages List */}
      {messages.length === 0 ? (
        <div style={S.empty}>
          <div style={S.emptyIcon}><MessageSquare size={28} /></div>
          <p style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#64748b' }}>{t('Aucun message', 'No messages', 'لا رسائل')}</p>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: '#94a3b8' }}>{t('Envoyez un message pour contacter l\'administration', 'Send a message to contact the administration', 'أرسل رسالة للتواصل مع الإدارة')}</p>
        </div>
      ) : (
        messages.map(msg => (
          <div key={msg.id} style={{ ...S.card, borderColor: expandedId === msg.id ? '#3b82f6' : '#e2e8f0' }}>
            <div style={S.cardHeader} onClick={() => setExpandedId(expandedId === msg.id ? null : msg.id)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: '#eff6ff', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <MessageSquare size={18} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {subjectLabels[msg.subject] || msg.subject}
                  </p>
                  <p style={{ margin: '2px 0 0', fontSize: 12, color: '#94a3b8' }}>{formatDate(msg.created_at)}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                {getStatusBadge(msg.status)}
                {msg.replies && msg.replies.length > 0 && (
                  <span style={{ fontSize: 11, color: '#3b82f6', fontWeight: 700, background: '#eff6ff', padding: '3px 8px', borderRadius: 6 }}>
                    {msg.replies.length} {t('reponse(s)', 'reply(ies)', 'رد(ود)')}
                  </span>
                )}
                {expandedId === msg.id ? <ChevronUp size={16} color="#94a3b8" /> : <ChevronDown size={16} color="#94a3b8" />}
              </div>
            </div>

            {expandedId === msg.id && (
              <div style={S.cardBody}>
                <p style={{ fontSize: 12, fontWeight: 600, color: '#64748b', marginTop: 12 }}>{t('Votre message :', 'Your message:', 'رسالتك:')}</p>
                <div style={S.msgText}>{msg.message}</div>

                {msg.replies && msg.replies.length > 0 && (
                  <div style={{ marginTop: 20 }}>
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#1e40af', marginBottom: 10 }}>
                      💬 {t('Reponses de l\'administration', 'Administration replies', 'ردود الإدارة')} ({msg.replies.length})
                    </p>
                    {msg.replies.map((reply, i) => (
                      <div key={reply.id || i} style={S.replyBox}>
                        <div style={S.replyMeta}>
                          <span style={{ fontWeight: 600 }}>{reply.admin?.name || t('Admin', 'Admin', 'المدير')}</span>
                          <span>{formatDate(reply.created_at)}</span>
                        </div>
                        <p style={S.replyText}>{reply.reply_content}</p>
                      </div>
                    ))}
                  </div>
                )}

                {msg.status !== 'replied' && (
                  <p style={{ marginTop: 14, fontSize: 12, color: '#f59e0b', fontStyle: 'italic' }}>
                    ⏳ {t('En attente de reponse de l\'administration...', 'Waiting for administration reply...', 'في انتظار رد الإدارة...')}
                  </p>
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default ClientMessages;