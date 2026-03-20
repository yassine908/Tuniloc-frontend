import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { apiUrl, token, fileUrl } from './http';
import {
  Settings, User, Shield, Camera, Mail, Lock,
  Eye, EyeOff, X, Check, AlertCircle, RefreshCw, Save, Info,
} from 'lucide-react';
import { useLanguage } from './LanguageContext';
import '../../css/adminInetrface/AdminSettings.css';

const SettingsPage = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    current_password: '',
    password: '',
    password_confirmation: '',
    avatar: null,
  });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('profile');
  const [showPass, setShowPass] = useState({ current: false, new: false, confirm: false });

  useEffect(() => { fetchUserData(); }, []);

  const fetchUserData = async () => {
    try {
      const response = await axios.get(apiUrl + 'user', {
        headers: { Authorization: `Bearer ${token()}`, Accept: 'application/json' },
      });
      const userData = response.data.data || response.data;
      setFormData(prev => ({ ...prev, name: userData.name || '', email: userData.email || '' }));
      if (userData.avatar) {
        setAvatarPreview(`${fileUrl}storage/${userData.avatar}`);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        setMessage({ type: 'danger', text: t('Session expiree. Veuillez vous reconnecter.', 'Session expired. Please sign in again.', 'انتهت الجلسة. يرجى تسجيل الدخول مجددا.') });
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFormData(prev => ({ ...prev, avatar: file }));
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password && formData.password !== formData.password_confirmation) {
      setMessage({ type: 'danger', text: t('Les mots de passe ne correspondent pas.', 'Passwords do not match.', 'كلمتا المرور غير متطابقتين.') });
      return;
    }
    if (formData.password && formData.password.length < 6) {
      setMessage({ type: 'danger', text: t('Le mot de passe doit contenir au moins 6 caracteres.', 'Password must contain at least 6 characters.', 'يجب ان تحتوي كلمة المرور على 6 احرف على الاقل.') });
      return;
    }
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const fd = new FormData();
      fd.append('name', formData.name);
      fd.append('email', formData.email);
      if (formData.current_password) fd.append('current_password', formData.current_password);
      if (formData.password) {
        fd.append('password', formData.password);
        fd.append('password_confirmation', formData.password_confirmation);
      }
      if (formData.avatar) fd.append('avatar', formData.avatar);

      const response = await axios.post(apiUrl + 'admin/update-profile', fd, {
        headers: {
          Authorization: `Bearer ${token()}`,
          Accept: 'application/json',
          'Content-Type': 'multipart/form-data',
        },
      });
      setMessage({ type: 'success', text: response.data.message });
      setFormData(prev => ({ ...prev, current_password: '', password: '', password_confirmation: '' }));
      fetchUserData();
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        error.response?.data?.errors?.email?.[0] ||
        t('Erreur lors de la mise a jour.', 'Error while updating.', 'حدث خطا اثناء التحديث.');
      setMessage({ type: 'danger', text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  const PasswordInput = ({ id, name, value, placeholder, show, onToggle }) => (
    <div className="st-pass-wrap">
      <input
        type={show ? 'text' : 'password'}
        className="st-input"
        id={id}
        name={name}
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
      />
      <button type="button" className="st-pass-toggle" onClick={onToggle}>
        {show ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </div>
  );

  return (
    <div className="st-page">

      {/* â”€â”€ Header â”€â”€ */}
      <div className="st-header">
        <div className="st-header-left">
          <div className="st-icon-box"><Settings size={22} /></div>
          <div>
            <h2 className="st-title">{t('Parametres du compte', 'Account settings', 'اعدادات الحساب')}</h2>
            <p className="st-sub">{t('Gerez vos informations personnelles et votre securite', 'Manage your personal information and security', 'ادِر معلوماتك الشخصية وامان حسابك')}</p>
          </div>
        </div>
        <button className="st-btn st-btn-ghost" type="button" onClick={fetchUserData}>
          <RefreshCw size={14} /> {t('Actualiser', 'Refresh', 'تحديث')}
        </button>
      </div>

      {/* â”€â”€ Alert â”€â”€ */}
      {message.text && (
        <div className={`st-alert st-alert-${message.type}`}>
          {message.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          <span>{message.text}</span>
          <button className="st-alert-close" type="button" onClick={() => setMessage({ type: '', text: '' })}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* â”€â”€ Tabs â”€â”€ */}
      <div className="st-tabs">
        <button
          className={`st-tab ${activeTab === 'profile' ? 'active' : ''}`}
          type="button"
          onClick={() => setActiveTab('profile')}
        >
          <User size={15} /> {t('Profil', 'Profile', 'الملف الشخصي')}
        </button>
        <button
          className={`st-tab ${activeTab === 'security' ? 'active' : ''}`}
          type="button"
          onClick={() => setActiveTab('security')}
        >
          <Shield size={15} /> {t('Securite', 'Security', 'الامان')}
        </button>
      </div>

      {/* â”€â”€ Form â”€â”€ */}
      <form onSubmit={handleSubmit}>
        <div className="st-grid">

          {/* Avatar column */}
          <div className="st-avatar-card">
            <label htmlFor="avatar-upload" className="st-avatar-ring">
              {avatarPreview
                ? <img src={avatarPreview} alt="Avatar" />
                : <div className="st-avatar-placeholder"><User size={46} /></div>
              }
              <div className="st-avatar-overlay">
                <Camera size={20} />
                  <span>{t('Modifier', 'Edit', 'تعديل')}</span>
              </div>
            </label>
            <input
              type="file"
              id="avatar-upload"
              accept="image/*"
              onChange={handleAvatarChange}
              style={{ display: 'none' }}
            />
            <p className="st-avatar-name">{formData.name || t('Votre nom', 'Your name', 'اسمك')}</p>
            <p className="st-avatar-email">{formData.email || 'email@example.com'}</p>
            <p className="st-avatar-hint">{t('JPG, PNG ou GIF - Max 2 Mo', 'JPG, PNG or GIF - Max 2 MB', 'JPG او PNG او GIF - الحد الاقصى 2MB')}</p>
          </div>

          {/* Form column */}
          <div className="st-form-card">

            {activeTab === 'profile' && (
              <>
                <div className="st-form-card-header">
                  <div className="st-icon-box" style={{ width: 36, height: 36, borderRadius: 9, flexShrink: 0 }}>
                    <User size={16} />
                  </div>
                  <h3>{t('Informations personnelles', 'Personal information', 'المعلومات الشخصية')}</h3>
                </div>
                <div className="st-form-card-body">
                  <div className="st-field">
                    <label htmlFor="name"><User size={13} /> {t('Nom complet', 'Full name', 'الاسم الكامل')}</label>
                    <input
                      type="text"
                      className="st-input"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder={t('Entrez votre nom', 'Enter your name', 'ادخل اسمك')}
                    />
                  </div>
                  <div className="st-field">
                    <label htmlFor="email"><Mail size={13} /> {t('Adresse e-mail', 'Email address', 'البريد الالكتروني')}</label>
                    <input
                      type="email"
                      className="st-input"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      placeholder="email@example.com"
                    />
                  </div>
                </div>
              </>
            )}

            {activeTab === 'security' && (
              <>
                <div className="st-form-card-header">
                  <div className="st-icon-box" style={{ width: 36, height: 36, borderRadius: 9, flexShrink: 0 }}>
                    <Shield size={16} />
                  </div>
                  <h3>{t('Modifier le mot de passe', 'Change password', 'تغيير كلمة المرور')}</h3>
                </div>
                <div className="st-form-card-body">
                  <div className="st-info-box">
                    <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                    {t('Laissez ces champs vides si vous ne souhaitez pas modifier votre mot de passe.', 'Leave these fields empty if you do not want to change your password.', 'اترك هذه الحقول فارغة اذا كنت لا تريد تغيير كلمة المرور.')}
                  </div>
                  <div className="st-field">
                    <label htmlFor="current_password"><Lock size={13} /> {t('Mot de passe actuel', 'Current password', 'كلمة المرور الحالية')}</label>
                    <PasswordInput
                      id="current_password"
                      name="current_password"
                      value={formData.current_password}
                      placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                      show={showPass.current}
                      onToggle={() => setShowPass(p => ({ ...p, current: !p.current }))}
                    />
                  </div>
                  <div className="st-row-2">
                    <div className="st-field">
                      <label htmlFor="password"><Lock size={13} /> {t('Nouveau mot de passe', 'New password', 'كلمة المرور الجديدة')}</label>
                      <PasswordInput
                        id="password"
                        name="password"
                        value={formData.password}
                        placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                        show={showPass.new}
                        onToggle={() => setShowPass(p => ({ ...p, new: !p.new }))}
                      />
                      <p className="st-input-hint">{t('Minimum 6 caracteres', 'Minimum 6 characters', '6 احرف على الاقل')}</p>
                    </div>
                    <div className="st-field">
                      <label htmlFor="password_confirmation"><Check size={13} /> {t('Confirmer le mot de passe', 'Confirm password', 'تاكيد كلمة المرور')}</label>
                      <PasswordInput
                        id="password_confirmation"
                        name="password_confirmation"
                        value={formData.password_confirmation}
                        placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                        show={showPass.confirm}
                        onToggle={() => setShowPass(p => ({ ...p, confirm: !p.confirm }))}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="st-form-footer">
              <button
                type="button"
                className="st-btn st-btn-ghost"
                onClick={fetchUserData}
                disabled={loading}
              >
                <X size={14} /> {t('Annuler', 'Cancel', 'الغاء')}
              </button>
              <button type="submit" className="st-btn st-btn-primary" disabled={loading}>
                {loading
                  ? <><div className="st-spinner" /> {t('Enregistrement...', 'Saving...', 'جار الحفظ...')}</>
                  : <><Save size={14} /> {t('Enregistrer', 'Save', 'حفظ')}</>
                }
              </button>
            </div>
          </div>

        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
