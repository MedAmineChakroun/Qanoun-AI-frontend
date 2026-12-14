import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { getFreshToken } from '@/app/authToken';

// API du chatbot. Le jeton de la session (émis par l'API d'authentification ASP.NET)
// est joint à chaque requête. Un 401 renvoyé ici ne déconnecte pas l'utilisateur :
// le jeton est valable côté authentification, et c'est au serveur du chatbot de l'accepter
// (voir LANCER-FRONTEND.md).
export const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_BACK_API_URL,
  prepareHeaders: async (headers) => {
    const token = await getFreshToken();
    if (token) headers.set('authorization', `Bearer ${token}`);
    return headers;
  },
});
