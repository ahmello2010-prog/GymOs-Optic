// رسم القائمة الجانبية الموحدة وتطبيق صلاحيات العرض
let liveSidebarHydrated = false;
let liveSidebarPromise = null;
let liveRoleProfile = null;

function renderSidebar() {
    const sidebarEl = document.getElementById("app-sidebar");
    if (!sidebarEl) return;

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

    sidebarEl.innerHTML = `
    <div>
      <div class="brand">
        <video class="brand-logo brand-motion" src="../assets/gymos-logo-animated-alpha.webm" autoplay muted loop playsinline disablepictureinpicture preload="auto" aria-label="Optic GymOS"></video>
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

    ensureSignOutDialog(isAr);
    if (isDemo || liveSidebarHydrated) {
        enforceStaffPageAccess(currentUser, isOwner, userAccess, currentPage, currentSearch, isAr, withMode, escapeHtml);
    }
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
        window.top.location.href = destination;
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
            const staffName = context.user.user_metadata?.full_name || context.user.email || context.membership.staff_code || "Staff";
            const membership = context.membership;
            const displayUserName = membership.role === "owner" ? ownerName : staffName;
            const roleId = membership.role === "owner" ? "OWN-01" : membership.staff_code || membership.user_id;
            const roleAccess = {
                manager: ["Members", "Leads", "Subscriptions", "Payments", "Check-in", "Attendance", "Renewals", "Reports", "Expenses", "Withdrawals", "Salaries", "Staff & access"],
                reception: ["Members", "Subscriptions", "Payments", "Check-in", "Renewals"],
                accountant: ["Payments", "Reports", "Expenses", "Withdrawals", "Salaries"],
                trainer: ["My classes", "Members", "Check-in"]
            };
            liveRoleProfile = {
                id: roleId,
                name: displayUserName,
                role: membership.role === "reception" ? "Receptionist" : membership.role,
                title: `${roleId} · ${membership.role}`,
                avatar: window.GYM_I18N?.getInitials(displayUserName) || "U",
                roleKey: membership.role,
                access: membership.role === "owner" ? undefined : (roleAccess[membership.role] || [])
            };
            if (typeof MOCK_DATA !== "undefined") {
                MOCK_DATA.roles = MOCK_DATA.roles || {};
                MOCK_DATA.roles[roleId] = liveRoleProfile;
                try { localStorage.setItem("gym_user_role", roleId); } catch (_err) { /* storage may be disabled */ }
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
            document.dispatchEvent(new CustomEvent("gym:membershiploaded", { detail: { role: membership.role, roleId } }));
        } catch (error) {
            console.error("Could not load the signed-in gym profile.", error);
            if (error?.message === "Please sign in to your gym workspace.") {
                window.location.href = "../login.html";
            }
        }
    })();

    return liveSidebarPromise;
}

function enforceStaffPageAccess(currentUser, isOwner, userAccess, currentPage, currentSearch, isAr, withMode, escapeHtml) {
    if (isOwner || !Array.isArray(userAccess)) return;
    if (!currentPage || currentPage === "dashboard.html" || currentPage === "settings.html" || currentPage === "super-admin.html") {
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
