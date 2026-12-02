document.getElementById("pick-btn").addEventListener("click", function () {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    var tab = tabs[0];
    if (!tab || !tab.id) return;

    chrome.tabs.sendMessage(tab.id, { type: "DKM_START_PICKER" }, function () {
      // chrome.runtime.lastError is expected on pages the content script
      // can't run on (e.g. chrome:// pages); nothing to do about it here.
      void chrome.runtime.lastError;
      window.close();
    });
  });
});
