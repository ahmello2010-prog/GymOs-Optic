function isPlatformAdminPreferencePage() {
    return /\/(?:super-admin|admin-login)\.html$/i.test(window.location.pathname);
}

// تطبيق الثيم المحفوظ عند تحميل الملف في رأس الصفحة.
function initializeTheme() {
    const rawKey = isPlatformAdminPreferencePage() ? "gym_admin_theme" : "gym_theme";
    const key = window.GYM_DEMO ? window.GYM_DEMO.storageKey(rawKey) : rawKey;
    const savedTheme = localStorage.getItem(key);
    const theme = savedTheme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
}

// تغيير الثيم وحفظ اختيار المستخدم.
function setTheme(theme) {
    if (theme !== "light" && theme !== "dark") return;

    document.documentElement.setAttribute("data-theme", theme);
    const rawKey = isPlatformAdminPreferencePage() ? "gym_admin_theme" : "gym_theme";
    const key = window.GYM_DEMO ? window.GYM_DEMO.storageKey(rawKey) : rawKey;
    localStorage.setItem(key, theme);
    document.dispatchEvent(new CustomEvent("gym:themechange", { detail: { theme } }));
}

initializeTheme();
window.addEventListener("storage", (event) => {
    const rawKey = isPlatformAdminPreferencePage() ? "gym_admin_theme" : "gym_theme";
    const key = window.GYM_DEMO ? window.GYM_DEMO.storageKey(rawKey) : rawKey;
    if (event.storageArea !== localStorage || (event.key !== key && event.key !== null)) return;
    initializeTheme();
    document.dispatchEvent(new CustomEvent("gym:themechange", {
        detail: { theme: document.documentElement.getAttribute("data-theme") }
    }));
});

// دوال التحكم في النوافذ المنبثقة (Modals)
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = "flex";
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = "none";
}

// التبديل بين الشاشات الفرعية داخل نفس الصفحة
function switchView(viewId) {
    document.querySelectorAll(".sub-view").forEach((el) => el.classList.remove("active"));
    const target = document.getElementById(viewId);
    if (target) target.classList.add("active");
}

// التبديل بين التبويبات (Tabs) وتحديث الزر النشط
function switchTab(btnElement, tabContentId) {
    const parent = btnElement.parentElement;
    parent.querySelectorAll(".tab-btn").forEach((btn) => btn.classList.remove("active"));
    btnElement.classList.add("active");
    switchView(tabContentId);
}

// دالة مساعدة لتوليد شارة الحالة باللون المناسب تلقائياً
function renderStatusBadge(status) {
    const map = {
        Active: "badge-green",
        Paid: "badge-green",
        Granted: "badge-green",
        Converted: "badge-green",
        Present: "badge-green",
        Joined: "badge-green",
        Expired: "badge-red",
        Overdue: "badge-red",
        Lost: "badge-red",
        Absent: "badge-red",
        Suspended: "badge-red",
        "Expiring soon": "badge-yellow",
        "Ending soon": "badge-yellow",
        Pending: "badge-yellow",
        Partial: "badge-yellow",
        Exception: "badge-yellow",
        Late: "badge-yellow",
        "Follow up": "badge-yellow",
        Invited: "badge-yellow",
        Frozen: "badge-blue",
        Hidden: "badge-blue",
        Refunded: "badge-blue",
        Interested: "badge-blue",
        Cold: "badge-blue"
    };
    const badgeClass = map[status] || "badge-blue";
    return `<span class="badge ${badgeClass}">${status}</span>`;
}
