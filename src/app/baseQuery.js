import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { getFreshToken } from '@/app/authToken';

/** fetchBaseQuery qui joint automatiquement le jeton de la session (si l'utilisateur est connecté). */
export const makeBaseQuery = (baseUrl) =>
  fetchBaseQuery({
    baseUrl,
    prepareHeaders: async (headers) => {
      const token = await getFreshToken();
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  });
