// background.js — MV3 service worker
// Manages offscreen document for audio + relays sound messages

chrome.runtime.onInstalled.addListener(() => {
  console.log('[EDF] ExpiredDomains Gold Filter v2 installed.');
});

// ── Listen for sound requests from content scripts ──────────
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'PLAY_GOLD_SOUND') {
    triggerGoldSound(msg.count || 1);
    sendResponse({ ok: true });
    return true;
  }
});

async function triggerGoldSound(count) {
  try {
    await ensureOffscreenDocument();
    // Relay to offscreen document
    await chrome.runtime.sendMessage({
      type   : 'PLAY_GOLD_SOUND',
      target : 'offscreen',
      count  : count,
    });
  } catch (e) {
    // offscreen message relay can throw if doc just closed — ignore
    console.warn('[EDF BG] Sound relay error:', e.message);
  }
}

async function ensureOffscreenDocument() {
  const OFFSCREEN_URL = chrome.runtime.getURL('offscreen.html');

  // Chrome 116+ supports getContexts
  if (chrome.offscreen.getContexts) {
    const contexts = await chrome.offscreen.getContexts();
    if (contexts.some(c => c.documentUrl === OFFSCREEN_URL)) return;
  }

  // Create it (will throw if already exists on older Chrome — that's fine)
  try {
    await chrome.offscreen.createDocument({
      url        : 'offscreen.html',
      reasons    : [chrome.offscreen.Reason.AUDIO_PLAYBACK],
      justification: 'Play gold domain notification sound (Shopify cha-ching)',
    });
  } catch (e) {
    // Already exists — fine
  }
}
