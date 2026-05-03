const toggle = document.getElementById('toggle');
const intensity = document.getElementById('intensity');
const opacity = document.getElementById('opacity');
const intensityValue = document.getElementById('intensityValue');
const opacityValue = document.getElementById('opacityValue');
const applyBtn = document.getElementById('apply');

// Charge les paramètres sauvegardés
chrome.storage.sync.get(['enabled', 'intensity', 'opacity'], (data) => {
  toggle.checked = data.enabled ?? false;
  intensity.value = data.intensity ?? 50;
  opacity.value = data.opacity ?? 60;
  intensityValue.textContent = intensity.value;
  opacityValue.textContent = opacity.value;
});

// Mise à jour de l'affichage des sliders en temps réel
intensity.addEventListener('input', () => {
  intensityValue.textContent = intensity.value;
});
opacity.addEventListener('input', () => {
  opacityValue.textContent = opacity.value;
});

// Sauvegarde + envoi au content script
async function sendToContent(action) {
  const settings = {
    enabled: toggle.checked,
    intensity: parseInt(intensity.value, 10),
    opacity: parseInt(opacity.value, 10)
  };

  // Sauvegarde
  await chrome.storage.sync.set(settings);

  // Envoie le message à l'onglet actif
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  try {
    await chrome.tabs.sendMessage(tab.id, {
      action,
      intensity: settings.intensity,
      opacity: settings.opacity
    });
  } catch (e) {
    // Si le content script n'est pas encore injecté (page ouverte avant install)
    // on l'injecte manuellement
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });
      await chrome.scripting.insertCSS({
        target: { tabId: tab.id },
        files: ['content.css']
      });
      // Réessaie après injection
      await chrome.tabs.sendMessage(tab.id, {
        action,
        intensity: settings.intensity,
        opacity: settings.opacity
      });
    } catch (err) {
      console.warn('Bionic Reader : impossible d\'injecter sur cette page', err);
    }
  }
}

// Toggle on/off
toggle.addEventListener('change', () => {
  sendToContent(toggle.checked ? 'enable' : 'disable');
});

// Bouton appliquer (recalcule avec les nouveaux paramètres)
applyBtn.addEventListener('click', () => {
  if (toggle.checked) {
    // On désactive puis réactive pour forcer un re-render avec les nouveaux paramètres
    sendToContent('enable');
  } else {
    sendToContent('disable');
  }
});
