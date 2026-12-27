// Lightweight navigation helper: direct document navigation frees previous page DOM, timers, and memory immediately.
(function initializeInternalRouter() {
    const APP_PAGE = /\/pages\/[^/]+\.html$/i;
    const isAppPage = (url) => url.origin === window.location.origin && APP_PAGE.test(url.pathname);

    function navigateDirect(rawUrl) {
        try {
            const url = rawUrl instanceof URL ? rawUrl : new URL(rawUrl, window.location.href);
            if (!isAppPage(url)) return false;
            window.location.href = url.href;
            return true;
        } catch (_err) {
            return false;
        }
    }

    window.__gymSpaNavigate = navigateDirect;
})();
