// src/common/http.js

const normalizeBaseUrl = (value, fallback) => {
    const base = value || fallback;
    return base.endsWith("/") ? base : `${base}/`;
};

export const apiUrl = normalizeBaseUrl(import.meta.env.VITE_API_URL, "http://127.0.0.1:8000/api/");
export const fileUrl = normalizeBaseUrl(import.meta.env.VITE_FILE_URL, "http://127.0.0.1:8000/");
export const reviewsFeatureEnabled = import.meta.env.VITE_ENABLE_REVIEWS === "true";

/**
 * Récupère le token d'authentification de manière sécurisée
 * @returns {string|null} Le token ou null si non connecté
 */
export const token = () => {
    try {
        const userinfo = localStorage.getItem("userInfo");
        
        // Vérifier que userinfo existe
        if (!userinfo) {
            console.warn("⚠️ Aucun utilisateur connecté (userInfo manquant)");
            return null;
        }

        const data = JSON.parse(userinfo);
        
        // Vérifier que le token existe
        if (!data || !data.token) {
            console.warn("⚠️ Token manquant dans userInfo");
            return null;
        }

        return data.token;
    } catch (error) {
        console.error("❌ Erreur lors de la récupération du token:", error);
        return null;
    }
};

/**
 * Récupère l'utilisateur complet
 * @returns {object|null} L'objet utilisateur ou null
 */
export const getUser = () => {
    try {
        const userinfo = localStorage.getItem("userInfo");
        if (!userinfo) return null;
        return JSON.parse(userinfo);
    } catch (error) {
        console.error("❌ Erreur parsing user:", error);
        return null;
    }
};

/**
 * Vérifie si l'utilisateur est connecté
 * @returns {boolean}
 */
export const isAuthenticated = () => {
    return token() !== null;
};