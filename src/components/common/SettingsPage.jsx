import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { apiUrl, token, fileUrl } from './http';

import 'bootstrap/dist/css/bootstrap.min.css';
import '../../css/adminInetrface/AdminSettings.css';

const SettingsPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    current_password: '',
    password: '',
    password_confirmation: '',
    avatar: null
  });

  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('profile');

  const fetchUserData = useCallback(async () => {
    try {
      
      const response = await axios.get(apiUrl+'/user', {
        headers: { 
          'Authorization': `Bearer ${token()}`,
          'Accept': 'application/json'
        }
      });
      
      const userData = response.data.data || response.data;
      
      setFormData(prev => ({
        ...prev,
        name: userData.name || '',
        email: userData.email || ''
      }));

      if (userData.avatar) {
        setAvatarPreview(`${fileUrl}storage/${userData.avatar}`);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
      if (error.response?.status === 401) {
        setMessage({ type: 'danger', text: 'Session expirée. Veuillez vous reconnecter.' });
      }
    }
  }, []);

  // Récupérer les données de l'utilisateur au chargement
  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, avatar: file });
      
      // Créer un aperçu
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    // Validation
    if (formData.password && formData.password !== formData.password_confirmation) {
      setMessage({ type: 'danger', text: 'Les mots de passe ne correspondent pas' });
      setLoading(false);
      return;
    }

    if (formData.password && formData.password.length < 6) {
      setMessage({ type: 'danger', text: 'Le mot de passe doit contenir au moins 6 caractères' });
      setLoading(false);
      return;
    }

    try {
      
      const formDataToSend = new FormData();
      
      formDataToSend.append('name', formData.name);
      formDataToSend.append('email', formData.email);
      
      if (formData.current_password) {
        formDataToSend.append('current_password', formData.current_password);
      }
      
      if (formData.password) {
        formDataToSend.append('password', formData.password);
        formDataToSend.append('password_confirmation', formData.password_confirmation);
      }
      
      if (formData.avatar) {
        formDataToSend.append('avatar', formData.avatar);
      }

      const response = await axios.post(
        apiUrl+'admin/update-profile',
        formDataToSend,
        {
          headers: {
            'Authorization': `Bearer ${token()}`,
            'Accept': 'application/json',
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      setMessage({ type: 'success', text: response.data.message });
      
      // Réinitialiser les champs de mot de passe
      setFormData({
        ...formData,
        current_password: '',
        password: '',
        password_confirmation: ''
      });

      // Rafraîchir les données
      fetchUserData();
    } catch (error) {
      console.error('Erreur complète:', error.response || error);
      
      if (error.response?.status === 401) {
        setMessage({ type: 'danger', text: 'Session expirée. Veuillez vous reconnecter.' });
      } else {
        const errorMsg = error.response?.data?.message || 
                        error.response?.data?.errors?.email?.[0] ||
                        'Erreur lors de la mise à jour du profil';
        setMessage({ type: 'danger', text: errorMsg });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-settings-container">
      <div className="settings-header">
        <h2><i className="bi bi-gear-fill me-2"></i>Paramètres du Compte</h2>
        <p className="text-muted">Gérez vos informations personnelles et vos préférences</p>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type} alert-dismissible fade show`} role="alert">
          <i className={`bi bi-${message.type === 'success' ? 'check-circle' : 'exclamation-triangle'} me-2`}></i>
          {message.text}
          <button type="button" className="btn-close" onClick={() => setMessage({ type: '', text: '' })}></button>
        </div>
      )}

      <div className="settings-tabs">
        <ul className="nav nav-pills mb-4">
          <li className="nav-item">
            <button 
              className={`nav-link ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <i className="bi bi-person me-2"></i>Profil
            </button>
          </li>
          <li className="nav-item">
            <button 
              className={`nav-link ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              <i className="bi bi-shield-lock me-2"></i>Sécurité
            </button>
          </li>
        </ul>
      </div>

      <form onSubmit={handleSubmit} className="settings-form">
        <div className="row">
          {/* Colonne Avatar */}
          <div className="col-lg-4">
            <div className="card avatar-card">
              <div className="card-body text-center">
                <div className="avatar-upload-wrapper">
                  <div className="avatar-preview">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Avatar" className="avatar-img" />
                    ) : (
                      <div className="avatar-placeholder">
                        <i className="bi bi-person-circle"></i>
                      </div>
                    )}
                  </div>
                  <label htmlFor="avatar-upload" className="btn btn-primary btn-upload mt-3">
                    <i className="bi bi-camera me-2"></i>Changer l'avatar
                  </label>
                  <input
                    type="file"
                    id="avatar-upload"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    style={{ display: 'none' }}
                  />
                  <small className="text-muted d-block mt-2">
                    JPG, PNG ou GIF (Max. 2MB)
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Colonne Formulaire */}
          <div className="col-lg-8">
            {activeTab === 'profile' && (
              <div className="card">
                <div className="card-header">
                  <h5 className="mb-0"><i className="bi bi-info-circle me-2"></i>Informations Personnelles</h5>
                </div>
                <div className="card-body">
                  <div className="mb-4">
                    <label htmlFor="name" className="form-label">
                      <i className="bi bi-person me-2"></i>Nom Complet
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="Entrez votre nom"
                    />
                  </div>

                  <div className="mb-4">
                    <label htmlFor="email" className="form-label">
                      <i className="bi bi-envelope me-2"></i>Adresse Email
                    </label>
                    <input
                      type="email"
                      className="form-control form-control-lg"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      placeholder="votre.email@exemple.com"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="card">
                <div className="card-header">
                  <h5 className="mb-0"><i className="bi bi-key me-2"></i>Modifier le Mot de Passe</h5>
                </div>
                <div className="card-body">
                  <div className="alert alert-info">
                    <i className="bi bi-info-circle me-2"></i>
                    Laissez ces champs vides si vous ne souhaitez pas changer votre mot de passe
                  </div>

                  <div className="mb-4">
                    <label htmlFor="current_password" className="form-label">
                      <i className="bi bi-lock me-2"></i>Mot de Passe Actuel
                    </label>
                    <input
                      type="password"
                      className="form-control form-control-lg"
                      id="current_password"
                      name="current_password"
                      value={formData.current_password}
                      onChange={handleInputChange}
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="mb-4">
                    <label htmlFor="password" className="form-label">
                      <i className="bi bi-shield-lock me-2"></i>Nouveau Mot de Passe
                    </label>
                    <input
                      type="password"
                      className="form-control form-control-lg"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="••••••••"
                    />
                    <small className="text-muted">Minimum 6 caractères</small>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="password_confirmation" className="form-label">
                      <i className="bi bi-check-circle me-2"></i>Confirmer le Nouveau Mot de Passe
                    </label>
                    <input
                      type="password"
                      className="form-control form-control-lg"
                      id="password_confirmation"
                      name="password_confirmation"
                      value={formData.password_confirmation}
                      onChange={handleInputChange}
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="d-flex justify-content-end gap-3 mt-4">
              <button 
                type="button" 
                className="btn btn-outline-secondary btn-lg"
                onClick={fetchUserData}
                disabled={loading}
              >
                <i className="bi bi-arrow-counterclockwise me-2"></i>Annuler
              </button>
              <button 
                type="submit" 
                className="btn btn-primary btn-lg"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <i className="bi bi-save me-2"></i>Enregistrer les Modifications
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;