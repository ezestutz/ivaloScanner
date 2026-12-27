import axios from 'axios';
import {URI} from './config';

export interface User {
  id: number;
  name: string;
}

interface ApiResponse {
  ErrorCode: number;
  Errors?: string[];
}

interface LoginResponse extends ApiResponse {
  Token: string;
  Users: User[];
}

interface UserSelectResponse extends ApiResponse {
  Token: string;
  User: User;
}

interface ProductResponse extends ApiResponse {
  Product?: {name?: string};
}

/** The token is not valid any more, so the person has to log in again. */
export class SessionExpiredError extends Error {}

const TIMEOUT = 15000;

const post = async <T extends ApiResponse>(
  path: string,
  body: object,
  token?: string,
): Promise<T> => {
  let data: T;
  try {
    const response = await axios.post<T>(`${URI}${path}`, body, {
      timeout: TIMEOUT,
      headers: token ? {Authorization: token} : {},
    });
    data = response.data;
  } catch (error) {
    if (token && axios.isAxiosError(error) && error.response?.status === 401) {
      throw new SessionExpiredError('Tu sesión venció, volvé a ingresar.');
    }
    throw new Error('No se pudo conectar. Revisá tu conexión a internet.');
  }
  if (data.Errors?.length) {
    throw new Error(data.Errors.join(' '));
  }
  return data;
};

export const login = (email: string, password: string) =>
  post<LoginResponse>('/business_auth', {email: email.trim(), password});

export const selectUser = (id: number, token: string) =>
  post<UserSelectResponse>('/user_select', {id}, token);

export const getProduct = (barcode: string, token: string) =>
  post<ProductResponse>('/item_get', {barcode}, token);
