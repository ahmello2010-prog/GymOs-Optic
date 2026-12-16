// Keep live pages readable while real workspace data is loading.
(function initializeLivePageGate() {
    if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) return;

    const root = document.documentElement;
    root.classList.add("gym-live-pending");
    root.classList.add("gym-live-scrubbing");

    const style = document.createElement("style");
    style.textContent = `
        html.gym-live-scrubbing .main-content .stat-card,
        html.gym-live-scrubbing .main-content table,
        html.gym-live-scrubbing .main-content .profile-meta-grid,
        html.gym-live-scrubbing .main-content .two-col-grid { visibility: hidden; }
        #gymos-live-status { position: fixed; top: 14px; inset-inline-end: 18px; z-index: 10000; display: flex; align-items: center; gap: 9px; max-width: min(390px, calc(100vw - 28px)); padding: 10px 14px; border: 1px solid #343635; border-radius: 12px; background: #171a18; color: #f5f5f5; box-shadow: 0 8px 28px #0005; font: 14px/1.4 system-ui, sans-serif; direction: inherit; }
        #gymos-live-status[hidden] { display: none; }
        #gymos-live-status .status-spinner { width: 16px; height: 16px; flex: 0 0 16px; border: 2px solid #3c403d; border-top-color: #39c98a; border-radius: 50%; animation: gymos-spin .8s linear infinite; }
        #gymos-live-status[data-state="error"] .status-spinner { display: none; }
        #gymos-live-status button { border: 0; padding: 4px 8px; border-radius: 7px; background: #087a50; color: white; font: inherit; font-weight: 700; cursor: pointer; }
        @keyframes gymos-spin { to { transform: rotate(360deg); } }
    `;
    document.head.appendChild(style);

    let status;
    let activeRequests = 0;
    let failed = null;
    let revealTimer = null;
    let finished = false;

    function sanitizeFixtureContent() {
        document.querySelectorAll(".main-content .stat-card .stat-value").forEach((node) => {
            node.textContent = "—";
        });
        document.querySelectorAll(".main-content .stat-card .stat-sub").forEach((node) => {
            node.textContent = "—";
        });
        document.querySelectorAll(".main-content table").forEach((table) => {
            let body = table.tBodies[0];
            if (!body) body = table.createTBody();
            const columns = Math.max(1, table.querySelectorAll("thead th").length || 1);
            body.innerHTML = `<tr><td colspan="${columns}" style="text-align:center;color:var(--text-muted)">—</td></tr>`;
        });

        const profileDefaults = {
            "prof-title-name": "Member profile",
            "prof-card-name": "Member",
            "prof-initials": "—",
            "prof-sub-info": "—",
            "prof-phone": "—",
            "prof-email": "—",
            "prof-emergency": "—",
            "prof-notes": "—",
            "prof-last-visit": "—",
            "prof-current-plan": "—",
        };
        Object.entries(profileDefaults).forEach(([id, value]) => {
            const node = document.getElementById(id);
            if (node) node.textContent = value;
        });
        const greeting = document.querySelector("#view-owner .page-header h1");
        if (greeting && /Ahmed/i.test(greeting.textContent)) greeting.textContent = "Dashboard";
    }

    function ensureStatus() {
        if (status || !document.body) return;
        status = document.createElement("div");
        status.id = "gymos-live-status";
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        status.innerHTML = `<span class="status-spinner" aria-hidden="true"></span><span class="status-message"></span><button type="button" hidden></button>`;
        document.body.appendChild(status);
    }

    function showLoading() {
        ensureStatus();
        if (!status) return;
        const isAr = document.documentElement.lang === "ar";
        status.hidden = false;
        status.dataset.state = "loading";
        status.querySelector(".status-message").textContent = isAr ? "جارٍ تحديث بيانات الجيم…" : "Syncing gym data…";
        status.querySelector("button").hidden = true;
    }

    function showError() {
        ensureStatus();
        if (!status) return;
        const isAr = document.documentElement.lang === "ar";
        status.hidden = false;
        status.dataset.state = "error";
        status.querySelector(".status-message").textContent = isAr
            ? "تعذّر تحديث البيانات. تحقق من الاتصال أو إعداد قاعدة البيانات."
            : "Could not sync data. Check the connection or database setup.";
        const retry = status.querySelector("button");
        retry.hidden = false;
        retry.textContent = isAr ? "إعادة المحاولة" : "Retry";
        retry.onclick = () => window.location.reload();
    }

    function finish() {
        if (finished || activeRequests > 0) return;
        if (failed) {
            showError();
            return;
        }
        finished = true;
        root.classList.remove("gym-live-pending");
        root.classList.remove("gym-live-scrubbing");
        if (status) status.remove();
    }

    document.addEventListener("gym:live-load-start", () => {
        if (finished) return;
        activeRequests++;
        if (revealTimer) clearTimeout(revealTimer);
        showLoading();
    });
    document.addEventListener("gym:live-load-end", (event) => {
        if (finished) return;
        activeRequests = Math.max(0, activeRequests - 1);
        if (event.detail?.error) failed = event.detail.error;
        if (activeRequests === 0) {
            if (failed) showError();
            else revealTimer = setTimeout(finish, 180);
        }
    });

    document.addEventListener("DOMContentLoaded", () => {
        sanitizeFixtureContent();
        root.classList.remove("gym-live-scrubbing");
        showLoading();
    }, { once: true });
    setTimeout(() => {
        if (!finished && !failed) {
            failed = true;
            showError();
        }
    }, 20000);
})();
