// Keep GymOS workspace pages alive and switch between them without a document reload.
(function initializeInternalRouter() {
    const APP_PAGE = /\/pages\/[^/]+\.html$/i;
    const isAppPage = (url) => url.origin === window.location.origin && APP_PAGE.test(url.pathname);
    const routeKey = (url) => `${url.pathname}${url.search}`;

    function interceptPageLinks(onNavigate) {
        document.addEventListener("click", (event) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const anchor = event.target.closest("a[href]");
            if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;
            let url;
            try { url = new URL(anchor.href, window.location.href); } catch (_error) { return; }
            if (!isAppPage(url)) return;
            event.preventDefault();
            onNavigate(url);
        }, true);
    }

    // A page running in a kept-alive frame delegates workspace links to the app's own SPA router.
    let isChildSpaFrame = false;
    try {
        isChildSpaFrame = window.parent !== window && typeof window.parent.__gymSpaNavigate === "function";
    } catch (_err) {
        isChildSpaFrame = false;
    }

    if (isChildSpaFrame) {
        interceptPageLinks((url) => {
            window.parent.__gymSpaNavigate(url.href);
        });
        return;
    }

    function initializeTopRouter() {
    if (!document.getElementById("app-sidebar")) return;

    const initialUrl = new URL(window.location.href);
    const initialKey = routeKey(initialUrl);
    const initialTitle = document.title;
    const frameByRoute = new Map();
    const style = document.createElement("style");
    style.textContent = `
        body.gym-spa-active > :not(#gymos-spa-host) { visibility: hidden !important; }
        #gymos-spa-host { position: fixed; inset: 0; z-index: 1000; display: none; background: var(--bg-main, #101211); }
        #gymos-spa-host.is-active { display: block; }
        #gymos-spa-host iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; background: var(--bg-main, #101211); }
        #gymos-spa-host iframe[hidden] { display: none; }
    `;
    document.head.appendChild(style);

    const host = document.createElement("div");
    host.id = "gymos-spa-host";
    host.setAttribute("aria-label", "GymOS workspace pages");
    document.body.appendChild(host);

    let activeFrame = null;
    let routeSerial = 0;

    function setDocMediaActive(doc, active) {
        if (!doc) return;
        try {
            doc.querySelectorAll("video.brand-motion").forEach((vid) => {
                if (active) {
                    if (vid.paused && !vid.ended) vid.play().catch(() => {});
                } else if (!vid.paused) {
                    vid.pause();
                }
            });
            doc.dispatchEvent(new CustomEvent(active ? "gym:pageactivated" : "gym:pagedeactivated"));
        } catch (_err) {
            // Ignore cross-frame access issues
        }
    }

    function showRoot() {
        activeFrame = null;
        host.classList.remove("is-active");
        host.querySelectorAll("iframe").forEach((frame) => {
            if (!frame.hidden) {
                frame.hidden = true;
                setDocMediaActive(frame.contentDocument, false);
            }
        });
        document.body.classList.remove("gym-spa-active");
        document.title = initialTitle;
        setDocMediaActive(document, true);
    }

    function showFrame(url) {
        if (routeKey(url) === initialKey) {
            showRoot();
            return;
        }

        setDocMediaActive(document, false);
        let frame = frameByRoute.get(routeKey(url));
        if (frame) {
            activeFrame = frame;
            host.querySelectorAll("iframe").forEach((item) => {
                const showThis = item === frame;
                if (item.hidden !== !showThis) {
                    item.hidden = !showThis;
                    if (!showThis) setDocMediaActive(item.contentDocument, false);
                }
            });
            frame.hidden = false;
            host.classList.add("is-active");
            document.body.classList.add("gym-spa-active");
            if (url.hash && frame.contentWindow.location.hash !== url.hash) frame.contentWindow.location.hash = url.hash;
            if (frame.contentDocument?.readyState === "complete") document.title = frame.contentDocument.title || initialTitle;
            setDocMediaActive(frame.contentDocument, true);
            return;
        }

        const serial = ++routeSerial;
        frame = document.createElement("iframe");
        frame.title = "GymOS page";
        frame.allow = "camera";
        frame.referrerPolicy = "same-origin";
        frame.dataset.route = routeKey(url);
        frame.hidden = true;
        frame.addEventListener("load", () => {
            if (serial !== routeSerial || activeFrame !== frame) return;
            host.querySelectorAll("iframe").forEach((item) => {
                const showThis = item === frame;
                if (item.hidden !== !showThis) {
                    item.hidden = !showThis;
                    if (!showThis) setDocMediaActive(item.contentDocument, false);
                }
            });
            frame.hidden = false;
            host.classList.add("is-active");
            document.body.classList.add("gym-spa-active");
            document.title = frame.contentDocument?.title || initialTitle;
            setDocMediaActive(frame.contentDocument, true);
        });
        frameByRoute.set(routeKey(url), frame);
        host.appendChild(frame);
        activeFrame = frame;
        frame.src = url.href;
    }

    function navigate(rawUrl, options = {}) {
        const url = rawUrl instanceof URL ? rawUrl : new URL(rawUrl, window.location.href);
        if (!isAppPage(url)) return false;
        if (options.push !== false) {
            const nextState = { ...(history.state || {}), gymSpa: true, route: `${url.pathname}${url.search}${url.hash}` };
            history.pushState(nextState, "", `${url.pathname}${url.search}${url.hash}`);
        }
        showFrame(url);
        return true;
    }

    window.__gymSpaNavigate = (url) => navigate(url);
    interceptPageLinks((url) => navigate(url));

    window.addEventListener("popstate", () => {
        showFrame(new URL(window.location.href));
    });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeTopRouter, { once: true });
    } else {
        initializeTopRouter();
    }
})();
