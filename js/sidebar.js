// رسم القائمة الجانبية الموحدة وتطبيق صلاحيات العرض
function renderSidebar() {
    const sidebarEl = document.getElementById("app-sidebar");
    if (!sidebarEl) return;

    const savedRoleId = localStorage.getItem("gym_user_role") || "OWN-01";
    const currentUser = MOCK_DATA.roles[savedRoleId] || MOCK_DATA.roles["OWN-01"];
    const currentPage = window.location.pathname.split("/").pop();
    const currentSearch = window.location.search;

    const navItems = [
        { key: "nav.dashboard", href: "dashboard.html", roles: "all" },
        { key: "nav.myclasses", href: "dashboard.html#today-classes", roles: "trainer" },
        { key: "nav.members", href: "members.html", roles: "owner,reception,trainer" },
        { key: "nav.subscriptions", href: "subscriptions.html", roles: "owner,reception" },
        { key: "nav.payments", href: "payments.html", roles: "owner,reception" },
        { key: "nav.checkin", href: "checkin.html", roles: "reception,trainer" },
        { key: "nav.attendance", href: "attendance.html", roles: "owner" },
        { key: "nav.renewals", href: "renewals.html", roles: "owner,reception" },
        { key: "nav.reports", href: "reports.html", roles: "owner,accountant" },
        { key: "nav.expenses", href: "expenses.html", roles: "accountant" },
        { key: "nav.withdrawals", href: "reports.html?tab=withdrawals", roles: "accountant" },
        { key: "nav.salaries", href: "reports.html?tab=salaries", roles: "accountant" },
        { key: "nav.staff", href: "staff.html", roles: "owner" },
        { key: "nav.settings", href: "settings.html", roles: "owner" }
    ];

    const linksMarkup = navItems
        .filter((item) => item.roles === "all" || item.roles.includes(currentUser.roleKey))
        .map((item) => {
            const isActive =
                (currentPage + currentSearch) === item.href ||
                (currentPage === item.href && !currentSearch) ||
                (currentPage === "member-profile.html" && item.href === "members.html") ||
                (currentPage === "subscription-details.html" && item.href === "subscriptions.html");
            const label = window.GYM_I18N ? window.GYM_I18N.translate(item.key) : item.key;
            return `<li><a href="${item.href}" class="${isActive ? "active" : ""}" data-i18n="${item.key}">${label}</a></li>`;
        })
        .join("");

    const branchOne = window.GYM_I18N ? window.GYM_I18N.translate("branch.one") : "Branch 1";
    const branchTwo = window.GYM_I18N ? window.GYM_I18N.translate("branch.two") : "Branch 2";
    const branchAll = window.GYM_I18N ? window.GYM_I18N.translate("branch.all") : "All branches";
    const avatarLabel = window.GYM_I18N ? window.GYM_I18N.getInitials(currentUser.name) : currentUser.avatar;
    const roleTranslationKey = {
        owner: "role.owner",
        reception: "role.receptionist",
        accountant: "role.accountant",
        trainer: "role.trainer"
    }[currentUser.roleKey];
    const roleTitle = roleTranslationKey && window.GYM_I18N
        ? `${currentUser.id} · ${window.GYM_I18N.translate(roleTranslationKey)}`
        : currentUser.title;
    const signoutLabel = window.GYM_I18N ? window.GYM_I18N.translate("action.signout") : "Sign out";

    sidebarEl.innerHTML = `
    <div>
      <div class="brand">
        <img class="brand-logo" src="../assets/gymos-logo.svg" alt="Optic GymOS">
      </div>
      <ul class="nav-links">${linksMarkup}</ul>
    </div>
    <div class="sidebar-footer">
      <select class="branch-select" id="global-branch-select">
        <option value="Branch 1" data-i18n="branch.one">${branchOne}</option>
        <option value="Branch 2" data-i18n="branch.two">${branchTwo}</option>
        <option value="All branches" data-i18n="branch.all">${branchAll}</option>
      </select>
      <div class="user-info">
        <div class="avatar">${avatarLabel}</div>
        <div class="user-details">
          <div>${currentUser.name}</div>
          <span>${roleTitle}</span>
        </div>
      </div>
      <a href="../index.html" class="signout-link"><span class="back-arrow">←</span> <span data-i18n="action.signout">${signoutLabel}</span></a>
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", renderSidebar);
document.addEventListener("gym:languagechange", renderSidebar);
