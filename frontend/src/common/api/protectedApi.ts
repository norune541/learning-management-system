import createClient from 'openapi-fetch';
import type { paths } from '@ktech/shared';
import { apiBaseUrl } from './apiBaseUrl';
import { getAccessToken } from './tokenStorage';

export const protectedApi = createClient<paths>({
  baseUrl: apiBaseUrl,
});

protectedApi.use({
  onRequest({ request }) {
    const accessToken = getAccessToken();
    if (accessToken) request.headers.set('Authorization', `Bearer ${accessToken}`);
    return request;
  },
});
