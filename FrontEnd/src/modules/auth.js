import { BASE_URL } from "./api.js";

export function getAuthToken() {
  return localStorage.getItem('token');
}

export function isAuthenticated() {
  return !!getAuthToken();
}

export async function login({ email, password }) {
  const res = await fetch(`${BASE_URL}/users/login`, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password })
  });

  if (!res.ok) {
    throw new Error("Erreur dans l’identifiant ou le mot de passe");
  }

  const data = await res.json();
  if (!data?.token) throw new Error("Réponse invalide du serveur.");

  localStorage.setItem('token', data.token);
  return data;
}

export function logout() {
  localStorage.removeItem('token');
}
