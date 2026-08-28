const STORAGE_KEYS = ["hideHomeFeed", "hideSubredditFeed", "hideLeftSidebar", "hideRightSidebar"];
const toggles = {};

STORAGE_KEYS.forEach(key => {
    toggles[key] = document.getElementById(key);
});

document.addEventListener("DOMContentLoaded", () => {
    chrome.storage.local.get(STORAGE_KEYS, (data) => {
        STORAGE_KEYS.forEach(key => {
            if (toggles[key]) {
                toggles[key].checked = data[key] || false;
            }
        });
    });
});

const saveSettings = () => {
    const settings = {};
    STORAGE_KEYS.forEach(key => {
        if (toggles[key]) {
            settings[key] = toggles[key].checked;
        }
    });
    chrome.storage.local.set(settings);
};

STORAGE_KEYS.forEach(key => {
    if (toggles[key]) {
        toggles[key].addEventListener('change', saveSettings);
    }
});