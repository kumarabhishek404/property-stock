import axios, { AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, TOKEN_KEY } from '../config';
import type {
  AuthResponse,
  BuyPaymentResponse,
  CreatePropertyPayload,
  Investment,
  PaymentHistoryItem,
  PaymentVerifyResponse,
  PortfolioSummary,
  Property,
  User,
} from '../types';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(error)) {
    const ax = error as AxiosError<{ message?: string | string[] }>;
    const msg = ax.response?.data?.message;
    if (Array.isArray(msg)) return msg.join(', ');
    if (typeof msg === 'string' && msg.length) return msg;
    if (ax.message) return ax.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export const authApi = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => api.post<AuthResponse>('/auth/register', payload).then((r) => r.data),

  login: (payload: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', payload).then((r) => r.data),

  me: () => api.get<User>('/users/me').then((r) => r.data),
};

export const propertiesApi = {
  list: (params?: { city?: string; type?: string; search?: string }) =>
    api.get<Property[]>('/properties', { params }).then((r) => r.data),

  get: (id: string) =>
    api.get<Property>(`/properties/${id}`).then((r) => r.data),

  mine: () => api.get<Property[]>('/properties/mine').then((r) => r.data),
};

export type ListingRequest = {
  id: string;
  title: string;
  city: string;
  state: string;
  totalValue: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  propertyId?: string;
  createdAt: string;
};

export const listingRequestsApi = {
  create: (payload: CreatePropertyPayload) =>
    api.post<ListingRequest>('/listing-requests', payload).then((r) => r.data),

  mine: () =>
    api.get<ListingRequest[]>('/listing-requests/mine').then((r) => r.data),
};

export const investmentsApi = {
  portfolio: () =>
    api.get<PortfolioSummary>('/investments/portfolio').then((r) => r.data),

  mine: () => api.get<Investment[]>('/investments/mine').then((r) => r.data),

  get: (id: string) =>
    api.get<Investment>(`/investments/${id}`).then((r) => r.data),

  sell: (id: string, amount: number) =>
    api
      .post<Investment>(`/investments/${id}/sell`, { amount })
      .then((r) => r.data),
};

export const paymentsApi = {
  buy: (payload: {
    propertyId: string;
    amount: number;
    platform?: 'mobile' | 'web';
  }) =>
    api
      .post<BuyPaymentResponse>('/payments/buy', {
        ...payload,
        platform: payload.platform ?? 'mobile',
      })
      .then((r) => r.data),

  verify: (orderId: string) =>
    api
      .post<PaymentVerifyResponse>('/payments/verify', { orderId })
      .then((r) => r.data),

  mockComplete: (orderId: string) =>
    api
      .post<PaymentVerifyResponse>('/payments/mock-complete', { orderId })
      .then((r) => r.data),

  mine: () =>
    api.get<PaymentHistoryItem[]>('/payments/mine').then((r) => r.data),
};
