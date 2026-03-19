import { useState, useEffect } from 'react';

/**
 * Affiche le badge une seule fois lors de la premiere session en role partner.
 */
export const useFirstPartnerVisit = (user) => {
  const [isFirstVisit, setIsFirstVisit] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id || String(user?.role || '').toLowerCase() !== 'partner') {
      setIsFirstVisit(false);
      setIsLoading(false);
      return;
    }

    const storageKey = `partner_first_visit_v2_${user.id}`;
    const hasVisited = localStorage.getItem(storageKey) === 'true';

    if (!hasVisited) {
      setIsFirstVisit(true);
    } else {
      setIsFirstVisit(false);
    }

    setIsLoading(false);
  }, [user?.id, user?.role]);

  const markAsVisited = () => {
    if (!user?.id) return;

    const storageKey = `partner_first_visit_v2_${user.id}`;
    localStorage.setItem(storageKey, 'true');
    setIsFirstVisit(false);
  };

  return { isFirstVisit, isLoading, markAsVisited };
};

/**
 * Hook pour obtenir les informations du partenaire depuis le localStorage ou sessionStorage
 */
export const usePartnerInfo = () => {
  const [partnerInfo, setPartnerInfo] = useState(null);

  useEffect(() => {
    try {
      let info = localStorage.getItem('userInfo');

      if (!info) {
        info = sessionStorage.getItem('partnerInfo') || localStorage.getItem('partnerInfo');
      }

      if (info) {
        const parsed = JSON.parse(info);
        if (String(parsed?.role || '').toLowerCase() === 'partner') {
          setPartnerInfo(parsed);
        }
      }
    } catch (error) {
      console.error('Erreur lors de la lecture des informations partenaire:', error);
    }
  }, []);

  return partnerInfo;
};
