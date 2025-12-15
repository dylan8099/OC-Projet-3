import { login } from "./modules/auth.js";

const loginForm = document.querySelector('#loginForm');
const errorMessage = document.querySelector('#error-message');

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorMessage.textContent = '';
  errorMessage.style.display = 'none';

  const email = document.querySelector('#email').value.trim();
  const password = document.querySelector('#password').value;

  try {
    await login({ email, password });
    window.location.href = './index.html';
  } catch (err) {
    errorMessage.textContent = err.message || "Une erreur est survenue.";
    errorMessage.style.display = 'block';
  }
});
