/* ============================================================
   Optic GymOS — Isolated Demo Mode Engine
   Keeps all Demo Mode state, accounts, settings, and records
   completely isolated from Normal Mode data and localStorage.
   ============================================================ */
(function () {
    "use strict";

    const MODE_SESSION_KEY = "gymos_active_mode";
    const DEMO_STORE_KEY = "gymos_demo_store_v1";
    const NORMAL_SIGNUP_KEY = "gym_normal_signup_accounts_v1";

    // Synchronize session mode from URL query parameter (?mode=demo or ?mode=normal)
    (function syncModeFromUrl() {
        try {
            const params = new URLSearchParams(window.location.search);
            const mode = params.get("mode");
            if (mode === "demo") {
                sessionStorage.setItem(MODE_SESSION_KEY, "demo");
            } else if (mode === "normal") {
                sessionStorage.removeItem(MODE_SESSION_KEY);
            }
        } catch (_err) {
            // Ignore storage errors in restricted contexts
        }
    })();

    function isDemoMode() {
        try {
            const params = new URLSearchParams(window.location.search);
            const mode = params.get("mode");
            if (mode === "demo") return true;
            if (mode === "normal") return false;
            return sessionStorage.getItem(MODE_SESSION_KEY) === "demo";
        } catch (_err) {
            return false;
        }
    }

    function storageKey(baseKey) {
        return isDemoMode() ? `gymos_demo_${baseKey}` : baseKey;
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function createEmptyStore() {
        return {
            version: 1,
            accounts: [],
            activeAccountId: null,
            workspaces: {}
        };
    }

    function getStore() {
        try {
            const raw = localStorage.getItem(DEMO_STORE_KEY);
            if (!raw) return createEmptyStore();
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== "object") return createEmptyStore();
            return {
                version: 1,
                accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
                activeAccountId: parsed.activeAccountId || null,
                workspaces: parsed.workspaces && typeof parsed.workspaces === "object" ? parsed.workspaces : {}
            };
        } catch (_err) {
            return createEmptyStore();
        }
    }

    function saveStore(store) {
        try {
            localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(store));
        } catch (_err) {
            // Ignore quota errors
        }
    }

    function createEmptyWorkspace(account) {
        const contactList = Array.isArray(account.contactNumbers)
            ? account.contactNumbers
            : [account.phone].filter(Boolean);
        return {
            id: account.id,
            gymName: account.gymName,
            managerName: account.managerName,
            email: account.email,
            phone: account.phone,
            address: account.address,
            contactNumbers: contactList,
            createdAt: account.createdAt,
            ownerId: "OWN-01",
            branches: [
                {
                    id: "BR-1",
                    name: "Branch 1",
                    nameAr: "الفرع 1",
                    address: account.address || "",
                    hours: ""
                }
            ],
            staff: [
                {
                    id: "OWN-01",
                    name: account.managerName,
                    role: "Owner",
                    roleKey: "owner",
                    access: [
                        "Members",
                        "Subscriptions",
                        "Payments",
                        "Check-in",
                        "Attendance",
                        "Renewals",
                        "Reports",
                        "Expenses",
                        "Withdrawals",
                        "Salaries",
                        "Staff & access",
                        "Settings"
                    ],
                    accessLabel: "Everything",
                    status: "Active"
                }
            ],
            members: [],
            leads: [],
            plans: [],
            payments: [],
            balances: [],
            checkins: [],
            attendance: [],
            renewals: [],
            expenses: [],
            withdrawals: [],
            salaries: [],
            approvals: [],
            notifications: [],
            classes: []
        };
    }

    function getActiveAccount() {
        const store = getStore();
        if (!store.activeAccountId) return null;
        return store.accounts.find((acc) => acc.id === store.activeAccountId) || null;
    }

    function getActiveWorkspace() {
        const store = getStore();
        if (!store.activeAccountId) return null;
        const ws = store.workspaces[store.activeAccountId];
        if (!ws) return null;
        return ws;
    }

    function updateActiveWorkspace(mutator) {
        const store = getStore();
        if (!store.activeAccountId || !store.workspaces[store.activeAccountId]) return null;
        const ws = store.workspaces[store.activeAccountId];
        mutator(ws);
        saveStore(store);
        return ws;
    }

    function getDemoRolesMap() {
        const ws = getActiveWorkspace();
        if (!ws || !Array.isArray(ws.staff) || !ws.staff.length) {
            return {
                "OWN-01": {
                    id: "OWN-01",
                    name: "Owner",
                    title: "OWN-01 · Owner",
                    avatar: "O",
                    roleKey: "owner",
                    access: [
                        "Members",
                        "Subscriptions",
                        "Payments",
                        "Check-in",
                        "Attendance",
                        "Renewals",
                        "Reports",
                        "Expenses",
                        "Withdrawals",
                        "Salaries",
                        "Staff & access",
                        "Settings"
                    ]
                }
            };
        }
        const roles = {};
        ws.staff.forEach((st) => {
            const roleLower = String(st.role || "").toLowerCase();
            const roleKey =
                st.roleKey ||
                (st.id === "OWN-01" || roleLower.includes("owner")
                    ? "owner"
                    : roleLower.includes("account")
                      ? "accountant"
                      : roleLower.includes("train") || roleLower.includes("coach")
                        ? "trainer"
                        : "reception");
            const initials = String(st.name || "U")
                .trim()
                .split(/\s+/)
                .filter(Boolean)
                .map((p) => p.charAt(0).toUpperCase())
                .join("")
                .slice(0, 2);
            roles[st.id] = {
                id: st.id,
                name: st.name,
                role: st.role,
                title: `${st.id} · ${st.role}`,
                avatar: initials || "O",
                roleKey,
                access: Array.isArray(st.access) ? st.access.slice() : [],
                sensitiveActions: Array.isArray(st.sensitiveActions) ? st.sensitiveActions.slice() : [],
                status: st.status || "Active"
            };
        });
        return roles;
    }

    function registerDemoWorkspace(payload) {
        const gymName = String(payload.gymName || "").trim();
        const managerName = String(payload.managerName || "").trim();
        const email = String(payload.email || "").trim().toLowerCase();
        const phone = String(payload.phone || "").trim();
        const password = String(payload.password || "");
        const address = String(payload.address || "").trim();
        const contactNumbers = (Array.isArray(payload.contactNumbers) ? payload.contactNumbers : [payload.contactNumbers])
            .map((n) => String(n || "").trim())
            .filter(Boolean);

        const store = getStore();
        if (store.accounts.some((acc) => acc.email.toLowerCase() === email)) {
            return { ok: false, errorCode: "email_exists" };
        }

        const id = "DEMO-GYM-" + (store.accounts.length + 1);
        const createdAt = new Date().toISOString();
        const account = {
            id,
            gymName,
            managerName,
            email,
            phone,
            password,
            address,
            contactNumbers: contactNumbers.length ? contactNumbers : [phone],
            createdAt
        };

        store.accounts.push(account);
        store.activeAccountId = id;
        store.workspaces[id] = createEmptyWorkspace(account);
        saveStore(store);

        // Save isolated demo session & settings (never touches normal localStorage keys)
        try {
            localStorage.setItem("gymos_demo_user_role", "OWN-01");
            localStorage.setItem(
                "gymos_demo_settings_data",
                JSON.stringify({
                    gymName: account.gymName,
                    gymPhone: account.contactNumbers.join(" · "),
                    gymEmail: account.email,
                    gymAddress: account.address,
                    gymCurrency: "EGP",
                    gymTimezone: "Africa/Cairo",
                    receiptFooter: ""
                })
            );
            localStorage.setItem("gymos_demo_twofa_phone", account.phone);
        } catch (_err) {
            // Ignore
        }

        return { ok: true, account, workspace: store.workspaces[id] };
    }

    function registerNormalWorkspace(payload) {
        const gymName = String(payload.gymName || "").trim();
        const managerName = String(payload.managerName || "").trim();
        const email = String(payload.email || "").trim().toLowerCase();
        const phone = String(payload.phone || "").trim();
        const password = String(payload.password || "");
        const address = String(payload.address || "").trim();
        const contactNumbers = (Array.isArray(payload.contactNumbers) ? payload.contactNumbers : [payload.contactNumbers])
            .map((n) => String(n || "").trim())
            .filter(Boolean);

        let list = [];
        try {
            list = JSON.parse(localStorage.getItem(NORMAL_SIGNUP_KEY) || "[]");
            if (!Array.isArray(list)) list = [];
        } catch (_err) {
            list = [];
        }

        if (list.some((acc) => acc.email.toLowerCase() === email)) {
            return { ok: false, errorCode: "email_exists" };
        }

        const account = {
            id: "GYM-" + (list.length + 1),
            gymName,
            managerName,
            email,
            phone,
            password,
            address,
            contactNumbers: contactNumbers.length ? contactNumbers : [phone],
            createdAt: new Date().toISOString()
        };
        list.push(account);
        try {
            localStorage.setItem(NORMAL_SIGNUP_KEY, JSON.stringify(list));
            localStorage.setItem("gym_user_role", "OWN-01");
            localStorage.setItem("gym_active_account_email", email);
        } catch (_err) {
            // Ignore
        }
        return { ok: true, account };
    }

    function authenticateDemoEmail(email, password) {
        const cleanEmail = String(email || "").trim().toLowerCase();
        const store = getStore();
        if (!store.accounts.length) {
            return { ok: false, errorCode: "no_accounts" };
        }
        const match = store.accounts.find((acc) => acc.email.toLowerCase() === cleanEmail);
        if (!match) {
            return { ok: false, errorCode: "not_found" };
        }
        if (match.password !== String(password || "")) {
            return { ok: false, errorCode: "wrong_password" };
        }
        store.activeAccountId = match.id;
        saveStore(store);
        try {
            localStorage.setItem("gymos_demo_user_role", "OWN-01");
            const ws = store.workspaces[match.id];
            if (ws) {
                localStorage.setItem(
                    "gymos_demo_settings_data",
                    JSON.stringify({
                        gymName: ws.gymName,
                        gymPhone: (ws.contactNumbers || [ws.phone]).join(" · "),
                        gymEmail: ws.email,
                        gymAddress: ws.address,
                        gymCurrency: "EGP",
                        gymTimezone: "Africa/Cairo",
                        receiptFooter: ""
                    })
                );
            }
        } catch (_err) {
            // Ignore
        }
        return { ok: true, account: match };
    }

    function authenticateDemoStaff(staffId, password) {
        const cleanId = String(staffId || "").trim().toUpperCase();
        const enteredPass = String(password || "");
        const store = getStore();
        if (!store.accounts.length) {
            return { ok: false, errorCode: "no_accounts" };
        }
        if (!enteredPass) {
            return { ok: false, errorCode: "wrong_password" };
        }
        let targetAccountId = store.activeAccountId || store.accounts[0].id;
        let foundStaff = null;

        const wsIds = Object.keys(store.workspaces);
        for (let i = 0; i < wsIds.length; i++) {
            const ws = store.workspaces[wsIds[i]];
            if (ws && Array.isArray(ws.staff)) {
                const match = ws.staff.find((s) => String(s.id || "").trim().toUpperCase() === cleanId);
                if (match) {
                    targetAccountId = wsIds[i];
                    foundStaff = match;
                    break;
                }
            }
        }

        if (!foundStaff) {
            return { ok: false, errorCode: "staff_not_found" };
        }

        if (foundStaff.id === "OWN-01") {
            const ownerAccount = store.accounts.find((acc) => acc.id === targetAccountId);
            if (ownerAccount && String(ownerAccount.password || "") !== enteredPass) {
                return { ok: false, errorCode: "wrong_password" };
            }
        } else if (String(foundStaff.password || "") !== enteredPass) {
            return { ok: false, errorCode: "wrong_password" };
        }

        store.activeAccountId = targetAccountId;
        saveStore(store);
        try {
            localStorage.setItem("gymos_demo_user_role", foundStaff.id);
        } catch (_err) {
            // Ignore
        }
        return { ok: true, staff: foundStaff };
    }

    function enterDemoMode() {
        try {
            sessionStorage.setItem(MODE_SESSION_KEY, "demo");
            const store = getStore();
            // Ensure store exists without touching normal mode data
            saveStore(store);
            // Clear active demo role so user starts fresh from the landing screen
            localStorage.removeItem("gymos_demo_user_role");
        } catch (_err) {
            // Ignore
        }
    }

    function exitDemoMode(redirectUrl) {
        try {
            sessionStorage.removeItem(MODE_SESSION_KEY);
        } catch (_err) {
            // Ignore
        }
        const target = redirectUrl || (window.location.pathname.includes("/pages/") ? "../index.html?mode=normal" : "index.html?mode=normal");
        window.location.href = target;
    }

    function confirmExitDemo(redirectUrl) {
        const isAr = window.GYM_I18N && window.GYM_I18N.getLanguage() === "ar";
        let dialog = document.getElementById("gymos-demo-exit-confirm");
        if (!dialog) {
            const style = document.createElement("style");
            style.textContent = `#gymos-demo-exit-confirm{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(7,9,12,.68);backdrop-filter:blur(5px)}#gymos-demo-exit-confirm[hidden]{display:none}#gymos-demo-exit-confirm .confirm-card{width:min(440px,100%);padding:24px;border:1px solid rgba(235,189,75,.32);border-radius:16px;background:#17181c;color:#f8f8f8;box-shadow:0 24px 70px rgba(0,0,0,.35)}#gymos-demo-exit-confirm h2{margin:0 0 10px;font-size:18px}#gymos-demo-exit-confirm p{margin:0;color:rgba(248,248,248,.72);font-size:13px;line-height:1.65}#gymos-demo-exit-confirm .confirm-actions{display:flex;justify-content:flex-end;gap:10px;margin:20px 0 14px}#gymos-demo-exit-confirm .confirm-actions button{padding:10px 18px;border:1px solid rgba(255,255,255,.22);border-radius:7px;background:transparent;color:#f8f8f8;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer}#gymos-demo-exit-confirm .confirm-actions [data-confirm]{border-color:#d3aa43;background:#d3aa43;color:#171717}#gymos-demo-exit-confirm .confirm-note{padding-top:12px;border-top:1px solid rgba(255,255,255,.16);font-size:12px}`;
            document.head.appendChild(style);
            dialog = document.createElement("div");
            dialog.id = "gymos-demo-exit-confirm";
            dialog.hidden = true;
            dialog.innerHTML = `<section class="confirm-card" role="dialog" aria-modal="true"></section>`;
            document.body.appendChild(dialog);
            dialog.addEventListener("click", (event) => {
                if (event.target === dialog) dialog.hidden = true;
            });
        }
        dialog.dataset.redirect = redirectUrl || "index.html?mode=normal";
        dialog.querySelector(".confirm-card").setAttribute("dir", isAr ? "rtl" : "ltr");
        dialog.querySelector(".confirm-card").innerHTML = `
            <h2>${isAr ? "هل تريد تأكيد عملية الخروج؟" : "Are you sure you want to exit Demo Mode?"}</h2>
            <p>${isAr ? "ستغادر وضع الديمو." : "You will leave Demo Mode."}</p>
            <div class="confirm-actions">
                <button type="button" class="btn btn-outline" data-cancel>${isAr ? "رفض" : "Cancel"}</button>
                <button type="button" class="btn btn-primary" data-confirm>${isAr ? "موافقة" : "Continue"}</button>
            </div>
            <p class="confirm-note">${isAr ? "سيتم الاحتفاظ ببياناتك. لحذفها تمامًا، توجّه إلى الإعدادات ثم قسم حسابك." : "Your data will be kept. To delete it permanently, go to Settings and open Your Account."}</p>`;
        dialog.querySelector("[data-cancel]").onclick = () => { dialog.hidden = true; };
        dialog.querySelector("[data-confirm]").onclick = () => exitDemoMode(dialog.dataset.redirect);
        dialog.hidden = false;
    }

    function deleteActiveAccount() {
        const store = getStore();
        const accountId = store.activeAccountId;
        if (!accountId) return false;
        store.accounts = store.accounts.filter((account) => account.id !== accountId);
        delete store.workspaces[accountId];
        store.activeAccountId = null;
        saveStore(store);
        ["gymos_demo_user_role", "gymos_demo_settings_data", "gymos_demo_twofa_enabled", "gymos_demo_twofa_phone"].forEach((key) => {
            try { localStorage.removeItem(key); } catch (_err) { /* Ignore storage errors */ }
        });
        return true;
    }

    function withMode(url) {
        if (!isDemoMode() || !url) return url;
        if (/^(?:https?:|mailto:|tel:|javascript:|#)/i.test(url)) return url;
        const hashIdx = url.indexOf("#");
        const hash = hashIdx >= 0 ? url.slice(hashIdx) : "";
        const base = hashIdx >= 0 ? url.slice(0, hashIdx) : url;
        if (base.includes("mode=normal") || base.includes("mode=demo")) return url;
        const sep = base.includes("?") ? "&" : "?";
        return `${base}${sep}mode=demo${hash}`;
    }

    function formatToday(lang) {
        const useAr = lang === "ar" || (window.GYM_I18N && window.GYM_I18N.getLanguage() === "ar");
        try {
            return new Intl.DateTimeFormat(useAr ? "ar-EG" : "en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }).format(new Date());
        } catch (_err) {
            return new Date().toLocaleDateString();
        }
    }

    function formatShortDate(date) {
        const d = date ? new Date(date) : new Date();
        try {
            return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
        } catch (_err) {
            return "Today";
        }
    }

    function formatTimeNow() {
        try {
            return new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
        } catch (_err) {
            return "Now";
        }
    }

    const LOTTIE_LOCAL_PLAYER_URL = "/vendor/lottie.min.js";
    const LOTTIE_CDN_PLAYER_URL =
        "https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie_light.min.js";

    let lottieLoaderPromise = null;

    function getDemoLoaderJsonUrl() {
        return window.location.pathname.includes("/pages/")
            ? "../assets/demo-loader.json"
            : "assets/demo-loader.json";
    }

    function loadLottiePlayer() {
        if (window.lottie && typeof window.lottie.loadAnimation === "function") {
            return Promise.resolve(window.lottie);
        }
        if (lottieLoaderPromise) return lottieLoaderPromise;

        lottieLoaderPromise = new Promise((resolve) => {
            function injectScript(src, onFail) {
                const script = document.createElement("script");
                script.src = src;
                script.async = true;
                script.onload = () => resolve(window.lottie || null);
                script.onerror = () => {
                    if (onFail) onFail();
                    else resolve(null);
                };
                (document.head || document.documentElement).appendChild(script);
            }

            injectScript(LOTTIE_LOCAL_PLAYER_URL, () => {
                injectScript(LOTTIE_CDN_PLAYER_URL, null);
            });
        });

        return lottieLoaderPromise;
    }

    function ensureLoadingOverlayStyles() {
        if (document.getElementById("gymos-demo-loader-styles")) return;
        const style = document.createElement("style");
        style.id = "gymos-demo-loader-styles";
        style.textContent = `
            .demo-loader-overlay {
                position: fixed;
                inset: 0;
                z-index: 99999;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 24px;
                background: radial-gradient(circle at 50% 30%, rgba(235, 189, 75, 0.16), rgba(8, 8, 9, 0.98) 65%);
                backdrop-filter: blur(18px);
                -webkit-backdrop-filter: blur(18px);
                color: #f8f8f8;
                font-family: "Readex Pro", "Segoe UI", Tahoma, system-ui, sans-serif;
                animation: demoLoaderFadeIn 0.28s ease forwards;
            }
            @keyframes demoLoaderFadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            .demo-loader-card {
                width: min(460px, 100%);
                padding: 28px 32px 32px;
                border-radius: 18px;
                border: 1px solid rgba(235, 189, 75, 0.35);
                background: rgba(16, 16, 20, 0.92);
                box-shadow: 0 30px 70px rgba(0, 0, 0, 0.75), 0 0 40px rgba(235, 189, 75, 0.12);
                text-align: center;
            }
            .demo-loader-lottie-wrap {
                width: 150px;
                height: 150px;
                margin: 0 auto 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                background: transparent;
                overflow: hidden;
            }
            .demo-loader-lottie {
                width: 150px;
                height: 150px;
                background: transparent;
                pointer-events: none;
            }
            .demo-loader-lottie svg {
                width: 100% !important;
                height: 100% !important;
                background: transparent !important;
                display: block;
            }
            .demo-loader-badge {
                display: inline-block;
                margin-bottom: 10px;
                padding: 4px 12px;
                border-radius: 999px;
                background: rgba(235, 189, 75, 0.14);
                border: 1px solid rgba(235, 189, 75, 0.35);
                color: #f7d374;
                font-size: 11px;
                font-weight: 700;
                letter-spacing: 0.12em;
                text-transform: uppercase;
            }
            .demo-loader-title {
                margin: 0 0 8px;
                font-size: 22px;
                font-weight: 700;
                color: #ffffff;
            }
            .demo-loader-step {
                margin: 0 0 22px;
                font-size: 13.5px;
                color: rgba(248, 248, 248, 0.74);
                min-height: 22px;
            }
            .demo-loader-track {
                width: 100%;
                height: 8px;
                border-radius: 999px;
                background: rgba(255, 255, 255, 0.1);
                overflow: hidden;
                margin-bottom: 10px;
            }
            .demo-loader-fill {
                width: 0%;
                height: 100%;
                border-radius: 999px;
                background: linear-gradient(90deg, #c99a2e, #f7d374);
                transition: width 0.12s linear;
            }
            .demo-loader-meta {
                display: flex;
                justify-content: space-between;
                font-size: 12px;
                color: rgba(248, 248, 248, 0.56);
            }
        `;
        document.head.appendChild(style);
    }

    // Preload lightweight Lottie player when on landing/login pages so animation starts instantly
    if (!window.location.pathname.includes("/pages/")) {
        loadLottiePlayer();
    }

    function startDemoLoadingFlow(targetUrl, durationMs) {
        const totalMs = Math.min(5000, Math.max(2500, Number(durationMs) || 3800));
        ensureLoadingOverlayStyles();

        const existing = document.getElementById("gymos-demo-loader");
        if (existing) existing.remove();

        const isAr =
            document.documentElement.lang === "ar" ||
            (window.GYM_I18N && window.GYM_I18N.getLanguage() === "ar");

        const steps = isAr
            ? [
                  "جارٍ عزل بيئة الديمو عن بيانات الموقع الحقيقية...",
                  "جارٍ تهيئة صفحات النظام ببيانات فارغة تمامًا...",
                  "جارٍ تجهيز مساحة العمل لتجربة إنشاء حساب الجيم..."
              ]
            : [
                  "Isolating Demo Mode from live site data...",
                  "Preparing workspace screens with clean empty records...",
                  "Getting Optic GymOS Demo Mode ready..."
              ];

        const overlay = document.createElement("div");
        overlay.id = "gymos-demo-loader";
        overlay.className = "demo-loader-overlay";
        overlay.setAttribute("role", "status");
        overlay.setAttribute("aria-live", "polite");
        overlay.setAttribute("dir", isAr ? "rtl" : "ltr");
        overlay.innerHTML = `
            <div class="demo-loader-card" data-no-translate="true">
                <div class="demo-loader-lottie-wrap" aria-hidden="true">
                    <div id="demo-loader-lottie" class="demo-loader-lottie"></div>
                </div>
                <div class="demo-loader-badge" data-no-translate="true">DEMO MODE</div>
                <h2 class="demo-loader-title" data-no-translate="true">${
                    isAr ? "جارٍ تشغيل وضع الديمو" : "Launching Demo Mode"
                }</h2>
                <p class="demo-loader-step" id="demo-loader-step" data-no-translate="true">${steps[0]}</p>
                <div class="demo-loader-track"><div class="demo-loader-fill" id="demo-loader-fill"></div></div>
                <div class="demo-loader-meta" data-no-translate="true">
                    <span>${isAr ? "بيانات معزولة وفارغة" : "Clean isolated workspace"}</span>
                    <span id="demo-loader-pct">0%</span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const lottieContainer = document.getElementById("demo-loader-lottie");
        if (lottieContainer) {
            loadLottiePlayer().then((lottieLib) => {
                if (!lottieLib || !document.body.contains(lottieContainer)) return;
                lottieLib.loadAnimation({
                    container: lottieContainer,
                    renderer: "svg",
                    loop: true,
                    autoplay: true,
                    path: getDemoLoaderJsonUrl()
                });
            });
        }

        const fillEl = document.getElementById("demo-loader-fill");
        const pctEl = document.getElementById("demo-loader-pct");
        const stepEl = document.getElementById("demo-loader-step");
        const start = performance.now();

        function tick(now) {
            const elapsed = now - start;
            const progress = Math.min(1, elapsed / totalMs);
            const pct = Math.round(progress * 100);
            if (fillEl) fillEl.style.width = pct + "%";
            if (pctEl) pctEl.textContent = pct + "%";
            if (stepEl) {
                const idx = Math.min(steps.length - 1, Math.floor(progress * steps.length));
                stepEl.textContent = steps[idx];
            }
            if (progress < 1) {
                window.requestAnimationFrame(tick);
            } else {
                enterDemoMode();
                window.location.href = targetUrl || "index.html?mode=demo";
            }
        }

        window.requestAnimationFrame(tick);
    }

    function propagateDemoLinks() {
        if (!isDemoMode()) return;
        document.querySelectorAll("a[href]").forEach((anchor) => {
            if (anchor.hasAttribute("data-exit-demo") || anchor.hasAttribute("data-keep-href")) return;
            const rawHref = anchor.getAttribute("href");
            if (!rawHref || /^(?:https?:|mailto:|tel:|javascript:|#)/i.test(rawHref)) return;
            if (rawHref.includes("mode=normal") || rawHref.includes("mode=demo")) return;
            if (rawHref.includes(".html")) {
                anchor.setAttribute("href", withMode(rawHref));
            }
        });
    }

    function getEmptyRowHtml(colspan, messageEn, messageAr) {
        const isAr = window.GYM_I18N && window.GYM_I18N.getLanguage() === "ar";
        const msg = isAr ? messageAr : messageEn;
        return `<tr><td colspan="${colspan}" style="text-align:center; padding:28px 16px; color:var(--text-muted); font-size:13px;" data-no-translate="true">${escapeHtml(
            msg
        )}</td></tr>`;
    }

    document.addEventListener("DOMContentLoaded", propagateDemoLinks);

    function pushDemoNotification(entry) {
        if (!entry || !isDemoMode()) return null;
        let created = null;
        updateActiveWorkspace((ws) => {
            if (!Array.isArray(ws.notifications)) ws.notifications = [];
            created = {
                id: "NOTIF-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
                actorName: String(entry.actorName || ""),
                actorCode: String(entry.actorCode || ""),
                actorRole: String(entry.actorRole || "staff"),
                actionType: String(entry.actionType || "activity"),
                targetName: String(entry.targetName || ""),
                titleAr: String(entry.titleAr || "نشاط جديد"),
                titleEn: String(entry.titleEn || "New activity"),
                messageAr: String(entry.messageAr || ""),
                messageEn: String(entry.messageEn || ""),
                isRead: false,
                createdAt: new Date().toISOString()
            };
            ws.notifications.unshift(created);
            if (ws.notifications.length > 60) ws.notifications.length = 60;
        });
        document.dispatchEvent(new CustomEvent("gym:notificationsupdated"));
        return created;
    }

    function getDemoNotifications() {
        const ws = getActiveWorkspace();
        return ws && Array.isArray(ws.notifications) ? ws.notifications : [];
    }

    function markDemoNotificationRead(id) {
        updateActiveWorkspace((ws) => {
            if (!Array.isArray(ws.notifications)) return;
            const item = ws.notifications.find((n) => n.id === id);
            if (item) item.isRead = true;
        });
        document.dispatchEvent(new CustomEvent("gym:notificationsupdated"));
    }

    function markAllDemoNotificationsRead() {
        updateActiveWorkspace((ws) => {
            if (!Array.isArray(ws.notifications)) return;
            ws.notifications.forEach((n) => { n.isRead = true; });
        });
        document.dispatchEvent(new CustomEvent("gym:notificationsupdated"));
    }

    window.GYM_DEMO = {
        MODE_SESSION_KEY,
        DEMO_STORE_KEY,
        isDemoMode,
        storageKey,
        escapeHtml,
        getStore,
        saveStore,
        getActiveAccount,
        getActiveWorkspace,
        updateActiveWorkspace,
        getDemoRolesMap,
        registerDemoWorkspace,
        registerNormalWorkspace,
        authenticateDemoEmail,
        authenticateDemoStaff,
        enterDemoMode,
        exitDemoMode,
        confirmExitDemo,
        deleteActiveAccount,
        withMode,
        formatToday,
        formatShortDate,
        formatTimeNow,
        startDemoLoadingFlow,
        propagateDemoLinks,
        getEmptyRowHtml,
        pushDemoNotification,
        getDemoNotifications,
        markDemoNotificationRead,
        markAllDemoNotificationsRead
    };
})();
