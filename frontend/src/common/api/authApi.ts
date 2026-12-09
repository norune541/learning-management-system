import type { paths } from '@ktech/shared';
import { publicApi } from './publicApi';
import { protectedApi } from './protectedApi';

type LoginInput = paths['/api/auth/login']['post']['requestBody']['content']['application/json'];
type RegisterInput = paths['/api/auth/register']['post']['requestBody']['content']['application/json'];
type LoginResponse = paths['/api/auth/login']['post']['responses'][201]['content']['application/json'];
type RegisterResponse = paths['/api/auth/register']['post']['responses'][201]['content']['application/json'];
type CurrentUser = paths['/api/auth/me']['get']['responses'][200]['content']['application/json'];

export class UnauthorizedError extends Error {
  constructor() {
    super('Требуется войти в аккаунт.');
    this.name = 'UnauthorizedError';
  }
}

function errorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = error.message;
    return Array.isArray(message) ? message.join(', ') : String(message);
  }
  return 'Не удалось выполнить запрос. Попробуйте ещё раз.';
}

export async function login(input: LoginInput): Promise<LoginResponse> {
  const { data, error } = await publicApi.POST('/api/auth/login', { body: input });
  if (error) throw new Error(errorMessage(error));
  if (!data) throw new Error('Сервер не вернул данные для входа.');
  return data;
}

export async function register(input: RegisterInput): Promise<RegisterResponse> {
  const { data, error } = await publicApi.POST('/api/auth/register', { body: input });
  if (error) throw new Error(errorMessage(error));
  if (!data) throw new Error('Сервер не вернул данные регистрации.');
  return data;
}

export async function getCurrentUser(): Promise<CurrentUser> {
  const { data, error, response } = await protectedApi.GET('/api/auth/me');
  if (response.status === 401) throw new UnauthorizedError();
  if (error) throw new Error(errorMessage(error));
  if (!data) throw new Error('Сервер не вернул данные пользователя.');
  return data;
}
