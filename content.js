const SKIP_BUTTON_SELECTORS = [
  '.ytp-skip-ad-button',
  '.ytp-ad-skip-button',
  '.ytp-ad-skip-button-modern',
  '.ytp-ad-skip-button-slot button'
];

let lastClickTime = 0;
let clickInFlight = false;

function checkAndSkipAd() {
  const now = Date.now();
  if (clickInFlight || now - lastClickTime < 2000) return;

  for (const selector of SKIP_BUTTON_SELECTORS) {
    const skipButton = document.querySelector(selector);
    if (!skipButton || skipButton.disabled || skipButton.getAttribute('aria-disabled') === 'true') continue;

    const rect = skipButton.getBoundingClientRect();
    const style = window.getComputedStyle(skipButton);
    if (rect.width <= 0 || rect.height <= 0 || style.visibility === 'hidden' || style.display === 'none') continue;

    lastClickTime = now;
    clickInFlight = true;
    chrome.runtime.sendMessage({
      type: 'TRUSTED_CLICK',
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    }, (response) => {
      clickInFlight = false;
      if (chrome.runtime.lastError || !response?.success) {
        console.warn('[YT Auto Skipper] Pointer click failed; will retry', chrome.runtime.lastError?.message || response?.error);
        return;
      }

      console.log('[YT Auto Skipper] Pointer click sent to the visible Skip Ad button');
    });
    return;
  }
}

const observer = new MutationObserver(checkAndSkipAd);

if (document.body) {
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'class', 'disabled', 'aria-disabled']
  });
}

setInterval(checkAndSkipAd, 500);