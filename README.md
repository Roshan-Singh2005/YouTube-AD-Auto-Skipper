# YouTube Auto Ad Skipper (Trusted Click)

![Version](https://img.shields.io/badge/version-2.0-blue.svg)
![Manifest](https://img.shields.io/badge/Manifest-V3-green.svg)
![Compatibility](https://img.shields.io/badge/browsers-Chromium--based-orange.svg)
![License](https://img.shields.io/badge/license-MIT-lightgrey.svg)

A lightweight, Manifest V3 browser extension that automatically detects and clicks YouTube's **Skip Ad** button using genuine, browser-trusted pointer events—without hijacking your mouse cursor or slowing down your browser.

---

## Download

Download the latest packaged release directly from our dedicated responsive website:

**[Download YouTube Auto Ad Skipper](https://youtube-auto-ad-skipper.vercel.app)** *(Works on desktop and mobile—transfer or unzip directly on your computer)*

> **Note:** After downloading the `.zip` file from the website, **extract/unzip it** to a permanent folder on your computer (for example, `Documents/yt-auto-skipper`). Do not delete this folder after installing, as your browser reads the extension directly from it.

---

## Why This Extension Works (The `isTrusted` Solution)

Standard ad-skipper scripts use JavaScript's `element.click()`. Modern YouTube ignores these synthetic clicks because their `event.isTrusted` property is `false`.

**YouTube Auto Ad Skipper** solves this using the **Chrome DevTools Protocol (CDP)** via the `chrome.debugger` API:
1. **`content.js`** monitors the YouTube DOM and verifies that the Skip button is genuinely rendered, visible, and enabled.
2. It calculates the exact center `(x, y)` coordinates of the button and sends them to the background service worker.
3. **`background.js`** attaches the debugger to that tab, dispatches real `mouseMoved`, `mousePressed`, and `mouseReleased` events (`isTrusted: true`), and immediately detaches.

---

## Key Features

- **Genuine Trusted Clicks:** Bypasses YouTube's synthetic-click filter using CDP `Input.dispatchMouseEvent`.
- **Hybrid Detection:** Combines a real-time `MutationObserver` with a lightweight `500ms` fallback check so no skip button is missed.
- **Smart Visibility & State Checks:** Ignores hidden, zero-size, or disabled buttons (`disabled` / `aria-disabled="true"`).
- **Double-Click Protection:** Built-in `clickInFlight` lock and `2000ms` cooldown prevent duplicate clicks.
- **Zero Cursor Interference:** Moves and clicks virtually inside the tab without touching your actual OS mouse pointer.
- **100% Local & Private:** Runs only on `*://*.youtube.com/*` with zero analytics, tracking, or external servers.

---

## Project Structure

```text
yt-auto-skipper/
├── manifest.json     # Extension configuration (Manifest V3 & debugger permission)
├── background.js     # Service worker handling chrome.debugger trusted clicks
└── content.js        # YouTube DOM watcher, visibility validator & coordinate sender
```

---

## Browser Compatibility

Because this extension uses Chrome's Manifest V3 `chrome.debugger` API, it works on **all Chromium-based desktop browsers**:

| Browser | Supported | Extensions Page URL |
| :--- | :---: | :--- |
| **Google Chrome** | Yes | `chrome://extensions/` |
| **Microsoft Edge** | Yes | `edge://extensions/` |
| **Brave Browser** | Yes | `brave://extensions/` |
| **Opera / Opera GX** | Yes | `opera://extensions/` |
| **Vivaldi** | Yes | `vivaldi://extensions/` |
| **Arc Browser** | Yes | `arc://extensions/` |
| **Mozilla Firefox** | No | *Uses WebExtensions API (no `chrome.debugger` / CDP)* |
| **Apple Safari** | No | *Requires Xcode Safari Web Extension wrapper* |

---

## Installation & Setup Guide

### Step 0: Download & Extract
1. Download the extension archive from the [official website](https://your-website-url.com) (or clone this repository).
2. Extract the `.zip` file so you have a folder containing `manifest.json`, `background.js`, and `content.js`.

---

### Google Chrome
1. Open Chrome and go to `chrome://extensions/` in the address bar.
2. Toggle **Developer mode** ON (top-right corner).
3. Click **Load unpacked** (top-left corner).
4. Select the extracted `yt-auto-skipper` folder.
5. Refresh any open YouTube tabs.

---

### Microsoft Edge
1. Open Edge and go to `edge://extensions/` in the address bar.
2. Toggle **Developer mode** ON (left sidebar, bottom).
3. Click **Load unpacked** (top bar).
4. Select the extracted `yt-auto-skipper` folder.
5. Refresh any open YouTube tabs.

---

### Brave Browser
1. Open Brave and go to `brave://extensions/` in the address bar.
2. Toggle **Developer mode** ON (top-right corner).
3. Click **Load unpacked** (top-left corner).
4. Select the extracted `yt-auto-skipper` folder.
5. Refresh any open YouTube tabs.

---

### Opera & Opera GX
1. Open Opera / Opera GX and go to `opera://extensions/` in the address bar.
2. Toggle **Developer mode** ON (top-right corner).
3. Click **Load unpacked** (top-left corner).
4. Select the extracted `yt-auto-skipper` folder.
5. Refresh any open YouTube tabs.

---

### Vivaldi
1. Open Vivaldi and go to `vivaldi://extensions/` in the address bar.
2. Toggle **Developer mode** ON (top-right corner).
3. Click **Load unpacked** (top-left corner).
4. Select the extracted `yt-auto-skipper` folder.
5. Refresh any open YouTube tabs.

---

### Arc Browser
1. Open Arc and navigate to `arc://extensions/` (or `chrome://extensions/`).
2. Toggle **Developer mode** ON (top-right corner).
3. Click **Load unpacked** (top-left corner).
4. Select the extracted `yt-auto-skipper` folder.
5. Refresh any open YouTube tabs.

---

## Architecture & Execution Flow

```text
YouTube Tab (*://*[.youtube.com/](https://.youtube.com/)*)
       │
       ▼
content.js (MutationObserver + 500ms interval)
       │  1. Matches skip button selectors
       │  2. Verifies button is enabled & visibly rendered
       │  3. Computes center (x, y) via getBoundingClientRect()
       │  4. Sends { type: "TRUSTED_CLICK", x, y }
       ▼
background.js (MV3 Service Worker)
       │  1. chrome.debugger.attach(tabId, "1.3")
       │  2. Input.dispatchMouseEvent -> mouseMoved
       │  3. Input.dispatchMouseEvent -> mousePressed (left)
       │  4. Input.dispatchMouseEvent -> mouseReleased (left)
       │  5. chrome.debugger.detach(tabId) in finally block
       ▼
YouTube registers a trusted click (isTrusted === true) ──► Ad Skips!
```

---

## Known Behaviour & Permissions

- **Brief Debugging Banner:** When an ad is skipped, Chromium browsers briefly show a yellow bar at the top saying *"YouTube Auto Ad Skipper (Trusted Click) started debugging this browser."* This is a built-in browser security indicator for the `debugger` permission. The extension detaches immediately after the click, so the bar disappears within a split second.
- **Why `debugger` permission?** It is strictly required to dispatch `isTrusted: true` pointer events. The extension never reads your browsing history, cookies, or data outside YouTube.

---

## Troubleshooting

- **Ad isn't skipping:** Open DevTools (`F12`) on YouTube and check the **Console** tab.
  - If you see `[YT Auto Skipper] Pointer click sent...`, the click fired properly.
  - If you see `[YT Auto Skipper] Pointer click failed; will retry`, check whether Chrome DevTools is currently open and interfering, or reload the extension from your browser's extensions page.
- **Extension disappeared after restarting browser:** Make sure you did not delete or move the unzipped `yt-auto-skipper` folder after clicking **Load unpacked**.

---

## License

This project is open-source and available under the [MIT License](LICENSE).
