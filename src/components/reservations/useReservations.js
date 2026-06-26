import { useState, useCallback } from 'react';
import { apiUrl, token, httpGet, httpPost, httpPatch } from '../common/http';

export function useReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState({ list: false, create: false, cancel: false, update: false });
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });

  const buildQueryString = (filters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) params.append(key, value);
    });
    const qs = params.toString();
    return qs ? `?${qs}` : '';
  };

  const getHeaders = () => {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    // N'ajouter Authorization que si un token existe
    const authToken = token();
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    return headers;
  };

  const fetchReservations = useCallback(async (filters = {}) => {
    setLoading(prev => ({ ...prev, list: true }));
    setError(null);
    try {
      const res = await fetch(`${apiUrl}reservations${buildQueryString(filters)}`, {
        headers: getHeaders()
      });
      const raw = await res.json();
      if (!res.ok) throw new Error(raw.message || 'Erreur lors du chargement des réservations');
      // TODO backend: ensure /reservations returns { data: [...], meta: { current_page, last_page, total } }
      // Handle both wrapped { data: { data: [...], meta: {...} } } and raw array responses
      const items = Array.isArray(raw) ? raw : Array.isArray(raw.data) ? raw.data : (raw.data?.data || []);
      const meta = Array.isArray(raw) ? null : (raw.meta || raw.data?.meta || null);
      setReservations(items);
      if (meta) {
        setPagination({
          current_page: meta.current_page || 1,
          last_page: meta.last_page || 1,
          total: meta.total || 0,
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(prev => ({ ...prev, list: false }));
    }
  }, []);

  const fetchMyReservations = useCallback(async (filters = {}) => {
    try {
      const res = await fetch(`${apiUrl}my-reservations${buildQueryString(filters)}`, {
        headers: getHeaders()
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur lors du chargement de mes réservations');
      return { data: data.data || [], error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  }, []);

  const createReservation = useCallback(async (payload) => {
    setLoading(prev => ({ ...prev, create: true }));
    try {
      const res = await fetch(`${apiUrl}reservations`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        // Handle validation errors (422)
        if (data.errors) {
          const errorMessages = Object.values(data.errors).flat().join(', ');
          throw new Error(errorMessages);
        }
        throw new Error(data.message || 'Erreur lors de la réservation');
      }

      // [PAYMENT HOOK] : si la réponse contient un payment_client_secret,
      // on le retrouvera dans data et le composant appelant déclenchera Stripe.js

      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    } finally {
      setLoading(prev => ({ ...prev, create: false }));
    }
  }, []);

  const cancelReservation = useCallback(async (id) => {
    setLoading(prev => ({ ...prev, cancel: true }));
    try {
      const res = await fetch(`${apiUrl}reservations/${id}/cancel`, {
        method: 'PATCH',
        headers: getHeaders()
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur lors de l\'annulation');

      setReservations(prev => prev.map(r => r.id === id ? { ...r, status: 'cancelled' } : r));
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    } finally {
      setLoading(prev => ({ ...prev, cancel: false }));
    }
  }, []);

  const partnerFetchReservations = useCallback(async (filters = {}) => {
    setLoading(prev => ({ ...prev, list: true }));
    setError(null);
    try {
      const res = await fetch(`${apiUrl}partner/reservations${buildQueryString(filters)}`, {
        headers: getHeaders()
      });
      const raw = await res.json();
      if (!res.ok) throw new Error(raw.message || 'Erreur lors du chargement des réservations');
      const items = Array.isArray(raw) ? raw : Array.isArray(raw.data) ? raw.data : (raw.data?.data || []);
      const meta = Array.isArray(raw) ? null : (raw.meta || raw.data?.meta || null);
      setReservations(items);
      if (meta) {
        setPagination({
          current_page: meta.current_page || 1,
          last_page: meta.last_page || 1,
          total: meta.total || 0,
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(prev => ({ ...prev, list: false }));
    }
  }, []);

  const partnerUpdateStatus = useCallback(async (id, status) => {
    setLoading(prev => ({ ...prev, update: true }));
    try {
      const res = await fetch(`${apiUrl}partner/reservations/${id}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur lors du changement de statut');

      setReservations(prev => prev.map(r => r.id === id ? { ...r, status } : r));
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    } finally {
      setLoading(prev => ({ ...prev, update: false }));
    }
  }, []);

  return {
    reservations,
    loading,
    error,
    pagination,
    fetchReservations,
    fetchMyReservations,
    createReservation,
    cancelReservation,
    partnerFetchReservations,
    partnerUpdateStatus
  };
}
