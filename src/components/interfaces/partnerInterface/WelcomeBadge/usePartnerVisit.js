import { useState } from 'react';

const readPartnerFirstVisit = (user) => {
  if (!user?.id || String(user?.role || '').toLowerCase() !== 'partner') return false;
  return localStorage.getItem(`partner_first_visit_v2_${user.id}`) !== 'true';
};

/**
 * Affiche le badge une seule fois lors de la premiere session en role partner.
 */
export const useFirstPartnerVisit = (user) => {
  const [isFirstVisit, setIsFirstVisit] = useState(() => readPartnerFirstVisit(user));
  const userKey = `${user?.id ?? ''}:${user?.role ?? ''}`;
  const [prevUserKey, setPrevUserKey] = useState(userKey);
  if (prevUserKey !== userKey) {
    setPrevUserKey(userKey);
    setIsFirstVisit(readPartnerFirstVisit(user));
  }
  const isLoading = false;

  const markAsVisited = () => {
    if (!user?.id) return;

    const storageKey = `partner_first_visit_v2_${user.id}`;
    localStorage.setItem(storageKey, 'true');
    setIsFirstVisit(false);
  };

  return { isFirstVisit, isLoading, markAsVisited };
};

const readPartnerInfo = () => {
  try {
    let info = localStorage.getItem('userInfo');

    if (!info) {
      info = sessionStorage.getItem('partnerInfo') || localStorage.getItem('partnerInfo');
    }

    if (info) {
      const parsed = JSON.parse(info);
      if (String(parsed?.role || '').toLowerCase() === 'partner') {
        return parsed;
      }
    }
  } catch (error) {
    console.error('Erreur lors de la lecture des informations partenaire:', error);
  }
  return null;
};

/**
 * Hook pour obtenir les informations du partenaire depuis le localStorage ou sessionStorage
 */
export const usePartnerInfo = () => {
  const [partnerInfo] = useState(readPartnerInfo);

  return partnerInfo;
};
