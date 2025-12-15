import { fetchWorks, fetchCategories, deleteWork } from "./modules/api.js";
import { getAuthToken, logout } from "./modules/auth.js";
import { initModal, openModal } from "./modules/modal.js";

let allWorks = [];

//////// Génération des boutons de filtre dynamiquement
function addFilters(categories) {
  const container = document.querySelector('.filter');
  container.innerHTML = '';

  // Génération btn pour chaque catégorie
  [{ id: 0, name: 'Tous' }, ...categories.map(cat => ({ id: cat.id, name: cat.name }))].forEach(cat => {
    const btn = document.createElement('button'); // Crée un bouton
    btn.className = 'filter-choice';
    btn.dataset.catId = String(cat.id); // ID de la catégorie
    btn.textContent = cat.name; // Nom de la catégorie
    container.appendChild(btn); // Ajoute le bouton
  });

  // Active le bouton ("Tous") par défaut
  const first = container.querySelector('.filter-choice');
  if (first) first.classList.add('active');
}

// Setup des btn de filtre + appel fonction pour générer le contenu
function setupFilters() {
  const container = document.querySelector('.filter');

  // Event de click sur les btn
  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-choice');
    if (!btn) return;

    // Retire la class active des boutons 
    const filterElements = container.querySelectorAll('.filter-choice')
    filterElements.forEach(el => el.classList.remove('active'));

    // Class active pour la couleur du bouton cliqué
    btn.classList.add('active');

    // Get ID du bouton
    const catId = Number(btn.dataset.catId);

    // ID = "Tous", on affiche tous les projets
    if (catId === 0) {
      displayWorks(allWorks);
    } else {
      // Affichage des projets en fonction de ID (~"Tous")
      displayWorks(allWorks.filter(w => w.categoryId === catId));
    }
  });
}

//////// Function pour afficher les projets dans la galerie
function displayWorks(works) {
  const gallery = document.querySelector('.gallery');
  gallery.innerHTML = '';

  // Pour chaque projet, on crée une image et une légende
  works.forEach(work => {
    const figure = document.createElement('figure');
    const img = document.createElement('img');
    img.src = work.imageUrl; // Image
    img.alt = work.title; // Titre

    const caption = document.createElement('figcaption');
    caption.textContent = work.title;

    figure.append(img, caption);
    // On ajoute dans la galerie
    gallery.appendChild(figure);
  });
}

/////// Function pour get les projets et créer la page dynamiquement
async function generateWorks() {
  allWorks = await fetchWorks();
  const categories = await fetchCategories();

  displayWorks(allWorks);
  addFilters(categories);
  setupFilters();
}
generateWorks();

initModal({
  getAllWorks: () => allWorks,
  setAllWorks: (val) => { allWorks = val; },
  displayWorks,
});

// Chargement de la page après connexion
document.addEventListener('DOMContentLoaded', () => {
  const token = getAuthToken();
  const editBar = document.querySelector('.edit-bar');
  const loginLink = document.querySelector('.login');
  const filterContainer = document.querySelector('.filter');
  const portfolioTitle = document.querySelector('#portfolio h2');

  if (token) {
    editBar.style.display = 'flex';
    if (filterContainer) filterContainer.style.display = 'none';
    if (loginLink) loginLink.textContent = 'logout';

    // Ajout du bouton "Modifier" si absent
    if (portfolioTitle && !document.querySelector('.btn-modifier')) {
      const titleContainer = document.createElement('div');
      titleContainer.className = 'title-container';

      const editButton = document.createElement('button');
      editButton.className = 'btn-modifier';
      editButton.innerHTML = '<i class="fa-regular fa-pen-to-square"></i> Modifier';

      editButton.addEventListener('click', openModal);

      portfolioTitle.parentNode.insertBefore(titleContainer, portfolioTitle);
      titleContainer.appendChild(portfolioTitle);
      titleContainer.appendChild(editButton);
    }

    // Logout
    loginLink?.addEventListener('click', (e) => {
      if (loginLink.textContent?.toLowerCase() === 'logout') {
        e.preventDefault();
        logout();
        window.location.reload();
      }
    });

  } else {
    editBar.style.display = 'none';
    if (filterContainer) filterContainer.style.display = 'flex';

    const existingBtn = document.querySelector('.btn-modifier');
    if (existingBtn) existingBtn.remove();

    if (loginLink) loginLink.textContent = 'login';
  }
});