'use client';

import Axios from 'axios';
import useSWR from 'swr';

const API_URL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_URL_LOCAL;

export const API = Axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function useSWRFetch<Data = unknown, Error = unknown>(url: string, params?: object) {
  const { data, error } = useSWR<Data, Error>(url, async (url: string) => {
    const response = await API.get(url, { params });
    return response.data;
  });

  return { data, error };
}

export const setToken = (token: string) => {
  if (!token) return;

  window.localStorage.setItem('token', token);

  API.defaults.headers.Authorization = `Bearer ${token}`;
};

export const getAndSetToken = async () => {
  const token = await window.localStorage.getItem('token');
  if (!token) return;
  setToken(token);
  return token;
};

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      window.localStorage.clear();
      window.localStorage.removeItem('token');
      window.localStorage.removeItem('user');

      // Prevent infinite redirects - only redirect if not already on login/auth pages
      const currentPath = window.location.pathname;
      const isOnAuthPage =
        currentPath === '/login' ||
        currentPath === '/register' ||
        currentPath === '/' ||
        currentPath.includes('reset-password');

      if (!isOnAuthPage) {
        window.location.href = '/login';
      }
    }
    // else if (error.response?.status === 402) {
    //   const { user } = error.response.data || {};
    //   if (user) {
    //     useUserStore.getState().setUser(user);
    //   }
    //   window.location.href = '/assinatura';
    // }

    return Promise.reject(error?.response?.data || error);
  },
);

if (typeof window !== 'undefined') {
  getAndSetToken();
}

export default API;
