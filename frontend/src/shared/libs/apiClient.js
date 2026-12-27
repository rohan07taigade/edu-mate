export const API_BASE_URL = ''; // Relative path since frontend is served by backend or proxied

export function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}
