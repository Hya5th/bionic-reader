(() => {
  let isActive = false;
  let settings = { intensity: 50, opacity: 60 };
  let observer = null;
  let pendingNodes = new Set();
  let debounceTimer = null;

  // Sélecteurs à ignorer
  const SKIP_TAGS = new Set([
    'SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'CODE', 'PRE',
    'TEXTAREA', 'INPUT', 'SELECT', 'BUTTON', 'SVG', 'CANVAS', 'MATH'
  ]);

  /**
   * Calcule combien de lettres mettre en gras
   */
  function boldLength(word, intensityPct) {
    const len = word.length;
    if (len <= 1) return 1;
    if (len <= 3) return 1;
    if (len <= 5) return 2;
    if (len <= 9) return Math.max(2, Math.round(len * intensityPct / 100));
    return Math.max(3, Math.round(len * intensityPct / 100));
  }

  /**
   * Transforme un texte en HTML bionic
   */
  function bionicText(text) {
    return text.replace(/(\p{L}+)/gu, (word) => {
      const n = boldLength(word, settings.intensity);
      const bold = word.slice(0, n);
      const rest = word.slice(n);
      return `<b class="bionic-bold">${bold}</b><span class="bionic-rest">${rest}</span>`;
    });
  }

  /**
   * Vérifie si un nœud doit être ignoré
   */
  function shouldSkip(node) {
    if (!node) return true;
    if (node.nodeType !== Node.ELEMENT_NODE) return false;
    if (SKIP_TAGS.has(node.tagName)) return true;
    if (node.classList && (
      node.classList.contains('bionic-processed') ||
      node.classList.contains('bionic-bold') ||
      node.classList.contains('bionic-rest')
    )) return true;
    if (node.isContentEditable) return true;
    if (node.closest && node.closest('[contenteditable="true"]')) return true;
    return false;
  }

  /**
   * Vérifie si un nœud est déjà traité ou enfant d'un nœud traité
   */
  function isAlreadyProcessed(node) {
    let parent = node.parentElement;
    while (parent) {
      if (parent.classList && parent.classList.contains('bionic-processed')) {
        return true;
      }
      parent = parent.parentElement;
    }
    return false;
  }

  function processNode(node) {
    if (!node) return;

    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.nodeValue;
      if (!text || !text.trim() || !/\p{L}/u.test(text)) return;
      if (isAlreadyProcessed(node)) return;
      if (node.parentElement && shouldSkip(node.parentElement)) return;

      const span = document.createElement('span');
      span.className = 'bionic-processed';
      span.innerHTML = bionicText(text);
      span.dataset.originalText = text;
      try {
        node.parentNode.replaceChild(span, node);
      } catch (e) { /* node déjà détaché */ }
      return;
    }

    if (shouldSkip(node)) return;

    const children = Array.from(node.childNodes);
    children.forEach(processNode);
  }

  /**
   * Traite par lots les nœuds en attente (performance)
   */
  function flushPending() {
    if (!isActive || pendingNodes.size === 0) return;
    const nodes = Array.from(pendingNodes);
    pendingNodes.clear();
    nodes.forEach((node) => {
      if (node.isConnected) processNode(node);
    });
  }

  function scheduleFlush() {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(flushPending, 150);
  }

  /**
   * Démarre l'observation des mutations DOM
   */
  function startObserver() {
    if (observer) return;

    observer = new MutationObserver((mutations) => {
      if (!isActive) return;

      for (const mutation of mutations) {
        // Nouveaux nœuds ajoutés
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
              pendingNodes.add(node);
            } else if (node.nodeType === Node.ELEMENT_NODE) {
              if (!shouldSkip(node)) pendingNodes.add(node);
            }
          });
        }
        // Texte modifié dans un nœud existant
        else if (mutation.type === 'characterData') {
          const node = mutation.target;
          if (node.nodeType === Node.TEXT_NODE && !isAlreadyProcessed(node)) {
            pendingNodes.add(node);
          }
        }
      }

      if (pendingNodes.size > 0) scheduleFlush();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  function stopObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    pendingNodes.clear();
  }

  function apply() {
    if (isActive) restore();
    document.documentElement.style.setProperty('--bionic-opacity', settings.opacity / 100);
    isActive = true;
    processNode(document.body);
    startObserver();
  }

  function restore() {
    stopObserver();
    isActive = false;
    document.querySelectorAll('.bionic-processed').forEach((el) => {
      const original = el.dataset.originalText ?? el.textContent;
      try {
        el.parentNode.replaceChild(document.createTextNode(original), el);
      } catch (e) { /* déjà détaché */ }
    });
  }

  // Messages depuis le popup
  chrome.runtime.onMessage.addListener((msg) => {
    settings.intensity = msg.intensity ?? settings.intensity;
    settings.opacity = msg.opacity ?? settings.opacity;
    if (msg.action === 'enable') apply();
    else if (msg.action === 'disable') restore();
  });

  // Auto-activation
  chrome.storage.sync.get(['enabled', 'intensity', 'opacity'], (data) => {
    settings.intensity = data.intensity ?? 50;
    settings.opacity = data.opacity ?? 60;
    if (data.enabled) apply();
  });

  // Nettoyage avant déchargement de la page
  window.addEventListener('beforeunload', stopObserver);
})();
