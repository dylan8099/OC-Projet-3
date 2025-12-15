import { fetchCategories, deleteWork, BASE_URL } from "./api.js";
import { getAuthToken } from "./auth.js";

let overlay, modal, modalGrid;
let getAllWorks, setAllWorks, displayWorks;

export function initModal({ getAllWorks: _get, setAllWorks: _set, displayWorks: _display }) {
  getAllWorks = _get;
  setAllWorks = _set;
  displayWorks = _display;

  overlay = document.querySelector('#modal-overlay');
  modal = overlay?.querySelector('.modal');

  overlay?.addEventListener('click', (e) => {
    // fermer
    if (e.target.closest('.modal-close')) {
      closeModal();
      return;
    }
    // ouvrir le formulaire d'ajout
    if (e.target.closest('#modal-add-btn')) {
      openAddPhotoModal();
      return;
    }
    // retour vers la galerie
    if (e.target.closest('.modal-back')) {
      renderModalHome();
      return;
    }
  });

  document.querySelector('#modal-add-btn')?.addEventListener('click', openAddPhotoModal);
}

export function openModal() {
  if (!overlay) return;
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  renderModalHome();
}

export function closeModal() {
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

// Rendu home de la modale
function renderModalHome() {
  if (!modal) return;

  const template = document.querySelector('#modal-work-grid');
  const modalContent = document.importNode(template.content, true);

  modal.innerHTML = null;
  modal.appendChild(modalContent);
  modalGrid = modal.querySelector('.modal-grid');

  renderModalGallery(getAllWorks());
}

// Rendu de la galerie
function renderModalGallery(works) {
  if (!modalGrid) return;
  modalGrid.innerHTML = '';

  works.forEach(w => {
    const template = document.querySelector('#modal-work-item');
    const item = document.importNode(template.content, true).querySelector('.modal-item');

    const img = item.querySelector('img');
    img.src = w.imageUrl;
    img.alt = w.title;

    const del = item.querySelector('.modal-trash');
    del.dataset.id = w.id;
    del.setAttribute('aria-label', `Supprimer ${w.title}`);
    del.addEventListener('click', () => onWorkDelete(w.id));

    item.append(img, del);
    modalGrid.appendChild(item);
  });
}

// Suppression d’un work
async function onWorkDelete(workId) {
  try {
    await deleteWork(workId);

    const filtered = getAllWorks().filter(w => w.id !== workId);
    setAllWorks(filtered);

    displayWorks(filtered);
    renderModalGallery(filtered);
  } catch (err) {
    console.error(err);
  }
}

// Formulaire d’ajout
function openAddPhotoModal() {
  if (!modal) return;
  modal.innerHTML = `
    <button class="modal-back" aria-label="Retour à la galerie"><i class="fa-solid fa-arrow-left"></i></button>
    <button class="modal-close" aria-label="Fermer la modale">&times;</button>
    <h3 class="modal-title">Ajout photo</h3>

    <form id="add-photo-form" class="modal-form">
      <div class="upload-zone">
        <div class="upload-placeholder">
          <i class="fa-regular fa-image"></i>
          <label for="photo-upload" class="upload-btn">+ Ajouter photo</label>
          <input type="file" id="photo-upload" name="photo" accept="image/jpeg,image/png" hidden required>
          <p>jpg, png : 4mo max</p>
        </div>
      </div>

      <label for="photo-title">Titre</label>
      <input type="text" id="photo-title" name="title" required>

      <label for="photo-category">Catégorie</label>
      <select id="photo-category" name="category" required>
        <option value="">-- Sélectionnez une catégorie --</option>
      </select>

      <hr class="modal-divider">

      <button type="submit" class="modal-add-btn">Valider</button>
    </form>
  `;

  loadCategoriesIntoSelect();

  const form = document.querySelector('#add-photo-form');
  form.addEventListener('submit', onAddPhotoSubmit);

  const fileInput   = modal.querySelector('#photo-upload');
  const uploadZone  = modal.querySelector('.upload-zone');
  const placeholder = modal.querySelector('.upload-placeholder');

  const openPicker = () => fileInput.click();
  uploadZone.addEventListener('click', openPicker);

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;

    uploadZone.querySelector('.upload-preview')?.remove();

    const img = document.createElement('img');
    img.className = 'upload-preview';
    img.src = URL.createObjectURL(file);
    img.onload = () => URL.revokeObjectURL(img.src);

    placeholder.style.display = 'none';
    uploadZone.appendChild(img);
  });
}

async function loadCategoriesIntoSelect() {
  try {
    const categories = await fetchCategories();
    const select = document.querySelector('#photo-category');
    categories.forEach(cat => {
      const option = document.createElement('option');
      option.value = cat.id;
      option.textContent = cat.name;
      select.appendChild(option);
    });
  } catch (error) {
    console.error(error);
  }
}

async function onAddPhotoSubmit(e) {
  e.preventDefault();

  const file = document.querySelector('#photo-upload').files[0];
  const title = document.querySelector('#photo-title').value;
  const category = document.querySelector('#photo-category').value;

  const formData = new FormData();
  formData.append('image', file);
  formData.append('title', title);
  formData.append('category', category);

  const token = getAuthToken();
  if (!token) return;

  try {
    const res = await fetch(`${BASE_URL}/works`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData
    });

    if (!res.ok) throw new Error('Erreur lors de l’ajout.');

    const newWork = await res.json();
    const updated = [...getAllWorks(), newWork];
    setAllWorks(updated);

    displayWorks(updated);
    closeModal();
  } catch (error) {
    console.error(error);
  }
}