// Keep task data in the side panel, not in the restartable service worker.
// Open the Chrome side panel from the toolbar click, with a popup fallback for
// Chromium-based browsers that expose the action API but not the side panel API.
chrome.action?.onClicked?.addListener(async (tab) => {
  if (Number.isSafeInteger(tab.windowId) && chrome.sidePanel?.open) {
    try {
      await chrome.sidePanel.open({ windowId: tab.windowId });
      return;
    } catch {
      // Fall back to the extension page in a small popup window.
    }
  }

  try {
    await chrome.windows.create({
      url: chrome.runtime.getURL("panel.html"),
      type: "popup",
      width: 440,
      height: 820,
    });
  } catch {
    // Unsupported browser state; the toolbar action remains safe to retry.
  }
});
