import createClient from 'openapi-fetch';
import type { paths } from '@ktech/shared';
import { apiBaseUrl } from './apiBaseUrl';

export const publicApi = createClient<paths>({
  baseUrl: apiBaseUrl,
});
