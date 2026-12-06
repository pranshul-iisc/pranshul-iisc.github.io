const {
  dragonButton,
  sideQuestBubble,
  questModal,
  questCards,
  galleryView,
  questModalTitle,
  galleryGrid,
  galleryPreviewView,
  galleryPreview,
  galleryCounter,
  galleryBack,
  galleryAll,
  galleryZoom,
  galleryPrev,
  galleryNext
} = window.SiteDom;

const sideQuests = [
  {
    title: 'PHOTOGRAPHY',
    text: 'I love taking photos of Wilflife, Nature, LEGOs and Action Figures (Don\'t Judge me).',
    gallery: 'photography'
  },
  {
    title: 'PHOTO EDITING',
    text: 'CRINGE ALERT!!. POV into a teenager who just learnt Photoshop :\' ) ',
    gallery: 'photo-edits'
  }
];

const galleryManifestUrl = 'assets/side-quests/manifest.json';
let galleries = {};
let activeGallery = [];
let activeGalleryIndex = 0;
let galleryZoomed = false;

async function loadGalleryManifest() {
  if (window.galleryManifest) {
    galleries = window.galleryManifest;
    return;
  }
  const response = await fetch(`${galleryManifestUrl}?v=${Date.now()}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Gallery manifest failed: ${response.status}`);
  galleries = await response.json();
}

function showSideQuestBubble() {
  sideQuestBubble.classList.add('is-visible');
}

function renderQuestCards() {
  questCards.replaceChildren();
  sideQuests.forEach((quest) => {
    const card = document.createElement('article');
    card.className = 'quest-card';
    card.innerHTML = `<h3>${quest.title}</h3><p>${quest.text}</p><button class="take-look" type="button">Take a look →</button>`;
    card.querySelector('.take-look').addEventListener('click', () => openGallery(quest));
    questCards.appendChild(card);
  });
}

function renderGalleryPreview() {
  galleryPreview.replaceChildren();
  const path = activeGallery[activeGalleryIndex];
  if (!path) return;

  const extension = path.split('.').pop().toLowerCase();
  const media = document.createElement(['mp4', 'webm', 'mov'].includes(extension) ? 'video' : 'img');
  media.src = path;
  media.alt = 'Side quest preview';
  media.className = galleryZoomed ? 'is-zoomed' : '';
  if (media.tagName === 'VIDEO') {
    media.controls = true;
    media.preload = 'metadata';
  }
  media.addEventListener('click', () => {
    galleryZoomed = !galleryZoomed;
    renderGalleryPreview();
  });
  galleryPreview.appendChild(media);
  galleryCounter.textContent = `${activeGalleryIndex + 1} / ${activeGallery.length}`;
  galleryZoom.textContent = galleryZoomed ? 'FIT' : 'ZOOM';
  galleryZoom.setAttribute('aria-pressed', String(galleryZoomed));
  galleryZoom.hidden = false;
  galleryPrev.disabled = activeGallery.length < 2;
  galleryNext.disabled = activeGallery.length < 2;
}

function renderGalleryGrid() {
  galleryGrid.replaceChildren();
  activeGallery.forEach((path, index) => {
    const button = document.createElement('button');
    button.className = 'gallery-thumb';
    button.type = 'button';
    button.setAttribute('aria-label', `Open photo ${index + 1}`);
    const image = document.createElement('img');
    image.src = path;
    image.alt = '';
    button.appendChild(image);
    button.addEventListener('click', () => {
      activeGalleryIndex = index;
      galleryZoomed = false;
      galleryGrid.hidden = true;
      galleryPreviewView.hidden = false;
      renderGalleryPreview();
    });
    galleryGrid.appendChild(button);
  });
  galleryGrid.hidden = false;
  galleryPreviewView.hidden = true;
  galleryZoom.hidden = true;
  galleryCounter.textContent = `${activeGallery.length} PHOTOS`;
}

async function openGallery(quest) {
  try {
    await loadGalleryManifest();
    activeGallery = galleries[quest.gallery] || [];
    activeGalleryIndex = 0;
    galleryZoomed = false;
    questModalTitle.textContent = quest.title;
    questCards.hidden = true;
    galleryView.hidden = false;
    renderGalleryGrid();
  } catch (error) {
    galleryView.hidden = false;
    questCards.hidden = true;
    galleryPreview.textContent = 'Gallery files could not be loaded.';
    galleryCounter.textContent = '';
    console.error(error);
  }
}

function closeGalleryView() {
  galleryView.hidden = true;
  questCards.hidden = false;
  questModalTitle.textContent = 'SIDE QUESTS';
  galleryGrid.hidden = false;
  galleryPreviewView.hidden = true;
  galleryPreview.replaceChildren();
}

function showGalleryGrid() {
  galleryZoomed = false;
  galleryGrid.hidden = false;
  galleryPreviewView.hidden = true;
  galleryZoom.hidden = true;
  galleryCounter.textContent = `${activeGallery.length} PHOTOS`;
}

function moveGallery(direction) {
  if (!activeGallery.length) return;
  activeGalleryIndex = (activeGalleryIndex + direction + activeGallery.length) % activeGallery.length;
  galleryZoomed = false;
  renderGalleryPreview();
}

window.SiteInitGallery = function initGallery() {
  dragonButton?.addEventListener('mouseenter', showSideQuestBubble);
  dragonButton?.addEventListener('focus', showSideQuestBubble);
  dragonButton?.addEventListener('click', showSideQuestBubble);

  galleryBack?.addEventListener('click', closeGalleryView);
  galleryAll?.addEventListener('click', showGalleryGrid);
  galleryZoom?.addEventListener('click', () => {
    galleryZoomed = !galleryZoomed;
    renderGalleryPreview();
  });
  galleryPrev?.addEventListener('click', () => moveGallery(-1));
  galleryNext?.addEventListener('click', () => moveGallery(1));

  sideQuestBubble?.addEventListener('click', () => {
    closeGalleryView();
    renderQuestCards();
    questModal.hidden = false;
  });

  document.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', () => {
      closeGalleryView();
      document.querySelector(`#${button.dataset.close}`).hidden = true;
    });
  });
  document.querySelectorAll('.quest-modal').forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        closeGalleryView();
        modal.hidden = true;
      }
    });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !galleryView.hidden) closeGalleryView();
    else if (event.key === 'Escape') questModal.hidden = true;
    if (galleryView.hidden) return;
    if (event.key === 'ArrowLeft') moveGallery(-1);
    if (event.key === 'ArrowRight') moveGallery(1);
  });
};
