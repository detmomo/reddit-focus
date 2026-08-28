const STORAGE_KEYS = ["hideHomeFeed", "hideSubredditFeed", "hideLeftSidebar", "hideRightSidebar"];
        
const SELECTORS = {
    homeFeed: "shreddit-feed",
    subredditFeed: "shreddit-feed",
    leftSidebar: "#left-sidebar",
    rightSidebar: "#right-sidebar-contents, #subreddit-right-rail__partial"
};

let currentSettings = {
    hideHomeFeed: false,
    hideSubredditFeed: false,
    hideLeftSidebar: false,
    hideRightSidebar: false
};

const hideElement = (element) => {
    element.classList.remove('reddit-focus-visible');
    element.style.setProperty('display', 'none', 'important');
    element.style.setProperty('visibility', 'hidden', 'important');
    element.style.setProperty('opacity', '0', 'important');
};

const showElement = (element) => {
    element.classList.add('reddit-focus-visible');
    element.style.removeProperty('display');
    element.style.removeProperty('visibility');
    element.style.removeProperty('opacity');
};

const findElements = (selectorString) => {
    const selectors = selectorString.split(',').map(s => s.trim());
    let found = [];
    selectors.forEach(selector => {
        found = found.concat(Array.from(document.querySelectorAll(selector)));
    });
    return found;
};

const applyVisibilitySettings = () => {
    const isSubredditPage = window.location.pathname.startsWith('/r/');

    findElements(SELECTORS.leftSidebar).forEach(el => 
        currentSettings.hideLeftSidebar ? hideElement(el) : showElement(el)
    );
    
    findElements(SELECTORS.rightSidebar).forEach(el => 
        currentSettings.hideRightSidebar ? hideElement(el) : showElement(el)
    );

    findElements(SELECTORS.homeFeed).forEach(el => {
        if (!isSubredditPage && currentSettings.hideHomeFeed) {
            hideElement(el);
        } else if (isSubredditPage && currentSettings.hideSubredditFeed) {
            hideElement(el);
        } else {
            showElement(el);
        }
    });
};

chrome.storage.local.get(STORAGE_KEYS, (data) => {
    STORAGE_KEYS.forEach(key => {
        currentSettings[key] = data[key] === true; 
    });
    applyVisibilitySettings();
});

chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local') {
        Object.keys(changes).forEach(key => {
            if (STORAGE_KEYS.includes(key)) {
                currentSettings[key] = changes[key].newValue === true;
            }
        });
        applyVisibilitySettings();
    }
});

const observer = new MutationObserver(() => applyVisibilitySettings());
observer.observe(document.documentElement, { childList: true, subtree: true });
let currentUrl = window.location.href;
new MutationObserver(() => {
    if (window.location.href !== currentUrl) {
        currentUrl = window.location.href;
        setTimeout(applyVisibilitySettings, 50);
    }
}).observe(document, { subtree: true, childList: true });