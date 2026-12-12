try {
  window.SiteInitMode();
} catch (error) {
  console.error('Optional mode effects failed to initialize.', error);
}

try {
  window.SiteInitConstellation();
} catch (error) {
  console.error('Optional constellation effects failed to initialize.', error);
}

try {
  window.SiteInitNavigation();
} catch (error) {
  console.error('Navigation failed to initialize.', error);
}

try {
  window.SiteInitGallery();
} catch (error) {
  console.error('Gallery failed to initialize.', error);
}
