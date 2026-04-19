// offscreen.js — runs in extension offscreen document, no autoplay restrictions

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.target === 'offscreen' && msg.type === 'PLAY_GOLD_SOUND') {
    playGoldSound(msg.count || 1);
  }
});

function playGoldSound(count) {
  try {
    const ctx = new AudioContext();

    function tone(freq, startSec, durSec, vol) {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startSec);
      gain.gain.setValueAtTime(0, ctx.currentTime + startSec);
      gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + startSec + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startSec + durSec);
      osc.start(ctx.currentTime + startSec);
      osc.stop(ctx.currentTime + startSec + durSec + 0.05);
    }

    // Shopify cha-ching: rising ding sequence
    tone(1047, 0.00, 0.10, 0.30);  // C6
    tone(1319, 0.08, 0.10, 0.35);  // E6
    tone(1568, 0.16, 0.12, 0.40);  // G6
    tone(2093, 0.26, 0.15, 0.45);  // C7
    tone(2637, 0.36, 0.25, 0.50);  // E7 – big final ring

    // Metallic "clank" noise burst
    const sr      = ctx.sampleRate;
    const bufLen  = Math.floor(sr * 0.08);
    const buf     = ctx.createBuffer(1, bufLen, sr);
    const data    = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1) * 0.2;
    const noise   = ctx.createBufferSource();
    const nGain   = ctx.createGain();
    noise.buffer  = buf;
    noise.connect(nGain);
    nGain.connect(ctx.destination);
    nGain.gain.setValueAtTime(0.25, ctx.currentTime + 0.35);
    nGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.43);
    noise.start(ctx.currentTime + 0.35);
    noise.stop(ctx.currentTime + 0.44);

    // If multiple gold domains found at once, repeat the ding
    if (count > 1) {
      setTimeout(() => playGoldSound(1), 700);
    }

    console.log('[EDF Offscreen] Playing gold sound ✅');
  } catch (e) {
    console.warn('[EDF Offscreen] Audio error:', e);
  }
}
