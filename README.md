# 📖 Bionic Reader

> A browser extension that transforms any webpage into a faster, easier-to-read experience by **bolding the first letters of each word** — inspired by bionic reading techniques.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Manifest](https://img.shields.io/badge/manifest-v3-orange)

---

## ✨ Features

- 🎯 **One-click activation** on any webpage
- 🎚️ **Adjustable bold intensity** (20% – 80%)
- 🌗 **Adjustable opacity** for the rest of the word
- 🔄 **Live updates** — works on dynamically loaded content (Twitter, Reddit, etc.)
- 💾 **Saves your preferences** automatically
- 🌍 **Unicode-friendly** — works with accents and special characters (French, Spanish, German…)
- 🛡️ **Privacy-first** — no data collection, no tracking, 100% local

---

## 📸 Preview

> *Add a screenshot here once you have one!*  
> Example: `![Demo](docs/demo.png)`

**Before:**
> The quick brown fox jumps over the lazy dog.

**After:**
> **Th**e **qui**ck **bro**wn **f**ox **jum**ps **ov**er **th**e **la**zy **d**og.

---

## 🚀 Installation

### Option 1 — Manual install (current method)

Since this extension isn't yet on the Chrome Web Store, you'll need to install it in developer mode. It only takes 2 minutes!

#### On Chrome / Brave / Edge

1. **Download** this repository:
   - Click the green **`Code`** button → **Download ZIP**
   - Or clone it: `git clone https://github.com/Hya5th/bionic-reader.git`
2. **Unzip** the file (double-click on Mac, right-click → Extract on Windows)
3. Open your browser and go to `chrome://extensions/`
4. Enable **Developer mode** (top-right toggle)
5. Click **Load unpacked** and select the unzipped `bionic-reader` folder
6. 🎉 Done! Pin the extension to your toolbar via the 🧩 icon

#### On Firefox

1. Download and unzip the repository (same as above)
2. Go to `about:debugging#/runtime/this-firefox`
3. Click **Load Temporary Add-on**
4. Select the `manifest.json` file inside the folder

> ⚠️ On Firefox, the extension will be removed when you close the browser (temporary add-on limitation).

---

## 🎮 Usage

1. Click the **📖 Bionic Reader** icon in your toolbar
2. Toggle **"Enable on this page"**
3. Adjust the sliders to your liking:
   - **Bold intensity** — how many letters get bolded per word
   - **Opacity** — how faded the rest of the word looks
4. Click **Apply** to refresh the formatting
5. If nothing happens, refresh the page (`Cmd+R` / `Ctrl+R`)

---

## 🧠 How it works

Bionic reading is a method that highlights the most important parts of words (typically the first few letters) so your brain can recognize them faster, allowing your eyes to skim through text more efficiently while maintaining comprehension.

This extension:
1. Walks through all text nodes on the page
2. For each word, bolds the first ~50% of letters (configurable)
3. Reduces the opacity of the remaining letters for visual contrast
4. Uses a `MutationObserver` to handle dynamically loaded content

---

## 🛠️ Tech stack

- **Manifest V3** (latest Chrome extension standard)
- **Vanilla JavaScript** — no dependencies, no frameworks
- **Chrome Storage API** for saving preferences
- **MutationObserver** for dynamic content support

---

## 📁 Project structure

```
bionic-reader/
├── manifest.json       # Extension configuration
├── popup.html          # Toolbar popup UI
├── popup.css           # Popup styling
├── popup.js            # Popup logic
├── content.js          # Page text transformation
├── content.css         # Bold/opacity styling
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 🗺️ Roadmap

- [ ] Publish on Chrome Web Store
- [ ] Keyboard shortcut to toggle on/off (e.g. `Cmd+Shift+B`)
- [ ] Domain whitelist/blacklist
- [ ] "Selection only" mode
- [ ] Custom color themes
- [ ] Firefox AMO release

---

## 🤝 Contributing

Contributions, issues and feature requests are welcome!  
Feel free to open an [issue](https://github.com/Hya5th/bionic-reader/issues) or submit a pull request.

---

## 🔒 Privacy

This extension does **not** collect, store, or transmit any personal data.  
All preferences are stored locally via `chrome.storage.sync`.  
No analytics, no tracking, no external requests.

---

## ⚖️ Disclaimer

This project is **inspired by** bionic reading techniques but is **not affiliated with** Bionic Reading® AG. It is an independent, open-source implementation for personal and educational use.

---

## 📜 License

[MIT](LICENSE) © 2025 [Hya5th]

---

## 💛 Acknowledgments

Originally built as a gift for someone special. Sharing it now in case it helps others read faster too. ✨
