document.addEventListener('DOMContentLoaded', () => {
  const radioActive = document.getElementById('radio-active');
  const radioInactive = document.getElementById('radio-inactive');
  const statusMsg = document.getElementById('status-msg');

  // Load current state
  chrome.storage.local.get(['extensionActivated'], (res) => {
    if (res.extensionActivated === false) {
      radioInactive.checked = true;
    } else {
      radioActive.checked = true; // Default is active
    }
  });

  function updateState(isActive) {
    chrome.storage.local.set({ extensionActivated: isActive }, () => {
      statusMsg.textContent = 'Saved! Reload page to apply.';
      setTimeout(() => {
        statusMsg.textContent = '';
      }, 2000);
    });
  }

  radioActive.addEventListener('change', (e) => {
    if (e.target.checked) updateState(true);
  });

  radioInactive.addEventListener('change', (e) => {
    if (e.target.checked) updateState(false);
  });
});
