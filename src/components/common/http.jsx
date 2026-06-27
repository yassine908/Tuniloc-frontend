const normalizeBaseUrl = (value, fallback) => {
    const base = value || fallback;
    return base.endsWith("/") ? base : `${base}/`;
};

export const apiUrl = normalizeBaseUrl(
    import.meta.env.VITE_API_URL,
    "http://127.0.0.1:8000/api/"
);

export const fileUrl = normalizeBaseUrl(
    import.meta.env.VITE_FILE_URL,
    "http://127.0.0.1:8000/"
);

export const reviewsFeatureEnabled =
    import.meta.env.VITE_ENABLE_REVIEWS === "true";

/**
 * Récupère le token depuis localStorage
 */
export const token = () => {
    try {
        const userinfo = localStorage.getItem("userInfo");
        if (!userinfo) return null;
        const data = JSON.parse(userinfo);
        if (!data || !data.token) return null;
        return data.token;
    } catch (error) {
        console.error("Erreur lors de la récupération du token:", error);
        return null;
    }
};

/**
 * Récupère l'utilisateur complet
 */
export const getUser = () => {
    try {
        const userinfo = localStorage.getItem("userInfo");
        if (!userinfo) return null;
        return JSON.parse(userinfo);
    } catch (error) {
        console.error("Erreur parsing user:", error);
        return null;
    }
};

/**
 * Vérifie si l'utilisateur est connecté
 */
export const isAuthenticated = () => token() !== null;

/**
 * Headers à utiliser dans TOUS tes appels API (gérés automatiquement par les helpers http*)
 * Usage : httpGet('properties') ou httpPost('properties', body)
 */
export const authHeaders = () => {
    const t = token();
    return {
        "Content-Type": "application/json",
        "Accept": "application/json",
        ...(t ? { Authorization: `Bearer ${t}` } : {}),
    };
};

function buildUrl(path) {
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    return `${apiUrl}${path}`;
}

export async function httpGet(path, extraHeaders = {}, options = {}) {
    const res = await fetch(buildUrl(path), {
        method: "GET",
        headers: { ...authHeaders(), ...extraHeaders },
        ...options,
    });
    return res;
}

export async function httpPost(path, body, extraHeaders = {}, options = {}) {
    const res = await fetch(buildUrl(path), {
        method: "POST",
        headers: { ...authHeaders(), ...extraHeaders },
        body: JSON.stringify(body),
        ...options,
    });
    return res;
}

export async function httpPatch(path, body, extraHeaders = {}, options = {}) {
    const res = await fetch(buildUrl(path), {
        method: "PATCH",
        headers: { ...authHeaders(), ...extraHeaders },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        ...options,
    });
    return res;
}

export async function httpDelete(path, extraHeaders = {}, options = {}) {
    const res = await fetch(buildUrl(path), {
        method: "DELETE",
        headers: { ...authHeaders(), ...extraHeaders },
        ...options,
    });
    return res;
}

export async function httpPut(path, body, extraHeaders = {}, options = {}) {
    const res = await fetch(buildUrl(path), {
        method: "PUT",
        headers: { ...authHeaders(), ...extraHeaders },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        ...options,
    });
    return res;
}

export async function httpPostFormData(path, formData, extraHeaders = {}, options = {}) {
    const t = token();
    const headers = {
        Accept: "application/json",
        ...(t ? { Authorization: `Bearer ${t}` } : {}),
        ...extraHeaders,
    };
    const res = await fetch(buildUrl(path), {
        method: "POST",
        headers,
        body: formData,
        ...options,
    });
    return res;
}

/**
 * Effectue un GET vers une URL externe (APIs tierces : Nominatim, Overpass, etc.)
 * N'ajoute PAS les headers d'auth TuniLoc ni Content-Type par défaut.
 */
export async function httpExternalGet(url, extraHeaders = {}, options = {}) {
    const res = await fetch(url, {
        method: "GET",
        headers: { ...extraHeaders },
        ...options,
    });
    return res;
}

/**
 * Effectue un POST vers une URL externe (APIs tierces).
 * N'ajoute PAS les headers d'auth TuniLoc.
 */
export async function httpExternalPost(url, body, extraHeaders = {}, options = {}) {
    const res = await fetch(url, {
        method: "POST",
        headers: { ...extraHeaders },
        body,
        ...options,
    });
    return res;
}