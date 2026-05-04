import { fileUrl } from '../http';

export const readStoredUser = () => {
  try {
    const raw = localStorage.getItem('userInfo');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getInitials = (name, fallback = '?') => {
  if (!name || typeof name !== 'string') return fallback;
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return initials || fallback;
};

export const extractAvatarValue = (user = {}) => {
  if (!user || typeof user !== 'object') return null;

  // ── Priority 1: full resolved URLs (backend returns these)
  if (user.profileImageUrl && typeof user.profileImageUrl === 'string' && user.profileImageUrl.trim()) {
    return user.profileImageUrl.trim();
  }

  const direct = (
    user.profileImage ??
    user.avatar ??
    user.avatar_url ??
    user.avatarUrl ??
    user.profile_photo ??
    user.profile_photo_url ??
    user.profile_photo_path ??
    user.profilePicture ??
    user.profile_picture ??
    user.picture ??
    user.photo ??
    user.image ??
    null
  );

  if (direct && typeof direct === 'string') {
    return direct;
  }

  if (direct && typeof direct === 'object') {
    return (
      direct.url ??
      direct.path ??
      direct.src ??
      direct.location ??
      null
    );
  }

  const entries = Object.entries(user);
  for (const [key, value] of entries) {
    const loweredKey = String(key).toLowerCase();
    if (!/(avatar|photo|image|picture)/.test(loweredKey)) continue;

    if (typeof value === 'string' && value.trim()) {
      return value;
    }

    if (value && typeof value === 'object') {
      const nested = value.url ?? value.path ?? value.src ?? value.location ?? null;
      if (typeof nested === 'string' && nested.trim()) {
        return nested;
      }
    }
  }

  return null;
};

export const resolveAvatarUrlFromValue = (avatarValue) => {
  if (!avatarValue) return '';

  let normalizedValue = avatarValue;

  if (typeof normalizedValue === 'object') {
    normalizedValue =
      normalizedValue.url ??
      normalizedValue.path ??
      normalizedValue.src ??
      normalizedValue.location ??
      '';
  }

  if (typeof normalizedValue !== 'string') return '';
  normalizedValue = normalizedValue.trim();
  if (!normalizedValue) return '';

  // Some APIs/local storage values are persisted as quoted strings.
  if (
    (normalizedValue.startsWith('"') && normalizedValue.endsWith('"')) ||
    (normalizedValue.startsWith("'") && normalizedValue.endsWith("'"))
  ) {
    normalizedValue = normalizedValue.slice(1, -1).trim();
  }

  if (normalizedValue.startsWith('{') && normalizedValue.endsWith('}')) {
    try {
      const parsed = JSON.parse(normalizedValue);
      return resolveAvatarUrlFromValue(parsed);
    } catch {
      // Keep original string if not valid JSON.
    }
  }

  normalizedValue = normalizedValue.replace(/\\/g, '/');

  if (
    normalizedValue.startsWith('http://') ||
    normalizedValue.startsWith('https://') ||
    normalizedValue.startsWith('data:') ||
    normalizedValue.startsWith('blob:')
  ) {
    // Already a full URL — return it directly without re-processing
    return normalizedValue;
  }

  while (normalizedValue.startsWith('./')) {
    normalizedValue = normalizedValue.slice(2);
  }
  if (normalizedValue.startsWith('/')) {
    normalizedValue = normalizedValue.slice(1);
  }

  if (normalizedValue.startsWith('public/storage/')) {
    normalizedValue = `storage/${normalizedValue.slice('public/storage/'.length)}`;
  }

  if (normalizedValue.startsWith('storage/app/public/')) {
    normalizedValue = `storage/${normalizedValue.slice('storage/app/public/'.length)}`;
  }

  if (normalizedValue.startsWith('app/public/')) {
    normalizedValue = `storage/${normalizedValue.slice('app/public/'.length)}`;
  }

  const storageMarkerIndex = normalizedValue.indexOf('/storage/');
  if (storageMarkerIndex >= 0) {
    normalizedValue = `storage/${normalizedValue.slice(storageMarkerIndex + '/storage/'.length)}`;
  }

  if (normalizedValue.startsWith('storage/')) {
    return `${fileUrl}${normalizedValue}`;
  }

  if (normalizedValue.startsWith('avatars/')) {
    return `${fileUrl}storage/${normalizedValue}`;
  }

  return `${fileUrl}storage/${normalizedValue}`;
};

export const resolveAvatarUrl = (user = {}) => {
  return resolveAvatarUrlFromValue(extractAvatarValue(user));
};
