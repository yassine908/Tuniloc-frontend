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
 * Headers à utiliser dans TOUS tes appels API
 * Usage : fetch(`${apiUrl}properties`, { headers: authHeaders() })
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

export async function httpGet(path, extraHeaders = {}) {
    const res = await fetch(buildUrl(path), {
        method: "GET",
        headers: { ...authHeaders(), ...extraHeaders },
    });
    return res;
}

export async function httpPost(path, body, extraHeaders = {}) {
    const res = await fetch(buildUrl(path), {
        method: "POST",
        headers: { ...authHeaders(), ...extraHeaders },
        body: JSON.stringify(body),
    });
    return res;
}

export async function httpPatch(path, body, extraHeaders = {}) {
    const res = await fetch(buildUrl(path), {
        method: "PATCH",
        headers: { ...authHeaders(), ...extraHeaders },
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    return res;
}

export async function httpDelete(path, extraHeaders = {}) {
    const res = await fetch(buildUrl(path), {
        method: "DELETE",
        headers: { ...authHeaders(), ...extraHeaders },
    });
    return res;
}