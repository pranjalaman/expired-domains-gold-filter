# 🏆 ExpiredDomains Gold Filter

A free Chrome extension that automatically scans [ExpiredDomains.net](https://www.expireddomains.net) search results, highlights high-quality expired domains, and helps you find SEO-worthy domains in seconds instead of hours.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue?logo=googlechrome)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow)
![Free](https://img.shields.io/badge/Price-Free-brightgreen)

---

## 🎯 What It Does

ExpiredDomains.net lists thousands of expired domains — but finding the good ones manually is slow and painful. This extension:

- 🏆 Highlights **gold** domains that meet your quality criteria (TF, CF, BL, RD)
- ✅ Highlights **good** domains that are close to your criteria
- 🔇 Dims **skip** rows that don't qualify
- 🔄 **Auto-rotates** through multiple keywords and pages automatically
- 📥 **Exports** results to CSV or clipboard
- 🔊 **Plays a sound** when a gold domain is found

---

## 📸 Preview

> Panel appears on the right side of ExpiredDomains.net search results.
> Gold domains are highlighted in yellow, good domains in green.

---

## ⚙️ Features

| Feature | Description |
|---|---|
| Smart Scoring | Weighted score using TF, CF, BL, RD, domain age and length |
| Custom Keywords | Add/remove keywords via the panel UI |
| TLD Filter | Restrict results to specific TLDs (.com, .net, .tn, etc.) |
| Auto-Rotate | Scans all pages of every keyword automatically |
| Gold List | Paginated list of all gold domains found this session |
| CSV Export | Download all gold domains with metrics |
| Clipboard Copy | Copy all gold domain names in one click |
| Debug Logs | Export a JSON log of all events for debugging |
| Persistent Criteria | Your settings are saved across page navigations |
| Sound Alert | Audio notification when a gold domain is found |

---

## 🚀 Installation (Chrome — Developer Mode)

> The extension is not yet on the Chrome Web Store. Install manually:

1. Download or clone this repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/expired-domains-gold-filter.git
   ```

2. Open Chrome and go to:
   ```
   chrome://extensions
   ```

3. Enable **Developer mode** (top right toggle)

4. Click **"Load unpacked"**

5. Select the folder you cloned/downloaded

6. Go to [ExpiredDomains.net](https://www.expireddomains.net/domain-name-search/) — the panel will appear automatically

---

## 🛠️ How to Use

### Manual Scan
1. Search for a keyword on ExpiredDomains.net
2. The extension auto-scans on page load
3. Or click **🔍 Scan Page** to trigger manually

### Auto-Rotate
1. Add your keywords using the **+KW** button
2. Click **▶ Start** — the extension will automatically:
   - Scan the current page
   - Navigate to the next page
   - Move to the next keyword when pages are exhausted
3. Click **⏹ Stop** at any time

### Quality Criteria
Adjust these in the panel to control what qualifies as gold:

| Setting | Default | Description |
|---|---|---|
| Min TF | 10 | Minimum Majestic Trust Flow |
| Min CF | 10 | Minimum Majestic Citation Flow |
| Min BL | 10 | Minimum Backlinks |
| Min RD | 3 | Minimum Referring Domains |
| Max Len | 20 | Maximum domain name length |
| No Hyphens | ✅ | Reject hyphenated domains |
| No Numbers | ❌ | Allow domains with numbers |
| Max Pages | 30 | Max pages to scan per keyword |

### TLD Filter
- All TLDs are allowed by default (no filter)
- Check specific TLDs to restrict results to those only
- Leave all unchecked = accept all TLDs

---

## ⚠️ Important — Avoid Getting Banned

> **Read this before using Auto-Rotate.**

This extension navigates pages automatically. If used too aggressively, **ExpiredDomains.net may temporarily block your IP or account.**

**Safe usage tips:**

- ✅ Use **reasonable scan delays** (default: 3.5 seconds per page — do not lower this)
- ✅ **Don't run Auto-Rotate 24/7** — use it in sessions of 30–60 minutes max
- ✅ Set **Max Pages** to 10–20 per keyword (not unlimited)
- ✅ Use a **logged-in account** on ExpiredDomains.net — logged-in traffic looks more human
- ❌ Don't scan the same keyword repeatedly back-to-back
- ❌ Don't use this on a VPN with a shared IP — flagged IPs get banned faster

> The developer is **not responsible** for any account bans or IP blocks. Use at your own risk and always respect the site's Terms of Service.

---

## 🧱 Extension Structure

```
expired-domains-gold-filter/
├── manifest.json       # Chrome Extension Manifest V3
├── content.js          # Main logic — scanning, panel, auto-rotate
├── content.css         # Panel styles and table highlights
├── background.js       # Service worker — audio relay
├── offscreen.js        # Web Audio API for gold sound
├── offscreen.html      # Offscreen document for audio
└── icons/              # Extension icons
```

---

## 🔧 Configuration (Advanced)

You can edit `content.js` to change:

```js
const SCAN_DELAY_MS = 3500;   // Delay before scanning a page (ms)
const NEXT_PAGE_MS  = 1500;   // Delay before going to next page (ms)
const NEXT_KW_MS    = 1200;   // Delay before next keyword (ms)
const MAX_RETRIES   = 6;      // Retries if table not found
```

> ⚠️ Lowering these delays increases ban risk.

---

## 🤝 Contributing

Pull requests are welcome! Ideas for improvement:

- [ ] Chrome Web Store listing
- [ ] Firefox / Edge support
- [ ] Airtable / Google Sheets export
- [ ] Domain availability check (WHOIS integration)
- [ ] Persistent storage across tab sessions
- [ ] Dark/Light theme toggle

---

## 📄 License

MIT License — free to use, modify, and distribute.  
See [LICENSE](./LICENSE) for full text.

---

## 👨‍💻 Authors

Built with ❤️ by:

- **Baha** — [@bahaeddinmselmi](https://github.com/bahaeddinmselmi)
- **Avoiptv** — [@Avoiptv](https://github.com/Avoiptv)

Star ⭐ the repo if you find it useful!

---

## ☕ Support Us

If this extension saved you time and helped you find great domains, consider buying us a coffee!  
We built this for free — any support keeps us motivated to add more features. 🙏

**USDT (TRC20 / TRON Network)**

```
TTQFyGT1eTawE4BW3pCvPaxC5oW7jRqLuK
```

> ⚠️ Send **USDT only** on the **TRON (TRC20)** network. Sending other coins or using a different network will result in permanent loss.

---

## ⚖️ Disclaimer

This extension is an independent project and is **not affiliated with ExpiredDomains.net**.  
Always comply with the website's Terms of Service when using automation tools.
