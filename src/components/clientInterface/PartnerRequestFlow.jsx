import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { apiUrl, token } from '../common/http';
import '../../css/ClientInterface/PartnerRequestFlow.css';

/**
 * 🆕 CORRECTIONS APPLIQUÉES:
 * 1. ✅ Correction de l'erreur 422 - Ajout de vérification pour éviter les doublons
 * 2. ✅ Ajout du bouton "Nouvelle demande" pour les demandes refusées
 * 3. ✅ Fonction deleteRequest pour supprimer une demande refusée
 */
const PartnerRequestFlow = () => {
  // ========== États du composant ==========
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const [hasExistingRequest, setHasExistingRequest] = useState(false);
  const [existingRequest, setExistingRequest] = useState(null);
  const [isCheckingRequest, setIsCheckingRequest] = useState(true);

  const [formData, setFormData] = useState({
    fullName: '',
    cin: '',
    phone: '',
    address: ''
  });

  const [errors, setErrors] = useState({});
  const [files, setFiles] = useState({
    idDocument: null,
    propertyProof: null
  });
  const [filePreviews, setFilePreviews] = useState({
    idDocument: null,
    propertyProof: null
  });

  // ========== useEffect pour vérifier l'existence d'une demande ==========
  useEffect(() => {
    checkExistingRequest();
  }, []);

  /**
   * 🔍 Vérifie si l'utilisateur a déjà une demande de partenariat
   */
  const checkExistingRequest = async () => {
    setIsCheckingRequest(true);
    try {
      const response = await fetch(`${apiUrl}client/partner-request`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token()}`,
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setHasExistingRequest(true);
          setExistingRequest(result.data);
        }
      }
      // Si 404, c'est normal (pas de demande)
    } catch (error) {
      console.error('Erreur lors de la vérification:', error);
    } finally {
      setIsCheckingRequest(false);
    }
  };

  /**
   * 🆕 Supprimer une demande refusée pour en créer une nouvelle
   */
  const deleteRequest = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette demande ?')) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${apiUrl}client/partner-request`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token()}`,
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression');
      }

      const result = await response.json();
      
      if (result.success) {
        toast.success('Demande supprimée avec succès');
        setHasExistingRequest(false);
        setExistingRequest(null);
        // Réinitialiser le formulaire
        setFormData({
          fullName: '',
          cin: '',
          phone: '',
          address: ''
        });
        setFiles({
          idDocument: null,
          propertyProof: null
        });
        setFilePreviews({
          idDocument: null,
          propertyProof: null
        });
        setCurrentStep(1);
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Impossible de supprimer la demande');
    } finally {
      setIsLoading(false);
    }
  };

  // ========== Fonctions de validation ==========
  const isValidPhone = (phone) => {
    const phoneRegex = /^[2459]\d{7}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  const isValidCIN = (cin) => {
    const cinRegex = /^\d{8}$/;
    return cinRegex.test(cin);
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Le nom complet est requis';
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = 'Le nom doit contenir au moins 3 caractères';
    }
    if (!formData.cin.trim()) {
      newErrors.cin = 'Le numéro CIN est requis';
    } else if (!isValidCIN(formData.cin)) {
      newErrors.cin = 'Le CIN doit contenir exactement 8 chiffres';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Le numéro de téléphone est requis';
    } else if (!isValidPhone(formData.phone)) {
      newErrors.phone = 'Veuillez saisir un numéro valide (ex: 20123456)';
    }
    if (!formData.address.trim()) {
      newErrors.address = 'L\'adresse physique est requise';
    } else if (formData.address.trim().length < 10) {
      newErrors.address = 'Veuillez saisir une adresse complète (rue, ville, code postal)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!files.idDocument) {
      newErrors.idDocument = 'La pièce d\'identité est requise';
    }
    if (!files.propertyProof) {
      newErrors.propertyProof = 'Le justificatif de propriété est requis';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ========== Gestion des changements ==========
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e, fileType) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Format non autorisé. Veuillez choisir JPG, PNG ou PDF');
      e.target.value = '';
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('Le fichier est trop volumineux. Taille maximale : 5MB');
      e.target.value = '';
      return;
    }

    setFiles(prev => ({ ...prev, [fileType]: file }));

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreviews(prev => ({ ...prev, [fileType]: reader.result }));
      };
      reader.readAsDataURL(file);
    } else {
      setFilePreviews(prev => ({ ...prev, [fileType]: 'pdf' }));
    }

    if (errors[fileType]) {
      setErrors(prev => ({ ...prev, [fileType]: '' }));
    }
    toast.success('Fichier ajouté avec succès');
  };

  const removeFile = (fileType) => {
    setFiles(prev => ({ ...prev, [fileType]: null }));
    setFilePreviews(prev => ({ ...prev, [fileType]: null }));
    toast.info('Fichier supprimé');
  };

  // ========== Navigation ==========
  const handleNext = () => {
    if (currentStep === 1) {
      if (validateStep1()) {
        setCurrentStep(2);
      } else {
        toast.error('Veuillez corriger les erreurs avant de continuer');
      }
    } else if (currentStep === 2) {
      if (validateStep2()) {
        setCurrentStep(3);
      } else {
        toast.error('Veuillez uploader tous les documents requis');
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors({});
    }
  };

  // ========== Soumission ==========
  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      // 🆕 CORRECTION: Vérifier d'abord s'il existe déjà une demande
      const checkResponse = await fetch(`${apiUrl}client/partner-request`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token()}`,
          'Accept': 'application/json'
        }
      });

      if (checkResponse.ok) {
        const checkResult = await checkResponse.json();
        if (checkResult.success && checkResult.data) {
          toast.error('Vous avez déjà une demande de partenariat en cours');
          setHasExistingRequest(true);
          setExistingRequest(checkResult.data);
          setIsLoading(false);
          return;
        }
      }

      // Créer la demande
      const requestData = {
        full_name: formData.fullName,
        cin_number: formData.cin,
        phone: formData.phone,
        address: formData.address
      };

      const response = await fetch(`${apiUrl}client/partner-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token()}`,
          'Accept': 'application/json'
        },
        body: JSON.stringify(requestData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la création de la demande');
      }

      const result = await response.json();
      const uploadPromises = [];

      // Upload des documents
      if (files.idDocument) {
        const formDataId = new FormData();
        formDataId.append('document', files.idDocument);
        formDataId.append('type', 'cin');
        uploadPromises.push(
          fetch(`${apiUrl}client/partner-request/documents`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token()}`,
              'Accept': 'application/json'
            },
            body: formDataId
          })
        );
      }

      if (files.propertyProof) {
        const formDataProperty = new FormData();
        formDataProperty.append('document', files.propertyProof);
        formDataProperty.append('type', 'contract');
        uploadPromises.push(
          fetch(`${apiUrl}client/partner-request/documents`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token()}`,
              'Accept': 'application/json'
            },
            body: formDataProperty
          })
        );
      }

      await Promise.all(uploadPromises);
      setIsSubmitted(true);
      toast.success('Votre demande a été envoyée avec succès !');
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
      toast.error(error.message || 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  // ========== Fonctions utilitaires ==========
  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: 'En attente', class: 'status-pending', icon: '⏳' },
      approved: { label: 'Approuvée', class: 'status-approved', icon: '✅' },
      rejected: { label: 'Refusée', class: 'status-rejected', icon: '❌' }
    };
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`status-badge ${config.class}`}>
        <span className="status-icon">{config.icon}</span>
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // ========== RENDU CONDITIONNEL ==========

  // Chargement initial
  if (isCheckingRequest) {
    return (
      <div className="partner-request-fullscreen">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  // Si une demande existe déjà
  if (hasExistingRequest && existingRequest) {
    return (
      <div className="partner-request-fullscreen">
        <div className="existing-request-container">
          <div className="request-status-card">
            <div className="status-header">
              <h2>Votre demande de partenariat</h2>
              {getStatusBadge(existingRequest.status)}
            </div>

            <div className="request-details">
              <div className="detail-row">
                <span className="detail-label">Nom complet:</span>
                <span className="detail-value">{existingRequest.full_name}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">CIN:</span>
                <span className="detail-value">{existingRequest.cin_number}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Téléphone:</span>
                <span className="detail-value">{existingRequest.phone}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Adresse:</span>
                <span className="detail-value">{existingRequest.address}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Date de soumission:</span>
                <span className="detail-value">
                  {formatDate(existingRequest.created_at)}
                </span>
              </div>
            </div>

            {/* Messages selon le statut */}
            {existingRequest.status === 'pending' && (
              <div className="status-message info-message">
                <span className="message-icon">ℹ️</span>
                <p>
                  Votre demande est en cours de traitement. Nous vous contacterons
                  dès qu'elle sera examinée.
                </p>
              </div>
            )}

            {existingRequest.status === 'approved' && (
              <div className="status-message success-message">
                <span className="message-icon">🎉</span>
                <p>
                  Félicitations ! Votre demande a été approuvée. Vous êtes maintenant
                  partenaire Tuniloc.
                </p>
              </div>
            )}

            {existingRequest.status === 'rejected' && (
              <div className="status-message error-message">
                <span className="message-icon">💔</span>
                <p>
                  Votre demande n'a pas été approuvée. Vous pouvez la supprimer et
                  soumettre une nouvelle demande avec les informations correctes.
                </p>
              </div>
            )}

            {/* Documents uploadés */}
            {existingRequest.documents && existingRequest.documents.length > 0 && (
              <div className="documents-section">
                <h3>Documents fournis</h3>
                <div className="documents-list">
                  {existingRequest.documents.map((doc, index) => (
                    <div key={index} className="document-item">
                      <span className="doc-icon">📄</span>
                      <span className="doc-type">
                        {doc.type === 'cin' ? 'Pièce d\'identité' : 
                         doc.type === 'contract' ? 'Justificatif de propriété' : 
                         'Autre document'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 🆕 Bouton pour créer une nouvelle demande (seulement si rejected) */}
            {existingRequest.status === 'rejected' && (
              <div className="action-buttons">
                <button 
                  className="btn-danger"
                  onClick={deleteRequest}
                  disabled={isLoading}
                >
                  {isLoading ? 'Suppression...' : 'Supprimer et créer une nouvelle demande'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Si la demande a été soumise avec succès
  if (isSubmitted) {
    return (
      <div className="partner-request-fullscreen">
        <div className="success-message">
          <div className="success-icon">✓</div>
          <h2>Demande envoyée avec succès !</h2>
          <p>
            Votre demande a été envoyée. Nous vous contacterons après vérification.
          </p>
          <p className="security-note">
            <span className="lock-icon">🔒</span>
            Vos informations sont sécurisées et confidentielles
          </p>
          <button 
            className="btn-primary"
            onClick={() => window.location.reload()}
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  // Formulaire principal en 3 étapes
  return (
    <div className="partner-request-fullscreen">
      {/* Barre de progression STICKY */}
      <div className="progress-bar-horizontal sticky">
        <div className="progress-track">
          <div 
            className="progress-fill" 
            style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
          ></div>
        </div>
        
        <div className="progress-steps-horizontal">
          <div className={`progress-step-h ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}>
            <div className="step-circle-h">
              {currentStep > 1 ? '✓' : '1'}
            </div>
            <span className="step-label-h">Informations</span>
          </div>
          
          <div className={`progress-step-h ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}>
            <div className="step-circle-h">
              {currentStep > 2 ? '✓' : '2'}
            </div>
            <span className="step-label-h">Documents</span>
          </div>
          
          <div className={`progress-step-h ${currentStep >= 3 ? 'active' : ''}`}>
            <div className="step-circle-h">3</div>
            <span className="step-label-h">Confirmation</span>
          </div>
        </div>
      </div>

      {/* Conteneur principal centré */}
      <div className="partner-request-container">
        <div className="header">
          <h1>Devenir Partenaire Tuniloc</h1>
          <p>Complétez votre demande en quelques étapes simples</p>
        </div>

        <div className="form-content">
          {/* ÉTAPE 1: Informations personnelles */}
          {currentStep === 1 && (
            <div className="step-container step-1">
              <h2>Informations personnelles</h2>
              <p className="step-description">Veuillez renseigner vos coordonnées</p>

              <div className="form-group">
                <label htmlFor="fullName">
                  Nom complet <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className={errors.fullName ? 'error' : ''}
                  placeholder="Ex: Ahmed Ben Salem"
                />
                {errors.fullName && (
                  <span className="error-message">{errors.fullName}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="cin">
                  Numéro CIN <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="cin"
                  name="cin"
                  value={formData.cin}
                  onChange={handleInputChange}
                  className={errors.cin ? 'error' : ''}
                  placeholder="12345678"
                  maxLength="8"
                />
                {errors.cin && (
                  <span className="error-message">{errors.cin}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="phone">
                  Téléphone <span className="required">*</span>
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={errors.phone ? 'error' : ''}
                  placeholder="20123456"
                />
                {errors.phone && (
                  <span className="error-message">{errors.phone}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="address">
                  Adresse physique <span className="required">*</span>
                </label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className={errors.address ? 'error' : ''}
                  placeholder="Ex: 15 Avenue Habib Bourguiba, Tunis 1000"
                  rows="3"
                />
                {errors.address && (
                  <span className="error-message">{errors.address}</span>
                )}
              </div>
            </div>
          )}

          {/* ÉTAPE 2: Upload des documents */}
          {currentStep === 2 && (
            <div className="step-container step-2">
              <h2>Documents requis</h2>
              <p className="step-description">
                Formats acceptés: JPG, PNG, PDF (max 5MB)
              </p>

              <div className="form-group">
                <label>
                  Pièce d'identité (CIN recto-verso) <span className="required">*</span>
                </label>
                <div className="file-upload-area">
                  {!files.idDocument ? (
                    <label className="file-upload-label">
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,application/pdf"
                        onChange={(e) => handleFileChange(e, 'idDocument')}
                        className="file-input"
                      />
                      <div className="upload-content">
                        <span className="upload-icon">📄</span>
                        <span>Cliquez pour uploader ou glissez le fichier</span>
                      </div>
                    </label>
                  ) : (
                    <div className="file-preview">
                      {filePreviews.idDocument === 'pdf' ? (
                        <div className="pdf-preview">
                          <span className="pdf-icon">📑</span>
                          <span>{files.idDocument.name}</span>
                        </div>
                      ) : (
                        <img src={filePreviews.idDocument} alt="Prévisualisation" />
                      )}
                      <button
                        type="button"
                        className="btn-remove"
                        onClick={() => removeFile('idDocument')}
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
                {errors.idDocument && (
                  <span className="error-message">{errors.idDocument}</span>
                )}
              </div>

              <div className="form-group">
                <label>
                  Justificatif de propriété <span className="required">*</span>
                </label>
                <div className="file-upload-area">
                  {!files.propertyProof ? (
                    <label className="file-upload-label">
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,application/pdf"
                        onChange={(e) => handleFileChange(e, 'propertyProof')}
                        className="file-input"
                      />
                      <div className="upload-content">
                        <span className="upload-icon">🏠</span>
                        <span>Cliquez pour uploader ou glissez le fichier</span>
                      </div>
                    </label>
                  ) : (
                    <div className="file-preview">
                      {filePreviews.propertyProof === 'pdf' ? (
                        <div className="pdf-preview">
                          <span className="pdf-icon">📑</span>
                          <span>{files.propertyProof.name}</span>
                        </div>
                      ) : (
                        <img src={filePreviews.propertyProof} alt="Prévisualisation" />
                      )}
                      <button
                        type="button"
                        className="btn-remove"
                        onClick={() => removeFile('propertyProof')}
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
                {errors.propertyProof && (
                  <span className="error-message">{errors.propertyProof}</span>
                )}
              </div>
            </div>
          )}

          {/* ÉTAPE 3: Récapitulatif */}
          {currentStep === 3 && (
            <div className="step-container step-3">
              <h2>Récapitulatif de votre demande</h2>
              <p className="step-description">
                Vérifiez vos informations avant envoi
              </p>

              <div className="summary-section">
                <h3>Informations personnelles</h3>
                <div className="summary-item">
                  <span className="summary-label">Nom complet:</span>
                  <span className="summary-value">{formData.fullName}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">CIN:</span>
                  <span className="summary-value">{formData.cin}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Téléphone:</span>
                  <span className="summary-value">{formData.phone}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Adresse:</span>
                  <span className="summary-value">{formData.address}</span>
                </div>
              </div>

              <div className="summary-section">
                <h3>Documents fournis</h3>
                <div className="summary-item">
                  <span className="summary-label">Pièce d'identité:</span>
                  <span className="summary-value">✓ {files.idDocument?.name}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Justificatif de propriété:</span>
                  <span className="summary-value">✓ {files.propertyProof?.name}</span>
                </div>
              </div>

              <div className="security-notice">
                <span className="lock-icon">🔒</span>
                <p>
                  Vos informations sont sécurisées et ne seront utilisées que dans
                  le cadre de votre demande de partenariat.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="form-actions">
          {currentStep > 1 && (
            <button
              type="button"
              className="btn-secondary"
              onClick={handlePrevious}
              disabled={isLoading}
            >
              ← Précédent
            </button>
          )}

          {currentStep < 3 ? (
            <button
              type="button"
              className="btn-primary"
              onClick={handleNext}
            >
              Suivant →
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary"
              onClick={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? 'Envoi en cours...' : 'Envoyer la demande'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PartnerRequestFlow;