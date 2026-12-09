const configuredApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// The generated OpenAPI paths include Nest's global `/api` prefix.
export const apiBaseUrl = new URL(configuredApiUrl, window.location.origin).origin;
