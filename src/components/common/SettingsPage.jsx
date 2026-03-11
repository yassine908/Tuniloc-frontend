import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { apiUrl, token, fileUrl } from './http';
import {
  Settings, User, Shield, Camera, Mail, Lock,
  Eye, EyeOff, X, Check, AlertCircle, RefreshCw, Save, Info,
} from 'lucide-react';
import '../../css/adminInetrface/AdminSettings.css';

const SettingsPage = () => {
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
        setMessage({ type: 'danger', text: 'Session expirée. Veuillez vous reconnecter.' });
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
      setMessage({ type: 'danger', text: 'Les mots de passe ne correspondent pas.' });
      return;
    }
    if (formData.password && formData.password.length < 6) {
      setMessage({ type: 'danger', text: 'Le mot de passe doit contenir au moins 6 caractères.' });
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
        'Erreur lors de la mise à jour.';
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
            <h2 className="st-title">Paramètres du compte</h2>
            <p className="st-sub">Gérez vos informations personnelles et votre sécurité </p>
          </div>
        </div>
        <button className="st-btn st-btn-ghost" type="button" onClick={fetchUserData}>
          <RefreshCw size={14} /> Actualiser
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
          <User size={15} /> Profil
        </button>
        <button
          className={`st-tab ${activeTab === 'security' ? 'active' : ''}`}
          type="button"
          onClick={() => setActiveTab('security')}
        >
          <Shield size={15} /> Sécurité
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
                <span>Modifier</span>
              </div>
            </label>
            <input
              type="file"
              id="avatar-upload"
              accept="image/*"
              onChange={handleAvatarChange}
              style={{ display: 'none' }}
            />
            <p className="st-avatar-name">{formData.name || 'Votre nom'}</p>
            <p className="st-avatar-email">{formData.email || 'votre@email.com'}</p>
            <p className="st-avatar-hint">JPG, PNG ou GIF Â· Max 2 Mo</p>
          </div>

          {/* Form column */}
          <div className="st-form-card">

            {activeTab === 'profile' && (
              <>
                <div className="st-form-card-header">
                  <div className="st-icon-box" style={{ width: 36, height: 36, borderRadius: 9, flexShrink: 0 }}>
                    <User size={16} />
                  </div>
                  <h3>Informations personnelles</h3>
                </div>
                <div className="st-form-card-body">
                  <div className="st-field">
                    <label htmlFor="name"><User size={13} /> Nom complet</label>
                    <input
                      type="text"
                      className="st-input"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="Entrez votre nom"
                    />
                  </div>
                  <div className="st-field">
                    <label htmlFor="email"><Mail size={13} /> Adresse e-mail</label>
                    <input
                      type="email"
                      className="st-input"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      placeholder="votre@email.com"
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
                  <h3>Modifier le mot de passe</h3>
                </div>
                <div className="st-form-card-body">
                  <div className="st-info-box">
                    <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                    Laissez ces champs vides si vous ne souhaitez pas modifier votre mot de passe.
                  </div>
                  <div className="st-field">
                    <label htmlFor="current_password"><Lock size={13} /> Mot de passe actuel</label>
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
                      <label htmlFor="password"><Lock size={13} /> Nouveau mot de passe</label>
                      <PasswordInput
                        id="password"
                        name="password"
                        value={formData.password}
                        placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                        show={showPass.new}
                        onToggle={() => setShowPass(p => ({ ...p, new: !p.new }))}
                      />
                      <p className="st-input-hint">Minimum 6 caractÃ¨res</p>
                    </div>
                    <div className="st-field">
                      <label htmlFor="password_confirmation"><Check size={13} /> Confirmer le mot de passe</label>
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
                <X size={14} /> Annuler
              </button>
              <button type="submit" className="st-btn st-btn-primary" disabled={loading}>
                {loading
                  ? <><div className="st-spinner" /> Enregistrement...</>
                  : <><Save size={14} /> Enregistrer</>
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
