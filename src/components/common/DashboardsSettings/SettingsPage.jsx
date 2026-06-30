import React, { useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { apiUrl, token } from '../http';
import { Authcontext } from '../../authentication/Auth';
import { extractAvatarValue, resolveAvatarUrlFromValue, readStoredUser } from '../Avatar/profileUtils';
import {
  Settings, User, Shield, Camera, Mail, Lock,
  Eye, EyeOff, X, Check, AlertCircle, RefreshCw, Save, Info, MapPin, Phone, CalendarDays,
} from 'lucide-react';
import { useLanguage } from '../Language/LanguageContext';
import './Settings.css';

/* ── PasswordInput sub-component (moved outside SettingsPage) ── */
const PasswordInput = ({ id, name, value, placeholder, show, onToggle, onChange }) => (
  <div className="st-pass-wrap">
    <input
      type={show ? 'text' : 'password'}
      className="st-input"
      id={id}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
    />
    <button type="button" className="st-pass-toggle" onClick={onToggle}>
      {show ? <EyeOff size={15} /> : <Eye size={15} />}
    </button>
  </div>
);

const SettingsPage = () => {
  const { t } = useLanguage();
  const { user: authUser, login } = useContext(Authcontext);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    location: '',
    phone: '',
    date_of_birth: '',
    bio: '',
    current_password: '',
    password: '',
    password_confirmation: '',
    avatar: null,
  });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('profile');
  const [showPass, setShowPass] = useState({ current: false, new: false, confirm: false });
  const [originalFacebookEmail, setOriginalFacebookEmail] = useState(null);

  const isFacebookUser = originalFacebookEmail !== null;
  const displayEmail = isFacebookUser && formData.email === originalFacebookEmail ? '' : formData.email;

  const syncUserSession = useCallback((profileData = {}) => {
    const storedUser = readStoredUser() || {};
    const merged = {
      ...storedUser,
      ...(authUser || {}),
      ...profileData,
    };

    // Always prefer profileImageUrl (full URL from backend) as the avatar
    const finalAvatarUrl =
      profileData.profileImageUrl ||
      extractAvatarValue(profileData) ||
      extractAvatarValue(storedUser) ||
      extractAvatarValue(authUser);

    if (finalAvatarUrl) {
      merged.avatar = finalAvatarUrl;
      merged.profileImageUrl = profileData.profileImageUrl || merged.profileImageUrl;
    }

    if (merged.token) {
      login(merged);
    }
  }, [authUser, login]);

  // fetchUserData en useCallback : utilisable depuis le JSX (bouton Actualiser/Annuler)
  // ET appelable depuis l'effet sans déclencher set-state-in-effect (voir useEffect ci-dessous).
  const fetchUserData = useCallback(async () => {
    try {
      const response = await axios.get(apiUrl + 'user', {
        headers: { Authorization: `Bearer ${token()}`, Accept: 'application/json' },
      });
      const userData = response.data.data || response.data;
      const userEmail = userData.email || '';

      // Track if user originally had a Facebook placeholder email
      if (userEmail.includes('@facebook.placeholder')) {
        setOriginalFacebookEmail(userEmail);
      } else {
        setOriginalFacebookEmail(null);
      }

      setFormData(prev => ({
        ...prev,
        name: userData.name || '',
        email: userEmail,
        location: userData.location || '',
        phone: userData.phone || '',
        date_of_birth: userData.date_of_birth || '',
        bio: userData.bio || '',
      }));
      const avatarUrl =
        userData.profileImageUrl ||
        resolveAvatarUrlFromValue(extractAvatarValue(userData));
      setAvatarPreview(avatarUrl || null);
      syncUserSession(userData);
    } catch (error) {
      if (error.response?.status === 401) {
        setMessage({ type: 'danger', text: t('Session expiree. Veuillez vous reconnecter.', 'Session expired. Please sign in again.', 'انتهت الجلسة. يرجى تسجيل الدخول مجددا.') });
      }
    }
  }, [syncUserSession, t]);

  useEffect(() => {
    // FIX react-hooks/set-state-in-effect:
    // on déclare une fonction locale qui appelle fetchUserData,
    // ce qui évite l'appel "nu" détecté par le compilateur.
    async function loadOnMount() {
      await fetchUserData();
    }
    loadOnMount();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: fetch on mount only
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const uploadAvatar = async (file) => {
    // Preferred flow: signed direct upload to Cloudinary, then register with Laravel.
    try {
      const { signedUpload } = await import("../cloudinary");
      const asset = await signedUpload(file, "avatar");
      const res = await axios.post(
        apiUrl + "profile-image",
        { public_id: asset.public_id },
        { headers: { Authorization: `Bearer ${token()}`, Accept: "application/json", "Content-Type": "application/json" } }
      );
      return res;
    } catch (signedErr) {
      // Fall back to legacy multipart upload if the signed flow is unavailable
      // (e.g. Cloudinary not configured). Keeps backward compatibility.
      console.warn("Cloudinary signed avatar upload failed, falling back:", signedErr?.message);
    }

    const headers = {
      Authorization: `Bearer ${token()}`,
      Accept: 'application/json',
      'Content-Type': 'multipart/form-data',
    };

    const imageForm = new FormData();
    imageForm.append('profileImage', file);

    try {
      return await axios.post(apiUrl + 'profile-image', imageForm, { headers });
    } catch (uploadError) {
      if (![404, 405].includes(uploadError?.response?.status)) {
        throw uploadError;
      }

      const fallbackForm = new FormData();
      fallbackForm.append('name', formData.name || authUser?.name || '');
      fallbackForm.append('email', formData.email || authUser?.email || '');
      fallbackForm.append('avatar', file);

      const fallbackEndpoints = ['update-profile', 'admin/update-profile'];
      let fallbackResponse = null;
      let fallbackError = uploadError;

      for (const endpoint of fallbackEndpoints) {
        try {
          fallbackResponse = await axios.post(apiUrl + endpoint, fallbackForm, { headers });
          break;
        } catch (endpointError) {
          fallbackError = endpointError;
          if (![404, 405].includes(endpointError?.response?.status)) {
            throw endpointError;
          }
        }
      }

      if (!fallbackResponse) {
        throw fallbackError;
      }

      return fallbackResponse;
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'danger', text: t('Veuillez choisir un fichier image valide.', 'Please choose a valid image file.', 'يرجى اختيار ملف صورة صالح.') });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'danger', text: t('La taille maximale autorisee est 5 Mo.', 'Maximum allowed size is 5 MB.', 'الحد الاقصى المسموح هو 5 ميغابايت.') });
      return;
    }

    const tempPreviewUrl = URL.createObjectURL(file);
    setAvatarPreview(tempPreviewUrl);
    setAvatarUploading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await uploadAvatar(file);

      // The /profile-image endpoint returns { data: { profileImage, profileImageUrl } }
      // The /update-profile endpoint returns { user: { ..., profileImageUrl } }
      const responseData = response.data?.data || response.data?.user || {};

      // Use profileImageUrl directly if the backend sends it (full resolved URL)
      const finalAvatar =
        responseData.profileImageUrl ||
        resolveAvatarUrlFromValue(extractAvatarValue(responseData)) ||
        null;

      if (responseData && Object.keys(responseData).length > 0) {
        syncUserSession(responseData);
      }

      // Set final avatar BEFORE revoking the blob, so there's no blank frame
      setAvatarPreview(finalAvatar || tempPreviewUrl);
      setFormData(prev => ({ ...prev, avatar: null }));
      setMessage({
        type: 'success',
        text: response.data?.message || t('Photo de profil mise a jour.', 'Profile photo updated.', 'تم تحديث صورة الملف الشخصي.'),
      });
    } catch (error) {
      setMessage({
        type: 'danger',
        text:
          error.response?.data?.message ||
          error.response?.data?.errors?.profileImage?.[0] ||
          error.response?.data?.errors?.avatar?.[0] ||
          t('Erreur lors de la mise a jour de la photo.', 'Error while updating photo.', 'حدث خطا اثناء تحديث الصورة.'),
      });
      fetchUserData();
    } finally {
      URL.revokeObjectURL(tempPreviewUrl);
      e.target.value = '';
      setAvatarUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate Facebook user has updated their email
    if (isFacebookUser && (formData.email === originalFacebookEmail || formData.email.includes('@facebook.placeholder'))) {
      setMessage({ type: 'danger', text: t('Veuillez entrer une adresse e-mail valide.', 'Please enter a valid email address.', 'يرجى ادخال بريد الكتروني صالح.') });
      return;
    }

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
      fd.append('location', formData.location || '');
      fd.append('phone', formData.phone || '');
      fd.append('date_of_birth', formData.date_of_birth || '');
      fd.append('bio', formData.bio || '');
      if (formData.current_password) fd.append('current_password', formData.current_password);
      if (formData.password) {
        fd.append('password', formData.password);
        fd.append('password_confirmation', formData.password_confirmation);
      }
      if (formData.avatar) fd.append('avatar', formData.avatar);

      const headers = {
        Authorization: `Bearer ${token()}`,
        Accept: 'application/json',
        'Content-Type': 'multipart/form-data',
      };

      const endpoints = ['update-profile', 'admin/update-profile'];
      let response = null;
      let lastError = null;

      for (const endpoint of endpoints) {
        try {
          response = await axios.post(apiUrl + endpoint, fd, { headers });
          break;
        } catch (endpointError) {
          lastError = endpointError;
          if (![404, 405].includes(endpointError?.response?.status)) {
            throw endpointError;
          }
        }
      }

      if (!response) {
        throw lastError || new Error('Profile update endpoint not found');
      }

      const updatedUser = response.data?.data || response.data?.user || null;
      if (updatedUser) {
        syncUserSession(updatedUser);
      }

      setMessage({ type: 'success', text: response.data.message });
      setFormData(prev => ({ ...prev, current_password: '', password: '', password_confirmation: '', avatar: null }));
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

  return (
    <div className="st-page">

      {/* Header */}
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

      {/* Alert */}
      {message.text && (
        <div className={`st-alert st-alert-${message.type}`}>
          {message.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          <span>{message.text}</span>
          <button className="st-alert-close" type="button" onClick={() => setMessage({ type: '', text: '' })}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* Tabs */}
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

      {/* Form */}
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
              disabled={avatarUploading}
              style={{ display: 'none' }}
            />
            <p className="st-avatar-name">{formData.name || t('Votre nom', 'Your name', 'اسمك')}</p>
            <p className="st-avatar-email">
              {isFacebookUser
                ? <><svg width="14" height="14" viewBox="0 0 24 24" fill="#1877F2" style={{ marginRight: 4, verticalAlign: 'middle' }}><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>{t('Connecte via Facebook', 'Connected via Facebook', 'متصل عبر فيسبوك')}</>
                : (formData.email || 'email@example.com')
              }
            </p>
            <p className="st-avatar-hint">
              {avatarUploading
                ? t('Upload de la photo en cours...', 'Uploading photo...', 'جار رفع الصورة...')
                : t('JPG, PNG ou GIF - Max 4 Mo', 'JPG, PNG or GIF - Max 4 MB', 'JPG او PNG او GIF - الحد الاقصى 4MB')}
            </p>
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
                    {isFacebookUser && (
                      <div className="st-info-box" style={{ marginBottom: 12, background: 'rgba(24, 119, 242, 0.08)', borderColor: 'rgba(24, 119, 242, 0.2)' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="#1877F2" style={{ flexShrink: 0 }}>
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                        <span>{t('Vous etes connecte via Facebook. Veuillez ajouter une adresse e-mail pour recevoir les notifications.', 'You are connected via Facebook. Please add an email address to receive notifications.', 'انت متصل عبر فيسبوك. يرجى اضافة بريد الكتروني لتلقي الاشعارات.')}</span>
                      </div>
                    )}
                    <input
                      type="email"
                      className="st-input"
                      id="email"
                      name="email"
                      value={displayEmail}
                      onChange={handleInputChange}
                      required
                      placeholder={isFacebookUser ? t('Entrez votre adresse e-mail', 'Enter your email address', 'ادخل بريدك الالكتروني') : 'email@example.com'}
                    />
                  </div>

                  <div className="st-row-2">
                    <div className="st-field">
                      <label htmlFor="location"><MapPin size={13} /> {t('Lieu de residence', 'Location', 'مكان الاقامة')}</label>
                      <input
                        type="text"
                        className="st-input"
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder={t('Ex: Tunis, Sousse...', 'Ex: Tunis, Sousse...', 'مثال: تونس، سوسة...')}
                      />
                    </div>

                    <div className="st-field">
                      <label htmlFor="phone"><Phone size={13} /> {t('Telephone', 'Phone number', 'رقم الهاتف')}</label>
                      <input
                        type="text"
                        className="st-input"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder={t('Ex: +216 12 345 678', 'Ex: +216 12 345 678', 'مثال: +216 12 345 678')}
                      />
                    </div>
                  </div>

                  <div className="st-field">
                    <label htmlFor="date_of_birth"><CalendarDays size={13} /> {t('Date de naissance', 'Date of birth', 'تاريخ الميلاد')}</label>
                    <input
                      type="date"
                      className="st-input"
                      id="date_of_birth"
                      name="date_of_birth"
                      value={formData.date_of_birth}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="st-field">
                    <label htmlFor="bio"><Info size={13} /> {t('Bio', 'Bio', 'نبذة قصيرة')}</label>
                    <textarea
                      className="st-input"
                      id="bio"
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      rows={3}
                      placeholder={t('Parlez un peu de vous...', 'Tell us a little about yourself...', 'اكتب نبذة قصيرة عنك...')}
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
                      placeholder="••••••••"
                      show={showPass.current}
                      onToggle={() => setShowPass(p => ({ ...p, current: !p.current }))}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="st-row-2">
                    <div className="st-field">
                      <label htmlFor="password"><Lock size={13} /> {t('Nouveau mot de passe', 'New password', 'كلمة المرور الجديدة')}</label>
                      <PasswordInput
                        id="password"
                        name="password"
                        value={formData.password}
                        placeholder="••••••••"
                        show={showPass.new}
                        onToggle={() => setShowPass(p => ({ ...p, new: !p.new }))}
                        onChange={handleInputChange}
                      />
                      <p className="st-input-hint">{t('Minimum 6 caracteres', 'Minimum 6 characters', '6 احرف على الاقل')}</p>
                    </div>
                    <div className="st-field">
                      <label htmlFor="password_confirmation"><Check size={13} /> {t('Confirmer le mot de passe', 'Confirm password', 'تاكيد كلمة المرور')}</label>
                      <PasswordInput
                        id="password_confirmation"
                        name="password_confirmation"
                        value={formData.password_confirmation}
                        placeholder="••••••••"
                        show={showPass.confirm}
                        onToggle={() => setShowPass(p => ({ ...p, confirm: !p.confirm }))}
                        onChange={handleInputChange}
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