// رسم القائمة الجانبية الموحدة وتطبيق صلاحيات العرض
let liveSidebarHydrated = false;
let liveSidebarPromise = null;
let liveRoleProfile = null;
let isRenderingSidebar = false;
let lastSidebarChromeArgs = null;

function renderSidebar() {
    if (isRenderingSidebar) return;
    const sidebarEl = document.getElementById("app-sidebar");
    if (!sidebarEl) return;
    isRenderingSidebar = true;
    try {

    const isDemo = Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
    if (window.GYM_STAFF_STORE && typeof window.GYM_STAFF_STORE.syncRoles === "function") {
        window.GYM_STAFF_STORE.syncRoles();
    }
    const roleStorageKey = isDemo ? window.GYM_DEMO.storageKey("gym_user_role") : "gym_user_role";
    const savedRoleId = localStorage.getItem(roleStorageKey) || "OWN-01";
    const rolesMap = isDemo ? window.GYM_DEMO.getDemoRolesMap() : MOCK_DATA.roles;

    // In Demo Mode, missing staff IDs are immediately invalidated.
    // In Live Mode, Supabase membership is hydrated asynchronously via hydrateLiveSidebar().
    let currentUser = (!isDemo && liveSidebarHydrated && liveRoleProfile) ? liveRoleProfile : rolesMap[savedRoleId];
    if (!currentUser) {
        if (isDemo) {
            if (savedRoleId && savedRoleId !== "OWN-01") {
                try {
                    localStorage.removeItem(roleStorageKey);
                } catch (_err) {
                    // Ignore
                }
                window.location.href = "../login.html?mode=demo";
                return;
            }
            currentUser = rolesMap["OWN-01"] || Object.values(rolesMap)[0];
        } else if (liveSidebarHydrated) {
            currentUser = liveRoleProfile || rolesMap["OWN-01"] || Object.values(rolesMap)[0];
        } else {
            currentUser = {
                id: savedRoleId,
                name: "...",
                role: "Staff",
                title: savedRoleId,
                avatar: "•",
                roleKey: "staff_loading",
                access: []
            };
        }
    }

    const currentPage = window.location.pathname.split("/").pop();
    const currentSearch = window.location.search.replace(/([?&])mode=demo(&|$)/, "$1").replace(/[?&]$/, "");
    const demoWs = isDemo ? window.GYM_DEMO.getActiveWorkspace() : null;
    const escapeHtml = (val) => (window.GYM_DEMO ? window.GYM_DEMO.escapeHtml(val) : String(val ?? ""));
    const withMode = (href) => (isDemo ? window.GYM_DEMO.withMode(href) : href);
    const isOwner = currentUser.id === "OWN-01" || currentUser.roleKey === "owner";
    const userAccess = Array.isArray(currentUser.access) ? currentUser.access : null;

    const navItems = [
        { key: "nav.dashboard", href: "dashboard.html", roles: "all", fixed: true },
        { key: "nav.myclasses", href: "dashboard.html#today-classes", roles: "trainer", perm: "My classes", altPerms: ["Classes & trainers"] },
        { key: "nav.members", href: "members.html", roles: "owner,reception,trainer", perm: "Members", altPerms: ["Leads"] },
        { key: "nav.subscriptions", href: "subscriptions.html", roles: "owner,reception", perm: "Subscriptions" },
        { key: "nav.payments", href: "payments.html", roles: "owner,reception", perm: "Payments" },
        { key: "nav.checkin", href: "checkin.html", roles: "reception,trainer", perm: "Check-in" },
        { key: "nav.attendance", href: "attendance.html", roles: "owner", perm: "Attendance" },
        { key: "nav.renewals", href: "renewals.html", roles: "owner,reception", perm: "Renewals" },
        { key: "nav.reports", href: "reports.html", roles: "owner,accountant", perm: "Reports" },
        { key: "nav.expenses", href: "expenses.html", roles: "accountant", perm: "Expenses" },
        { key: "nav.withdrawals", href: "reports.html?tab=withdrawals", roles: "accountant", perm: "Withdrawals" },
        { key: "nav.salaries", href: "reports.html?tab=salaries", roles: "accountant", perm: "Salaries" },
        { key: "nav.staff", href: "staff.html", roles: "owner", perm: "Staff & access" },
        // Settings (Appearance & Language) is permanently fixed in the sidebar for every account
        { key: "nav.settings", href: "settings.html", roles: "all", fixed: true }
    ];

    function canSeeNavItem(item) {
        if (item.key === "nav.myclasses" && window.GYM_MODULE_SETTINGS && !window.GYM_MODULE_SETTINGS.isTrainersEnabled()) {
            return false;
        }
        if (item.fixed) return true;
        if (isOwner) {
            return item.roles === "all" || item.roles.includes("owner");
        }
        if (userAccess !== null) {
            if (item.perm && userAccess.includes(item.perm)) return true;
            if (Array.isArray(item.altPerms) && item.altPerms.some((p) => userAccess.includes(p))) return true;
            return false;
        }
        return item.roles === "all" || item.roles.includes(currentUser.roleKey);
    }

    const linksMarkup = navItems
        .filter(canSeeNavItem)
        .map((item) => {
            const isActive =
                (currentPage + currentSearch) === item.href ||
                (currentPage === item.href && !currentSearch) ||
                (currentPage === "member-profile.html" && item.href === "members.html") ||
                (currentPage === "subscription-details.html" && item.href === "subscriptions.html");
            const label = window.GYM_I18N ? window.GYM_I18N.translate(item.key) : item.key;
            return `<li><a href="${withMode(item.href)}" class="${isActive ? "active" : ""}" data-i18n="${item.key}">${label}</a></li>`;
        })
        .join("");

    const isAr = window.GYM_I18N && window.GYM_I18N.getLanguage() === "ar";
    const branchOne = window.GYM_I18N ? window.GYM_I18N.translate("branch.one") : "Branch 1";
    const branchTwo = window.GYM_I18N ? window.GYM_I18N.translate("branch.two") : "Branch 2";
    const branchAll = window.GYM_I18N ? window.GYM_I18N.translate("branch.all") : "All branches";

    let branchOptionsMarkup = `
        <option value="Branch 1" data-i18n="branch.one">${branchOne}</option>
        <option value="Branch 2" data-i18n="branch.two">${branchTwo}</option>
        <option value="All branches" data-i18n="branch.all">${branchAll}</option>
    `;
    if (isDemo) {
        const branches = demoWs && Array.isArray(demoWs.branches) && demoWs.branches.length
            ? demoWs.branches
            : [{ name: "Branch 1", nameAr: "الفرع 1" }];
        branchOptionsMarkup = branches
            .map(
                (b) =>
                    `<option value="${escapeHtml(b.name)}" data-no-translate="true">${escapeHtml(
                        isAr && b.nameAr ? b.nameAr : b.name
                    )}</option>`
            )
            .join("");
        if (branches.length > 1) {
            branchOptionsMarkup += `<option value="All branches" data-i18n="branch.all">${branchAll}</option>`;
        }
    }

    const avatarLabel = window.GYM_I18N ? window.GYM_I18N.getInitials(currentUser.name) : currentUser.avatar;
    const standardRoleKeys = {
        owner: "role.owner",
        reception: "role.receptionist",
        receptionist: "role.receptionist",
        accountant: "role.accountant",
        trainer: "role.trainer"
    };
    const rawRoleName = String(currentUser.role || "").trim();
    const rawRoleLower = rawRoleName.toLowerCase();
    const matchedRoleI18n = standardRoleKeys[rawRoleLower];
    const displayRoleName = matchedRoleI18n && window.GYM_I18N
        ? window.GYM_I18N.translate(matchedRoleI18n)
        : rawRoleLower === "manager"
          ? (isAr ? "مدير" : "Manager")
          : rawRoleName;
    const roleTitle = displayRoleName
        ? `${currentUser.id} · ${displayRoleName}`
        : currentUser.title;
    const signoutLabel = window.GYM_I18N ? window.GYM_I18N.translate("action.signout") : "Sign out";
    const signoutHref = isDemo ? "../index.html?mode=demo" : "../index.html";

    const demoHeaderMarkup = isDemo
        ? `<div style="margin-top:8px; padding:6px 10px; border-radius:8px; background:rgba(235,189,75,0.16); border:1px solid rgba(235,189,75,0.38); font-size:11px; color:#f7d374; font-weight:700; display:flex; align-items:center; justify-content:space-between; gap:6px;" data-no-translate="true">
            <span>DEMO MODE</span>
            ${demoWs ? `<span style="font-weight:500; opacity:0.9; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(demoWs.gymName)}</span>` : ""}
           </div>`
        : "";

    const exitDemoMarkup = isDemo
        ? `<a href="../index.html?mode=normal" data-exit-demo="true" onclick="event.preventDefault(); window.GYM_DEMO.confirmExitDemo('../index.html?mode=normal');" class="signout-link" style="margin-top:8px; color:#f7d374; font-weight:600;" data-no-translate="true">${
              isAr ? "إنهاء وضع الديمو" : "Exit Demo Mode"
          }</a>`
        : "";

    const existingBrandVideo = sidebarEl.querySelector(".brand > video.brand-logo");
    const brandMediaHtml = existingBrandVideo
        ? `<span id="gymos-brand-slot"></span>`
        : `<video class="brand-logo brand-motion" src="../assets/gymos-logo-animated-alpha.webm" autoplay loop muted playsinline disablepictureinpicture preload="metadata" aria-label="Optic GymOS"></video>`;

    sidebarEl.innerHTML = `
    <div>
      <div class="brand">
        ${brandMediaHtml}
        ${demoHeaderMarkup}
      </div>
      <ul class="nav-links">${linksMarkup}</ul>
    </div>
    <div class="sidebar-footer">
      <select class="branch-select" id="global-branch-select">
        ${branchOptionsMarkup}
      </select>
      <div class="user-info">
        <div class="avatar" data-no-translate="true">${escapeHtml(avatarLabel)}</div>
        <div class="user-details">
          <div data-no-translate="true">${escapeHtml(currentUser.name)}</div>
          <span data-no-translate="true">${escapeHtml(roleTitle)}</span>
        </div>
      </div>
      <a href="${signoutHref}" class="signout-link" onclick="event.preventDefault(); openSignOutConfirm('${signoutHref}', ${isDemo});"><span class="back-arrow">←</span> <span data-i18n="action.signout">${signoutLabel}</span></a>
      ${exitDemoMarkup}
    </div>
  `;

    if (existingBrandVideo) {
        const slot = sidebarEl.querySelector("#gymos-brand-slot");
        if (slot) slot.replaceWith(existingBrandVideo);
    }

    ensureSignOutDialog(isAr);
    if (isDemo || liveSidebarHydrated) {
        enforceStaffPageAccess(currentUser, isOwner, userAccess, currentPage, currentSearch, isAr, withMode, escapeHtml);
        renderTopUtilityBar(currentUser, isOwner, isDemo, isAr, escapeHtml);
    }
    lastSidebarChromeArgs = [currentUser, currentPage, isAr, withMode, escapeHtml];
    applyTrainerMobileChrome(currentUser, currentPage, isAr, withMode, escapeHtml);
    } finally {
        isRenderingSidebar = false;
    }
}

function toggleTrainerMobileDrawer(forceOpen) {
    const next = typeof forceOpen === "boolean"
        ? forceOpen
        : !document.body.classList.contains("trainer-drawer-open");
    document.body.classList.toggle("trainer-drawer-open", next);
}

function applyTrainerMobileChrome(currentUser, currentPage, isAr, withMode, escapeHtml) {
    if (!document.body) return;
    const isTrainerViewActive = Boolean(document.getElementById("view-trainer")?.classList.contains("active"));
    const isTrainerRole =
        currentUser?.roleKey === "trainer" ||
        (typeof window.GYM_STAFF_STORE?.isCurrentUserTrainer === "function" && window.GYM_STAFF_STORE.isCurrentUserTrainer());
    const enableMobileTrainer = Boolean(isTrainerViewActive || isTrainerRole);

    document.body.classList.toggle("is-trainer-mobile", enableMobileTrainer);

    const existingTop = document.getElementById("trainer-mobile-topbar");
    const existingBottom = document.getElementById("trainer-mobile-bottom-nav");
    const existingBackdrop = document.getElementById("trainer-mobile-backdrop");

    if (!enableMobileTrainer) {
        document.body.classList.remove("trainer-drawer-open");
        if (existingTop) existingTop.remove();
        if (existingBottom) existingBottom.remove();
        if (existingBackdrop) existingBackdrop.remove();
        return;
    }

    if (!document.querySelector('meta[name="viewport"]')) {
        const vp = document.createElement("meta");
        vp.name = "viewport";
        vp.content = "width=device-width, initial-scale=1.0, viewport-fit=cover";
        document.head.appendChild(vp);
    }

    // Backdrop for drawer
    let backdrop = existingBackdrop;
    if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.id = "trainer-mobile-backdrop";
        backdrop.className = "trainer-mobile-backdrop";
        backdrop.addEventListener("click", () => toggleTrainerMobileDrawer(false));
        document.body.appendChild(backdrop);
    }

    // Close drawer automatically when a link inside sidebar is tapped
    const sidebarEl = document.getElementById("app-sidebar");
    if (sidebarEl) {
        sidebarEl.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => toggleTrainerMobileDrawer(false));
        });
    }

    // Compact Mobile Top App Bar (non-sticky so viewport stays open)
    const mainEl = document.querySelector("main.main-content");
    if (mainEl) {
        let topbar = existingTop;
        if (!topbar) {
            topbar = document.createElement("header");
            topbar.id = "trainer-mobile-topbar";
            topbar.className = "trainer-mobile-topbar";
            topbar.setAttribute("data-no-translate", "true");
            mainEl.prepend(topbar);
        }
        const trainerName = escapeHtml(currentUser?.name || (isAr ? "المدرب" : "Trainer"));
        const subText = escapeHtml(
            currentPage === "member-profile.html"
                ? (isAr ? "ملف العضو · باقات PT" : "Member · PT Packages")
                : currentPage === "members.html"
                  ? (isAr ? "قائمة الأعضاء" : "Members Directory")
                  : (isAr ? "بوابة المدرب الشخصية" : "Personal Trainer Portal")
        );
        const topActionHtml = currentPage !== "dashboard.html"
            ? `<a href="${withMode("dashboard.html")}" class="trainer-mobile-top-action">${isAr ? "الرئيسية" : "Home"}</a>`
            : `<a href="${withMode("checkin.html")}" class="trainer-mobile-top-action">${isAr ? "الحضور" : "Check-in"}</a>`;

        topbar.innerHTML = `
            <button type="button" class="trainer-mobile-menu-btn" onclick="toggleTrainerMobileDrawer()" aria-label="${isAr ? "فتح القائمة" : "Open menu"}">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <line x1="3" y1="6" x2="21" y2="6"></line>
                    <line x1="3" y1="12" x2="21" y2="12"></line>
                    <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
            </button>
            <div class="trainer-mobile-top-title">
                <strong>${trainerName}</strong>
                <span>${subText}</span>
            </div>
            ${topActionHtml}
        `;
    }

    // Bottom Thumb Navigation Bar (Fixed at bottom thumb zone)
    let bnav = existingBottom;
    if (!bnav) {
        bnav = document.createElement("nav");
        bnav.id = "trainer-mobile-bottom-nav";
        bnav.className = "trainer-mobile-bottom-nav";
        bnav.setAttribute("data-no-translate", "true");
        bnav.setAttribute("aria-label", isAr ? "تنقل المدرب" : "Trainer mobile navigation");
        document.body.appendChild(bnav);
    }

    const isDash = currentPage === "dashboard.html";
    const isMembers = currentPage === "members.html" || currentPage === "member-profile.html";
    const qrActionHref = withMode("dashboard.html?openQr=1");

    bnav.innerHTML = `
        <a href="${withMode("dashboard.html")}" class="trainer-bnav-item ${isDash ? "is-active" : ""}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"></path>
            </svg>
            <span>${isAr ? "الرئيسية" : "Home"}</span>
        </a>
        <button type="button" class="trainer-bnav-item is-primary-scan" id="trainer-bnav-qr-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 7V5a2 2 0 0 1 2-2h2"></path>
                <path d="M17 3h2a2 2 0 0 1 2 2v2"></path>
                <path d="M21 17v2a2 2 0 0 1-2 2h-2"></path>
                <path d="M7 21H5a2 2 0 0 1-2-2v-2"></path>
                <rect x="7" y="7" width="3" height="3"></rect>
                <rect x="14" y="7" width="3" height="3"></rect>
                <rect x="7" y="14" width="3" height="3"></rect>
                <path d="M14 14h3v3h-3z"></path>
            </svg>
            <span>${isAr ? "مسح QR" : "Scan QR"}</span>
        </button>
        <a href="${withMode("members.html")}" class="trainer-bnav-item ${isMembers ? "is-active" : ""}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
            </svg>
            <span>${isAr ? "الأعضاء" : "Members"}</span>
        </a>
        <button type="button" class="trainer-bnav-item" onclick="toggleTrainerMobileDrawer()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="4" y1="7" x2="20" y2="7"></line>
                <line x1="4" y1="12" x2="20" y2="12"></line>
                <line x1="4" y1="17" x2="20" y2="17"></line>
            </svg>
            <span>${isAr ? "المزيد" : "Menu"}</span>
        </button>
    `;

    const scanBtn = document.getElementById("trainer-bnav-qr-btn");
    if (scanBtn) {
        scanBtn.addEventListener("click", () => {
            toggleTrainerMobileDrawer(false);
            if (isDash && typeof window.openTrainerQrModal === "function") {
                window.openTrainerQrModal();
            } else {
                window.location.href = qrActionHref;
            }
        });
    }
}

window.syncTrainerMobileChrome = function syncTrainerMobileChrome() {
    if (Array.isArray(lastSidebarChromeArgs) && document.querySelector("#app-sidebar .nav-links")) {
        applyTrainerMobileChrome(...lastSidebarChromeArgs);
    } else {
        renderSidebar();
    }
};
window.toggleTrainerMobileDrawer = toggleTrainerMobileDrawer;

let cachedNotificationsList = [];
let bellOutsideClickBound = false;

function formatNotificationTime(isoString, isAr) {
    if (!isoString) return "";
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "";
    const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
    if (diffMin < 1) return isAr ? "الآن" : "Just now";
    if (diffMin < 60) return isAr ? `منذ ${diffMin} د` : `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return isAr ? `منذ ${diffHr} س` : `${diffHr}h ago`;
    return d.toLocaleDateString(isAr ? "ar-EG" : "en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

function ensureBellStyles() {
    if (document.getElementById("gymos-bell-styles")) return;
    const style = document.createElement("style");
    style.id = "gymos-bell-styles";
    style.textContent = `
        .gymos-bell-bar {
            display: flex;
            justify-content: flex-end;
            align-items: center;
            margin-bottom: 12px;
            position: relative;
            z-index: 40;
        }
        .gymos-bell-wrap {
            position: relative;
            display: inline-flex;
            align-items: center;
        }
        .gymos-bell-btn {
            position: relative;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            border: 1px solid var(--border-color);
            background: var(--card-bg);
            color: var(--text-dark);
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
            transition: border-color 0.2s, transform 0.15s, background 0.2s;
        }
        .gymos-bell-btn:hover {
            border-color: var(--primary-btn);
            transform: translateY(-1px);
        }
        .gymos-bell-btn svg {
            width: 19px;
            height: 19px;
        }
        .gymos-bell-badge {
            position: absolute;
            top: -4px;
            inset-inline-end: -4px;
            min-width: 19px;
            height: 19px;
            padding: 0 5px;
            border-radius: 999px;
            background: var(--red-text);
            color: #ffffff;
            font-size: 11px;
            font-weight: 700;
            line-height: 19px;
            text-align: center;
            border: 2px solid var(--bg-main);
        }
        .gymos-bell-badge[hidden] {
            display: none;
        }
        .gymos-bell-popover {
            position: absolute;
            top: calc(100% + 10px);
            inset-inline-end: 0;
            width: min(370px, calc(100vw - 40px));
            max-height: 430px;
            display: flex;
            flex-direction: column;
            background: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            box-shadow: 0 18px 46px rgba(0, 0, 0, 0.18);
            overflow: hidden;
            z-index: 950;
        }
        .gymos-bell-popover[hidden] {
            display: none;
        }
        .gymos-bell-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 13px 16px;
            border-bottom: 1px solid var(--border-color);
            background: var(--bg-subtle);
        }
        .gymos-bell-head strong {
            font-size: 13px;
            color: var(--text-dark);
        }
        .gymos-bell-markall {
            background: none;
            border: none;
            padding: 0;
            font-size: 12px;
            font-weight: 600;
            color: var(--primary-btn);
            cursor: pointer;
        }
        .gymos-bell-markall:hover {
            text-decoration: underline;
        }
        .gymos-bell-list {
            overflow-y: auto;
            max-height: 350px;
        }
        .gymos-bell-item {
            display: flex;
            align-items: flex-start;
            gap: 10px;
            padding: 12px 16px;
            border-bottom: 1px solid var(--border-color);
            cursor: pointer;
            transition: background 0.15s;
        }
        .gymos-bell-item:last-child {
            border-bottom: none;
        }
        .gymos-bell-item:hover {
            background: var(--bg-subtle);
        }
        .gymos-bell-item.unread {
            background: rgba(184, 122, 30, 0.08);
        }
        .gymos-bell-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            margin-top: 6px;
            flex-shrink: 0;
            background: var(--primary-btn);
        }
        .gymos-bell-item:not(.unread) .gymos-bell-dot {
            background: transparent;
            border: 1px solid var(--border-color);
        }
        .gymos-bell-msg {
            font-size: 13px;
            color: var(--text-dark);
            line-height: 1.5;
        }
        .gymos-bell-meta {
            font-size: 11px;
            color: var(--text-muted);
            margin-top: 4px;
        }
        .gymos-bell-empty {
            padding: 28px 18px;
            text-align: center;
            font-size: 13px;
            color: var(--text-muted);
        }
    `;
    document.head.appendChild(style);
}

async function fetchActiveNotifications(isDemo) {
    if (isDemo && window.GYM_DEMO) {
        return window.GYM_DEMO.getDemoNotifications();
    }
    if (window.GYMOS_LIVE_DATA && typeof window.GYMOS_LIVE_DATA.loadNotifications === "function") {
        const res = await window.GYMOS_LIVE_DATA.loadNotifications();
        return res?.notifications || [];
    }
    return [];
}

function renderBellListContent(isAr, escapeHtml) {
    const badgeEl = document.getElementById("gymos-bell-badge");
    const listEl = document.getElementById("gymos-bell-list");
    const markAllBtn = document.getElementById("gymos-bell-markall");
    const titleEl = document.getElementById("gymos-bell-title");
    if (!listEl) return;

    const unreadCount = cachedNotificationsList.filter((item) => !item.isRead).length;
    if (badgeEl) {
        badgeEl.textContent = unreadCount > 99 ? "99+" : String(unreadCount);
        badgeEl.hidden = unreadCount === 0;
    }
    if (titleEl) {
        titleEl.textContent = isAr
            ? `إشعارات الموظفين${unreadCount ? ` (${unreadCount})` : ""}`
            : `Staff Notifications${unreadCount ? ` (${unreadCount})` : ""}`;
    }
    if (markAllBtn) {
        markAllBtn.textContent = isAr ? "تحديد الكل كمقروء" : "Mark all read";
        markAllBtn.style.display = unreadCount > 0 ? "inline" : "none";
    }

    if (!cachedNotificationsList.length) {
        listEl.innerHTML = `<div class="gymos-bell-empty" data-no-translate="true">${
            isAr ? "لا توجد إشعارات جديدة من الموظفين حاليًا." : "No staff activity notifications yet."
        }</div>`;
        return;
    }

    listEl.innerHTML = cachedNotificationsList
        .map((item) => {
            const text = isAr ? (item.messageAr || item.messageEn || item.titleAr) : (item.messageEn || item.messageAr || item.titleEn);
            const timeLabel = formatNotificationTime(item.createdAt, isAr);
            return `
                <div class="gymos-bell-item ${item.isRead ? "" : "unread"}" data-notif-id="${escapeHtml(item.id)}" data-notif-source="${escapeHtml(item._source || "")}" data-no-translate="true">
                    <span class="gymos-bell-dot"></span>
                    <div style="min-width:0; flex:1;">
                        <div class="gymos-bell-msg">${escapeHtml(text)}</div>
                        <div class="gymos-bell-meta">${escapeHtml(timeLabel)}</div>
                    </div>
                </div>
            `;
        })
        .join("");

    listEl.querySelectorAll(".gymos-bell-item.unread").forEach((el) => {
        el.addEventListener("click", async () => {
            const id = el.getAttribute("data-notif-id");
            const source = el.getAttribute("data-notif-source");
            const item = cachedNotificationsList.find((n) => n.id === id);
            if (item) item.isRead = true;
            renderBellListContent(isAr, escapeHtml);
            const isDemo = Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
            if (isDemo && window.GYM_DEMO) {
                window.GYM_DEMO.markDemoNotificationRead(id);
            } else if (window.GYMOS_LIVE_DATA) {
                await window.GYMOS_LIVE_DATA.markNotificationRead(id, source);
            }
        });
    });
}

async function refreshNotificationBell(isDemo, isAr, escapeHtml) {
    try {
        cachedNotificationsList = await fetchActiveNotifications(isDemo);
    } catch (_err) {
        cachedNotificationsList = [];
    }
    renderBellListContent(isAr, escapeHtml);
}

let shiftBarTimerId = null;
let currentShiftBarContext = null;

function ensureShiftBarStyles() {
    if (document.getElementById("gymos-shift-styles")) return;
    const style = document.createElement("style");
    style.id = "gymos-shift-styles";
    style.textContent = `
        .gymos-top-utility-bar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            flex-wrap: wrap;
            margin-bottom: 14px;
            position: relative;
            z-index: 40;
        }
        .gymos-top-utility-bar .gymos-bell-bar {
            margin-bottom: 0;
            margin-inline-start: auto;
        }
        .gymos-shift-bar {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            flex-wrap: wrap;
        }
        .gymos-shift-btn {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            padding: 9px 16px;
            border-radius: 999px;
            border: 1px solid var(--primary-btn);
            background: var(--primary-btn);
            color: #ffffff;
            font-family: inherit;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
            transition: transform 0.15s ease, box-shadow 0.2s ease, background 0.2s ease;
        }
        .gymos-shift-btn:hover:not(:disabled) {
            transform: translateY(-1px);
            background: var(--primary-hover);
        }
        .gymos-shift-btn:disabled {
            opacity: 0.7;
            cursor: wait;
        }
        .gymos-shift-btn.is-finish-ready {
            background: #15803d;
            border-color: #166534;
            animation: gymosShiftPulse 1.8s infinite;
        }
        .gymos-shift-btn.is-finish-ready:hover:not(:disabled) {
            background: #166534;
        }
        .gymos-shift-hours-chip {
            padding: 2px 8px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.18);
            font-size: 11px;
            font-weight: 600;
        }
        .gymos-shift-countdown-pill {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            padding: 8px 16px;
            border-radius: 999px;
            border: 1px solid rgba(21, 128, 61, 0.35);
            background: var(--card-bg);
            color: var(--text-dark);
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
            font-size: 13px;
            font-weight: 700;
        }
        .gymos-shift-live-dot {
            width: 9px;
            height: 9px;
            border-radius: 50%;
            background: #16a34a;
            box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.18);
            flex-shrink: 0;
        }
        .gymos-shift-label {
            color: var(--text-muted);
            font-size: 12px;
            font-weight: 600;
        }
        .gymos-shift-timer-value {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-variant-numeric: tabular-nums;
            font-size: 15px;
            font-weight: 800;
            color: #15803d;
            letter-spacing: 0.6px;
            direction: ltr;
        }
        @keyframes gymosShiftPulse {
            0%, 100% { box-shadow: 0 0 0 0 rgba(21, 128, 61, 0.35); }
            50% { box-shadow: 0 0 0 8px rgba(21, 128, 61, 0); }
        }
    `;
    document.head.appendChild(style);
}

function stopShiftBarTimer() {
    if (shiftBarTimerId) {
        clearInterval(shiftBarTimerId);
        shiftBarTimerId = null;
    }
}

function updateStaffShiftBarUI() {
    const shiftSlot = document.getElementById("gymos-shift-bar");
    const ctx = currentShiftBarContext;
    if (!shiftSlot || !ctx || !window.GYM_STAFF_SHIFT_STORE) {
        stopShiftBarTimer();
        return;
    }

    const { currentUser, isAr, escapeHtml } = ctx;
    const store = window.GYM_STAFF_SHIFT_STORE;
    const activeShift = store.getActiveShift(currentUser.id);
    const configuredHours = store.normalizeShiftHours(currentUser.shiftHours);

    if (!activeShift) {
        stopShiftBarTimer();
        const hoursChip = escapeHtml(store.formatHoursLabel(configuredHours, isAr));
        shiftSlot.innerHTML = `
            <button type="button" class="gymos-shift-btn is-idle" id="gymos-shift-action-btn" data-shift-action="start">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <polygon points="6 4 20 12 6 20 6 4"></polygon>
                </svg>
                <span>${isAr ? "بدء العمل" : "Start Work"}</span>
                <span class="gymos-shift-hours-chip">${hoursChip}</span>
            </button>
        `;
        const startBtn = shiftSlot.querySelector("#gymos-shift-action-btn");
        if (startBtn) {
            startBtn.addEventListener("click", async () => {
                startBtn.disabled = true;
                try {
                    await store.startShift(currentUser);
                } finally {
                    updateStaffShiftBarUI();
                }
            });
        }
        return;
    }

    const endsAtMs = Number(activeShift.endsAtMs || 0);
    const remainingMs = endsAtMs - Date.now();

    if (remainingMs > 0) {
        const formatted = store.formatCountdown(remainingMs);
        const existingTimerEl = shiftSlot.querySelector("#gymos-shift-timer-value");
        if (existingTimerEl) {
            if (existingTimerEl.textContent !== formatted) {
                existingTimerEl.textContent = formatted;
            }
        } else {
            shiftSlot.innerHTML = `
                <div class="gymos-shift-countdown-pill" role="status" aria-live="polite" title="${escapeHtml(isAr ? "الوقت المتبقي في الوردية" : "Remaining shift time")}">
                    <span class="gymos-shift-live-dot" aria-hidden="true"></span>
                    <span class="gymos-shift-label">${isAr ? "المتبقي من العمل" : "Shift remaining"}</span>
                    <span class="gymos-shift-timer-value" id="gymos-shift-timer-value">${formatted}</span>
                </div>
            `;
        }
        if (!shiftBarTimerId) {
            shiftBarTimerId = setInterval(() => {
                updateStaffShiftBarUI();
            }, 1000);
        }
        return;
    }

    stopShiftBarTimer();
    shiftSlot.innerHTML = `
        <button type="button" class="gymos-shift-btn is-finish-ready" id="gymos-shift-action-btn" data-shift-action="end">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span>${isAr ? "إنهاء العمل" : "End Work"}</span>
            <span class="gymos-shift-hours-chip" dir="ltr">00:00:00</span>
        </button>
    `;
    const endBtn = shiftSlot.querySelector("#gymos-shift-action-btn");
    if (endBtn) {
        endBtn.addEventListener("click", async () => {
            endBtn.disabled = true;
            try {
                await store.endShift(currentUser.id, currentUser);
            } finally {
                updateStaffShiftBarUI();
            }
        });
    }
}

function renderTopUtilityBar(currentUser, isOwner, isDemo, isAr, escapeHtml) {
    const mainEl = document.querySelector("main.main-content");
    if (!mainEl) return;

    const userAccess = Array.isArray(currentUser?.access) ? currentUser.access : [];
    const canSeeNotifications = isOwner || currentUser?.roleKey === "manager" || userAccess.includes("Staff & access");
    const showShiftControl = Boolean(!isOwner && currentUser?.id && currentUser.id !== "OWN-01" && window.GYM_STAFF_SHIFT_STORE);

    let utilityBar = document.getElementById("gymos-top-utility-bar");
    if (!canSeeNotifications && !showShiftControl) {
        stopShiftBarTimer();
        currentShiftBarContext = null;
        if (utilityBar) utilityBar.remove();
        return;
    }

    ensureShiftBarStyles();
    if (canSeeNotifications) ensureBellStyles();

    if (!utilityBar) {
        utilityBar = document.createElement("div");
        utilityBar.id = "gymos-top-utility-bar";
        utilityBar.className = "gymos-top-utility-bar";
        utilityBar.setAttribute("data-no-translate", "true");
        mainEl.prepend(utilityBar);
    } else if (utilityBar.parentElement !== mainEl) {
        mainEl.prepend(utilityBar);
    }

    let shiftSlot = document.getElementById("gymos-shift-bar");
    if (showShiftControl) {
        if (!shiftSlot) {
            shiftSlot = document.createElement("div");
            shiftSlot.id = "gymos-shift-bar";
            shiftSlot.className = "gymos-shift-bar";
            shiftSlot.setAttribute("data-no-translate", "true");
            utilityBar.prepend(shiftSlot);
        }
        currentShiftBarContext = { currentUser, isDemo, isAr, escapeHtml };
        updateStaffShiftBarUI();
    } else {
        stopShiftBarTimer();
        currentShiftBarContext = null;
        if (shiftSlot) shiftSlot.remove();
    }

    renderNotificationBell(utilityBar, canSeeNotifications, isDemo, isAr, escapeHtml);
}

function renderNotificationBell(containerEl, canSeeNotifications, isDemo, isAr, escapeHtml) {
    const existingBar = document.getElementById("gymos-bell-bar");
    if (!canSeeNotifications || !containerEl) {
        if (existingBar) existingBar.remove();
        return;
    }

    ensureBellStyles();

    let bar = existingBar;
    if (!bar) {
        bar = document.createElement("div");
        bar.id = "gymos-bell-bar";
        bar.className = "gymos-bell-bar";
        bar.setAttribute("data-no-translate", "true");
        bar.innerHTML = `
            <div class="gymos-bell-wrap">
                <button type="button" class="gymos-bell-btn" id="gymos-bell-btn" aria-label="${isAr ? "الإشعارات" : "Notifications"}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                        <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                    </svg>
                    <span class="gymos-bell-badge" id="gymos-bell-badge" hidden>0</span>
                </button>
                <div class="gymos-bell-popover" id="gymos-bell-popover" hidden dir="${isAr ? "rtl" : "ltr"}">
                    <div class="gymos-bell-head">
                        <strong id="gymos-bell-title">${isAr ? "إشعارات الموظفين" : "Staff Notifications"}</strong>
                        <button type="button" class="gymos-bell-markall" id="gymos-bell-markall">${isAr ? "تحديد الكل كمقروء" : "Mark all read"}</button>
                    </div>
                    <div class="gymos-bell-list" id="gymos-bell-list"></div>
                </div>
            </div>
        `;
        containerEl.appendChild(bar);

        const bellBtn = bar.querySelector("#gymos-bell-btn");
        const popover = bar.querySelector("#gymos-bell-popover");
        const markAllBtn = bar.querySelector("#gymos-bell-markall");

        bellBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const nowOpening = popover.hidden;
            popover.hidden = !nowOpening;
            if (nowOpening) {
                const demoNow = Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
                const arNow = !window.GYM_I18N || window.GYM_I18N.getLanguage() === "ar";
                refreshNotificationBell(demoNow, arNow, escapeHtml);
            }
        });

        popover.addEventListener("click", (e) => e.stopPropagation());

        markAllBtn.addEventListener("click", async () => {
            cachedNotificationsList.forEach((n) => { n.isRead = true; });
            const demoNow = Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
            const arNow = !window.GYM_I18N || window.GYM_I18N.getLanguage() === "ar";
            renderBellListContent(arNow, escapeHtml);
            if (demoNow && window.GYM_DEMO) {
                window.GYM_DEMO.markAllDemoNotificationsRead();
            } else if (window.GYMOS_LIVE_DATA) {
                await window.GYMOS_LIVE_DATA.markAllNotificationsRead();
            }
        });

        if (!bellOutsideClickBound) {
            bellOutsideClickBound = true;
            document.addEventListener("click", () => {
                const pop = document.getElementById("gymos-bell-popover");
                if (pop && !pop.hidden) pop.hidden = true;
            });
        }
    } else {
        if (bar.parentElement !== containerEl) {
            containerEl.appendChild(bar);
        }
        const popover = bar.querySelector("#gymos-bell-popover");
        if (popover) popover.setAttribute("dir", isAr ? "rtl" : "ltr");
    }

    refreshNotificationBell(isDemo, isAr, escapeHtml);
}

function ensureSignOutDialog(isAr) {
    if (!document.getElementById("gymos-signout-dialog-styles")) {
        const style = document.createElement("style");
        style.id = "gymos-signout-dialog-styles";
        style.textContent = `
            .gymos-confirm-backdrop { position:fixed; inset:0; z-index:100000; display:flex; align-items:center; justify-content:center; padding:20px; background:rgba(7,9,12,.68); backdrop-filter:blur(5px); }
            .gymos-confirm-backdrop[hidden] { display:none; }
            .gymos-confirm-card { width:min(440px,100%); padding:24px; border:1px solid var(--border-color); border-radius:var(--radius-md); background:var(--card-bg); color:var(--text-dark); box-shadow:0 24px 70px rgba(0,0,0,.35); }
            .gymos-confirm-card h2 { margin:0 0 10px; font-size:18px; }
            .gymos-confirm-card p { margin:0; color:var(--text-muted); line-height:1.65; font-size:13px; }
            .gymos-confirm-actions { display:flex; justify-content:flex-end; gap:10px; margin:20px 0 14px; }
            .gymos-confirm-note { padding-top:12px; border-top:1px solid var(--border-color); font-size:12px!important; }
        `;
        document.head.appendChild(style);
    }
    let dialog = document.getElementById("gymos-signout-dialog");
    if (!dialog) {
        dialog = document.createElement("div");
        dialog.id = "gymos-signout-dialog";
        dialog.className = "gymos-confirm-backdrop";
        dialog.hidden = true;
        dialog.innerHTML = `
            <section class="gymos-confirm-card" role="dialog" aria-modal="true" aria-labelledby="gymos-signout-title" dir="${isAr ? "rtl" : "ltr"}">
                <h2 id="gymos-signout-title">${isAr ? "هل تريد تأكيد عملية الخروج؟" : "Are you sure you want to sign out?"}</h2>
                <p>${isAr ? "سيتم تسجيل خروجك من مساحة العمل الحالية." : "You will be signed out of the current workspace."}</p>
                <div class="gymos-confirm-actions">
                    <button type="button" class="btn btn-outline" onclick="closeSignOutConfirm()">${isAr ? "رفض" : "Cancel"}</button>
                    <button type="button" class="btn btn-primary" onclick="confirmSignOut()">${isAr ? "موافقة" : "Sign out"}</button>
                </div>
                <p class="gymos-confirm-note">${isAr ? "سيتم الاحتفاظ ببياناتك. لحذفها تمامًا، توجّه إلى الإعدادات ثم قسم حسابك." : "Your data will be kept. To delete it permanently, go to Settings and open Your Account."}</p>
            </section>`;
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) closeSignOutConfirm();
        });
        document.body.appendChild(dialog);
    }
    dialog.querySelector("[role=dialog]").setAttribute("dir", isAr ? "rtl" : "ltr");
}

let pendingSignOut = null;
function openSignOutConfirm(url, exitDemo) {
    pendingSignOut = { url, exitDemo: Boolean(exitDemo) };
    const dialog = document.getElementById("gymos-signout-dialog");
    if (dialog) dialog.hidden = false;
}
function closeSignOutConfirm() {
    const dialog = document.getElementById("gymos-signout-dialog");
    if (dialog) dialog.hidden = true;
    pendingSignOut = null;
}
async function confirmSignOut() {
    if (!pendingSignOut) return;
    const pending = pendingSignOut;
    pendingSignOut = null;
    if (pending.exitDemo && window.GYM_DEMO) {
        window.GYM_DEMO.exitDemoMode(pending.url);
        return;
    }
    try {
        if (window.GYMOS_SUPABASE_CLIENT) await window.GYMOS_SUPABASE_CLIENT.auth.signOut();
    } finally {
        const destination = new URL(pending.url, window.location.href).href;
        let targetWindow = window;
        try {
            if (window.parent && window.parent !== window && typeof window.parent.__gymSpaNavigate === "function") {
                targetWindow = window.parent;
            }
        } catch (_err) {
            targetWindow = window;
        }
        targetWindow.location.href = destination;
    }
}

async function hydrateLiveSidebar(forceRefresh = false) {
    if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) return;
    if (!window.GYMOS_LIVE_DATA) return;
    if (forceRefresh) liveSidebarPromise = null;
    if (liveSidebarPromise) return liveSidebarPromise;

    liveSidebarPromise = (async () => {
        try {
            const context = await window.GYMOS_LIVE_DATA.getContext();
            const ownerName = context.gym.manager_name || context.user.user_metadata?.manager_name || context.user.email || "Owner";
            const membership = context.membership;
            const staffName = membership.staff_name || context.user.user_metadata?.full_name || context.user.email || membership.staff_code || "Staff";
            const displayUserName = membership.role === "owner" ? ownerName : staffName;
            const roleId = membership.role === "owner" ? "OWN-01" : membership.staff_code || membership.user_id;
            const defaultRoleAccess = {
                manager: ["Members", "Leads", "Subscriptions", "Payments", "Check-in", "Attendance", "Renewals", "Reports", "Expenses", "Withdrawals", "Salaries", "Staff & access"],
                reception: ["Members", "Subscriptions", "Payments", "Check-in", "Renewals"],
                accountant: ["Payments", "Reports", "Expenses", "Withdrawals", "Salaries"],
                trainer: ["My classes", "Members", "Check-in"]
            };
            const resolvedAccess = membership.role === "owner"
                ? undefined
                : (Array.isArray(membership.permissions)
                    ? membership.permissions.slice()
                    : (defaultRoleAccess[membership.role] || []));
            const displayJobTitle = membership.role === "owner"
                ? "Owner"
                : (membership.job_title || (membership.role === "reception" ? "Receptionist" : membership.role));
            const resolvedSensitiveActions = membership.role === "owner"
                ? ["Delete a member", "Give a discount", "Refund a payment"]
                : (Array.isArray(membership.sensitive_actions) ? membership.sensitive_actions.slice() : []);

            liveRoleProfile = {
                id: roleId,
                name: displayUserName,
                role: displayJobTitle,
                title: `${roleId} · ${displayJobTitle}`,
                avatar: window.GYM_I18N?.getInitials(displayUserName) || "U",
                roleKey: membership.role,
                shiftHours: Number(membership.shiftHours ?? membership.shift_hours ?? 8) || 8,
                access: resolvedAccess,
                sensitiveActions: resolvedSensitiveActions
            };
            if (typeof MOCK_DATA !== "undefined") {
                MOCK_DATA.roles = MOCK_DATA.roles || {};
                MOCK_DATA.roles[roleId] = liveRoleProfile;
                try { localStorage.setItem("gym_user_role", roleId); } catch (_err) { /* storage may be disabled */ }
            }
            if (
                membership.role !== "owner" &&
                window.GYM_STAFF_SHIFT_STORE &&
                typeof window.GYM_STAFF_SHIFT_STORE.syncStaffShiftFromDb === "function" &&
                typeof window.GYMOS_LIVE_DATA.loadStaffAttendance === "function"
            ) {
                try {
                    const shiftRes = await window.GYMOS_LIVE_DATA.loadStaffAttendance();
                    if (shiftRes && Array.isArray(shiftRes.shifts)) {
                        window.GYM_STAFF_SHIFT_STORE.syncStaffShiftFromDb(roleId, shiftRes.shifts);
                    }
                } catch (_ignored) {
                    // Optional migration 015
                }
            }
            liveSidebarHydrated = true;
            renderSidebar();
            const details = document.querySelector("#app-sidebar .user-details");
            if (details) details.querySelector("div").textContent = displayUserName;
            const avatar = document.querySelector("#app-sidebar .avatar");
            if (avatar) avatar.textContent = window.GYM_I18N?.getInitials(displayUserName) || displayUserName.slice(0, 1).toUpperCase();

            const branchSelect = document.getElementById("global-branch-select");
            if (branchSelect && context.branches.length) {
                const esc = window.GYM_DEMO?.escapeHtml || ((value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]));
                branchSelect.innerHTML = context.branches.map((branch) => `<option value="${esc(branch.id)}" ${branch.id === context.branch?.id ? "selected" : ""} data-no-translate="true">${esc(branch.name)}</option>`).join("");
                branchSelect.disabled = context.branches.length === 1;
                branchSelect.addEventListener("change", () => {
                    localStorage.setItem("gym_active_branch_id", branchSelect.value);
                    window.location.reload();
                });
            }
            document.dispatchEvent(new CustomEvent("gym:membershiploaded", { detail: { role: membership.role, roleId, access: resolvedAccess, sensitiveActions: resolvedSensitiveActions } }));
        } catch (error) {
            console.error("Could not load the signed-in gym profile.", error);
            if (
                error?.code === "UNAUTHENTICATED" ||
                error?.message === "Please sign in to your gym workspace." ||
                error?.name === "AuthSessionMissingError" ||
                /auth session missing/i.test(String(error?.message || ""))
            ) {
                window.location.replace("../login.html");
            }
        }
    })();

    return liveSidebarPromise;
}

function enforceStaffPageAccess(currentUser, isOwner, userAccess, currentPage, currentSearch, isAr, withMode, escapeHtml) {
    if (isOwner || !Array.isArray(userAccess)) return;
    if (!currentPage || currentPage === "dashboard.html" || currentPage === "settings.html") {
        return;
    }

    const pagePermissionsMap = {
        "members.html": ["Members", "Leads"],
        "member-profile.html": ["Members", "Leads"],
        "subscriptions.html": ["Subscriptions"],
        "subscription-details.html": ["Subscriptions"],
        "payments.html": ["Payments"],
        "checkin.html": ["Check-in"],
        "attendance.html": ["Attendance"],
        "renewals.html": ["Renewals"],
        "expenses.html": ["Expenses"],
        "staff.html": ["Staff & access"]
    };

    let requiredPerms = pagePermissionsMap[currentPage];
    if (currentPage === "reports.html") {
        if (currentSearch.includes("tab=withdrawals")) {
            requiredPerms = ["Withdrawals", "Reports"];
        } else if (currentSearch.includes("tab=salaries")) {
            requiredPerms = ["Salaries", "Reports"];
        } else {
            requiredPerms = ["Reports", "Withdrawals", "Salaries"];
        }
    }

    if (!requiredPerms) return;
    const isAllowed = requiredPerms.some((perm) => userAccess.includes(perm));
    if (isAllowed) return;

    const mainEl = document.querySelector("main.main-content");
    if (!mainEl) return;
    mainEl.innerHTML = `
        <div class="card" style="max-width:480px; margin:64px auto; text-align:center; padding:36px 28px;" data-no-translate="true">
            <div style="font-size:34px; margin-bottom:12px;">🔒</div>
            <h2 style="margin-bottom:8px;">${isAr ? "لا تملك صلاحية فتح هذه الصفحة" : "Your ID can't open this page"}</h2>
            <p style="font-size:13px; color:var(--text-muted); margin-bottom:22px; line-height:1.6;">
                ${
                    isAr
                        ? `المعرّف ${escapeHtml(currentUser.id)} غير مصرح له بالدخول إلى هذه الصفحة. تواصل مع المدير لتحديث صلاحياتك.`
                        : `ID ${escapeHtml(currentUser.id)} does not have access to this page. Ask the gym owner to update your permissions.`
                }
            </p>
            <a href="${withMode("dashboard.html")}" class="btn btn-primary">${
                isAr ? "العودة إلى لوحة التحكم" : "Back to dashboard"
            }</a>
        </div>
    `;
}

document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    hydrateLiveSidebar();
});
document.addEventListener("gym:languagechange", renderSidebar);
document.addEventListener("gym:settingschanged", renderSidebar);
document.addEventListener("gym:notificationsupdated", () => {
    const isDemo = Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
    const isAr = !window.GYM_I18N || window.GYM_I18N.getLanguage() === "ar";
    const escapeHtml = (val) => (window.GYM_DEMO ? window.GYM_DEMO.escapeHtml(val) : String(val ?? ""));
    if (document.getElementById("gymos-bell-bar")) {
        refreshNotificationBell(isDemo, isAr, escapeHtml);
    }
});
document.addEventListener("gym:staffshiftchanged", () => {
    if (currentShiftBarContext) {
        updateStaffShiftBarUI();
    }
});
window.addEventListener("storage", (e) => {
    if (e.key && (e.key === "gymos_demo_staff_shifts_v1" || e.key.startsWith("gym_staff_shifts_state_v1"))) {
        if (currentShiftBarContext) {
            updateStaffShiftBarUI();
        }
    }
});
