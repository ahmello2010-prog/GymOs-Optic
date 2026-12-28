// البيانات التجريبية للنظام - مفصولة تماماً عن منطق العرض (Mock Data)
const MOCK_DATA = {
    // الحسابات والصلاحيات (من الصور 24، 30، 31، 32، 42، 45)
    roles: {
        "OWN-01": { id: "OWN-01", name: "Ahmed", title: "OWN-01 · Owner", avatar: "A", roleKey: "owner" },
        "REC-01": { id: "REC-01", name: "Mariam", title: "ST-01 · Receptionist", avatar: "M", roleKey: "reception" },
        "ST-04": { id: "ST-04", name: "Dina", title: "ST-04 · Accountant", avatar: "D", roleKey: "accountant" },
        "ST-05": { id: "ST-05", name: "Hany", title: "ST-05 · Trainer", avatar: "H", roleKey: "trainer" }
    },

    // قائمة الأعضاء التجريبية (من الصور 13، 23، 50)
    members: [
        {
            id: "M-0412",
            name: "Omar Tarek",
            phone: "0102 345 6789",
            email: "omar.tarek@gmail.com",
            dob: "16 Jan 2001",
            gender: "Male",
            plan: "Standard Plan",
            status: "Expired",
            lastVisit: "3 Nov 2026",
            joined: "14 Mar 2025",
            branch: "Branch 1",
            emergency: "Mona Tarek · 0111 222 3344",
            notes: "Prefers evening training. PT add-on with coach Ahmed twice a week."
        },
        {
            id: "M-1004",
            name: "Huda Ali",
            phone: "0106 221 9087",
            email: "huda.ali@example.com",
            dob: "22 May 1998",
            gender: "Female",
            plan: "Standard Plan",
            status: "Expired",
            lastVisit: "25 Nov 2026",
            joined: "10 Jan 2026",
            branch: "Branch 1",
            emergency: "Sara Ali · 0100 111 2233",
            notes: ""
        },
        {
            id: "M-1048",
            name: "Nour Hassan",
            phone: "0110 456 7823",
            email: "nour.h@example.com",
            dob: "04 Sep 1999",
            gender: "Female",
            plan: "Premium Plan",
            status: "Frozen",
            lastVisit: "18 Nov 2026",
            joined: "02 Feb 2026",
            branch: "Branch 1",
            emergency: "Tarek Hassan · 0122 333 4455",
            notes: "Frozen until 15 Jan 2027 (19 days left)."
        },
        {
            id: "M-1050",
            name: "Karim Nabil",
            phone: "0102 887 1190",
            email: "karim.n@example.com",
            dob: "11 Nov 1996",
            gender: "Male",
            plan: "Standard Plan",
            status: "Expiring soon",
            lastVisit: "26 Nov 2026",
            joined: "15 Mar 2026",
            branch: "Branch 1",
            emergency: "Nabil Adel · 0111 444 5566",
            notes: ""
        },
        {
            id: "M-1088",
            name: "Salma Adel",
            phone: "0115 902 3345",
            email: "salma.a@example.com",
            dob: "30 Jul 2000",
            gender: "Female",
            plan: "Standard Plan",
            status: "Active",
            lastVisit: "27 Nov 2026",
            joined: "20 Apr 2026",
            branch: "Branch 1",
            emergency: "Mona Adel · 0109 888 7766",
            notes: ""
        },
        {
            id: "M-1093",
            name: "Menna Samy",
            phone: "0109 663 2210",
            email: "menna.s@example.com",
            dob: "19 Dec 1997",
            gender: "Female",
            plan: "3-Month Plan",
            status: "Active",
            lastVisit: "27 Nov 2026",
            joined: "05 May 2026",
            branch: "Branch 1",
            emergency: "Samy Ali · 0101 222 9988",
            notes: ""
        }
    ],
    // الباقات المتاحة (من الصورة 36)
    plans: [
        {
            id: "PL-01",
            name: "Monthly",
            duration: "1 month",
            price: 400,
            freezeDays: 7,
            activeMembers: 112,
            status: "Active"
        },
        {
            id: "PL-02",
            name: "3-Month Plan",
            duration: "3 months",
            price: 1200,
            freezeDays: 14,
            activeMembers: 74,
            status: "Active"
        },
        {
            id: "PL-03",
            name: "6-Month Plan",
            duration: "6 months",
            price: 2400,
            freezeDays: 30,
            activeMembers: 41,
            status: "Active"
        },
        {
            id: "PL-04",
            name: "Yearly",
            duration: "12 months",
            price: 4200,
            freezeDays: 45,
            activeMembers: 21,
            status: "Active"
        },
        {
            id: "PL-05",
            name: "Student Monthly",
            duration: "1 month",
            price: 300,
            freezeDays: 7,
            activeMembers: 0,
            status: "Hidden"
        }
    ],

    // سجل المدفوعات (من الصورة 16)
    payments: [
        {
            member: "Mariam Hassan",
            phone: "01X 8842 5910",
            plan: "3-Month Plan",
            amount: 1200,
            method: "Cash",
            date: "27 Nov 2026",
            status: "Paid"
        },
        {
            member: "Youssef Adel",
            phone: "01X 7721 4408",
            plan: "Monthly",
            amount: 400,
            method: "Card",
            date: "27 Nov 2026",
            status: "Paid"
        },
        {
            member: "Sara Ibrahim",
            phone: "01X 3310 8827",
            plan: "6-Month Plan",
            amount: 2400,
            method: "Transfer",
            date: "26 Nov 2026",
            status: "Paid"
        },
        {
            member: "Dina Kamal",
            phone: "01X 5519 2073",
            plan: "3-Month Plan",
            amount: 600,
            method: "Cash",
            date: "26 Nov 2026",
            status: "Partial"
        },
        {
            member: "Hany Mostafa",
            phone: "01X 6642 1130",
            plan: "Monthly",
            amount: 400,
            method: "Wallet",
            date: "25 Nov 2026",
            status: "Paid"
        },
        {
            member: "Mahmoud Ali",
            phone: "01X 2208 7731",
            plan: "Monthly",
            amount: 0,
            method: "Refund",
            date: "25 Nov 2026",
            status: "Refunded"
        }
    ]
};

const NORMAL_STAFF_STORAGE_KEY = "gym_normal_staff_list_v1";

const DEFAULT_NORMAL_STAFF_LIST = [
    {
        id: "OWN-01",
        name: "Ahmed",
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
    },
    {
        id: "REC-01",
        name: "Mariam",
        role: "Receptionist",
        roleKey: "reception",
        access: ["Members", "Subscriptions", "Payments", "Check-in", "Renewals"],
        accessLabel: "Registration (Members), Subscriptions, Payments, Check-in, Renewals",
        status: "Active"
    },
    {
        id: "ST-02",
        name: "Youssef",
        role: "Receptionist",
        roleKey: "reception",
        access: ["Leads", "Subscriptions", "Renewals"],
        accessLabel: "Leads, Subscriptions, Renewals",
        status: "Active"
    },
    {
        id: "ST-03",
        name: "Sara",
        role: "Receptionist",
        roleKey: "reception",
        access: ["Check-in"],
        accessLabel: "Check-in only",
        status: "Active"
    },
    {
        id: "ST-04",
        name: "Dina",
        role: "Accountant",
        roleKey: "accountant",
        access: ["Reports", "Expenses", "Withdrawals", "Salaries"],
        accessLabel: "Reports, Expenses, Withdrawals, Salaries",
        status: "Active"
    },
    {
        id: "ST-05",
        name: "Hany",
        role: "Trainer",
        roleKey: "trainer",
        access: ["My classes", "Members", "Check-in"],
        accessLabel: "My classes, Members, Check-in",
        status: "Active"
    },
    {
        id: "ST-06",
        name: "Mahmoud",
        role: "Cleaner",
        roleKey: "reception",
        access: [],
        accessLabel: "No pages yet",
        status: "Invited"
    }
];

function inferStaffRoleKey(st) {
    if (st.id === "OWN-01") return "owner";
    const roleLower = String(st.role || "").toLowerCase();
    if (st.roleKey) return st.roleKey;
    if (roleLower.includes("owner")) return "owner";
    if (roleLower.includes("account")) return "accountant";
    if (roleLower.includes("train") || roleLower.includes("coach")) return "trainer";
    return "reception";
}

function buildRolesMapFromStaffList(list) {
    const roles = {};
    (Array.isArray(list) ? list : []).forEach((st) => {
        if (!st || !st.id) return;
        const roleKey = inferStaffRoleKey(st);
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
            role: st.role || "Staff",
            title: `${st.id} · ${st.role || "Staff"}`,
            avatar: initials || "U",
            roleKey,
            shiftHours: Number(st.shiftHours) > 0 ? Number(st.shiftHours) : 8,
            access: Array.isArray(st.access) ? st.access.slice() : [],
            sensitiveActions: Array.isArray(st.sensitiveActions) ? st.sensitiveActions.slice() : [],
            status: st.status || "Active"
        };
    });
    return roles;
}

window.GYM_STAFF_STORE = {
    getDefaultNormalStaff() {
        return DEFAULT_NORMAL_STAFF_LIST.map((st) => ({
            ...st,
            shiftHours: Number(st.shiftHours) > 0 ? Number(st.shiftHours) : 8,
            access: Array.isArray(st.access) ? st.access.slice() : []
        }));
    },

    getStaffList() {
        if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) {
            if (typeof window.GYM_DEMO.getStoredDemoStaffList === "function") {
                const stored = window.GYM_DEMO.getStoredDemoStaffList();
                if (stored && stored.length) return stored.slice();
            }
            const ws = window.GYM_DEMO.getActiveWorkspace();
            if (ws && Array.isArray(ws.staff) && ws.staff.length) return ws.staff.slice();
            if (typeof window.GYM_DEMO.getStaticDemoStaff === "function") {
                return window.GYM_DEMO.getStaticDemoStaff();
            }
            return [];
        }
        return [];
    },

    saveStaffList(list) {
        const cleanList = Array.isArray(list) ? list.slice() : [];
        if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) {
            if (typeof window.GYM_DEMO.saveStoredDemoStaffList === "function") {
                window.GYM_DEMO.saveStoredDemoStaffList(cleanList);
            }
            window.GYM_DEMO.updateActiveWorkspace((ws) => {
                ws.staff = cleanList;
            });
            MOCK_DATA.roles = window.GYM_DEMO.getDemoRolesMap();
            return;
        }
        MOCK_DATA.roles = { "OWN-01": { id: "OWN-01", name: "Owner", title: "Owner", avatar: "O", roleKey: "owner", shiftHours: 8 } };
    },

    deleteStaffById(staffId) {
        const cleanId = String(staffId || "").trim().toUpperCase();
        if (!cleanId || cleanId === "OWN-01") return false;
        const current = this.getStaffList();
        const next = current.filter((st) => String(st.id || "").trim().toUpperCase() !== cleanId);
        if (next.length === current.length) return false;
        this.saveStaffList(next);

        const roleKeyName = window.GYM_DEMO ? window.GYM_DEMO.storageKey("gym_user_role") : "gym_user_role";
        try {
            const activeRole = String(localStorage.getItem(roleKeyName) || "").trim().toUpperCase();
            if (activeRole === cleanId) {
                localStorage.setItem(roleKeyName, "OWN-01");
            }
        } catch (_err) {
            // Ignore
        }
        return true;
    },

    authenticateNormalStaff(staffId, password) {
        if (!(window.GYM_DEMO && window.GYM_DEMO.isDemoMode())) {
            return { ok: false, errorCode: "supabase_auth_required" };
        }
        const cleanId = String(staffId || "").trim().toUpperCase();
        const list = this.getStaffList();
        const match = list.find((st) => String(st.id || "").trim().toUpperCase() === cleanId);
        if (!match) {
            return { ok: false, errorCode: "staff_not_found" };
        }
        if (match.password && String(match.password) !== String(password || "")) {
            return { ok: false, errorCode: "wrong_password" };
        }
        if (!String(password || "").trim()) {
            return { ok: false, errorCode: "wrong_password" };
        }
        try {
            localStorage.setItem("gym_user_role", match.id);
        } catch (_err) {
            // Ignore
        }
        return { ok: true, staff: match };
    },

    syncRoles() {
        if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) {
            const demoWorkspace = window.GYM_DEMO.getActiveWorkspace();
            MOCK_DATA.roles = window.GYM_DEMO.getDemoRolesMap();
            MOCK_DATA.members = demoWorkspace ? demoWorkspace.members.slice() : [];
            MOCK_DATA.plans = demoWorkspace && Array.isArray(demoWorkspace.plans) ? demoWorkspace.plans.slice() : [];
            MOCK_DATA.payments = demoWorkspace ? demoWorkspace.payments.slice() : [];
        } else {
            if (!MOCK_DATA.roles || typeof MOCK_DATA.roles !== "object" || Object.keys(MOCK_DATA.roles).length === 0) {
                MOCK_DATA.roles = { "OWN-01": { id: "OWN-01", name: "Owner", title: "Owner", avatar: "O", roleKey: "owner" } };
            }
            if (window.GYM_PLANS_STORE) {
                MOCK_DATA.plans = window.GYM_PLANS_STORE.getPlans();
            }
            if (window.GYM_ATTENDANCE_STORE) {
                MOCK_DATA.members = window.GYM_ATTENDANCE_STORE.getMembers();
            }
        }
    }
};

const NORMAL_PLANS_STORAGE_KEY = "gym_normal_plans_v1";
const DEFAULT_NORMAL_PLANS = MOCK_DATA.plans.map((p) => ({ ...p }));

window.GYM_PLANS_STORE = {
    getPlans() {
        if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) {
            const ws = window.GYM_DEMO.getActiveWorkspace();
            return ws && Array.isArray(ws.plans) ? ws.plans.slice() : [];
        }
        try {
            const raw = localStorage.getItem(NORMAL_PLANS_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (_err) {
            // Fallback to defaults
        }
        return DEFAULT_NORMAL_PLANS.map((p) => ({ ...p }));
    },

    getActivePlans() {
        return this.getPlans().filter((p) => p && p.status !== "Hidden");
    },

    savePlans(list) {
        const cleanList = Array.isArray(list) ? list.slice() : [];
        MOCK_DATA.plans = cleanList.slice();
        if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) {
            window.GYM_DEMO.updateActiveWorkspace((ws) => {
                ws.plans = cleanList;
            });
            return;
        }
        try {
            localStorage.setItem(NORMAL_PLANS_STORAGE_KEY, JSON.stringify(cleanList));
        } catch (_err) {
            // Ignore storage errors
        }
    },

    canManagePlans() {
        const isDemo = Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
        const roleKeyName = isDemo ? window.GYM_DEMO.storageKey("gym_user_role") : "gym_user_role";
        const savedRoleId = localStorage.getItem(roleKeyName) || "OWN-01";
        const rolesMap = isDemo ? window.GYM_DEMO.getDemoRolesMap() : MOCK_DATA.roles;
        const user = rolesMap && rolesMap[savedRoleId];
        if (!user) return savedRoleId === "OWN-01";
        if (user.id === "OWN-01" || user.roleKey === "owner") return true;
        if (Array.isArray(user.access)) {
            return user.access.includes("Subscriptions") || user.access.includes("Everything");
        }
        const roleLower = String(user.role || "").toLowerCase();
        return roleLower.includes("manager") || roleLower.includes("مدير");
    }
};

const NORMAL_MEMBERS_STORAGE_KEY = "gym_normal_members_v1";
const NORMAL_CHECKINS_STORAGE_KEY = "gym_normal_checkins_v1";
const NORMAL_ATTENDANCE_STORAGE_KEY = "gym_normal_attendance_v1";

const DEFAULT_NORMAL_MEMBERS = MOCK_DATA.members.map((m) => ({
    ...m,
    subscriptions: Array.isArray(m.subscriptions) ? m.subscriptions.slice() : []
}));

const DEFAULT_NORMAL_CHECKINS = [
    { memberId: "M-1042", memberName: "Omar Tarek", date: "27 Nov 2026", time: "10:14 AM", method: "QR", branch: "Branch 1", status: "Active" },
    { memberId: "M-1019", memberName: "Salma Adel", date: "27 Nov 2026", time: "10:02 AM", method: "QR", branch: "Branch 1", status: "Active" },
    { memberId: "M-0988", memberName: "Karim Nabil", date: "27 Nov 2026", time: "9:47 AM", method: "Manual", branch: "Branch 1", status: "Exception" },
    { memberId: "M-1048", memberName: "Nour Hassan", date: "27 Nov 2026", time: "9:31 AM", method: "QR", branch: "Branch 1", status: "Frozen" },
    { memberId: "M-0912", memberName: "Menna Samy", date: "27 Nov 2026", time: "9:12 AM", method: "QR", branch: "Branch 1", status: "Active" },
    { memberId: "M-1003", memberName: "Bassem Gamal", date: "27 Nov 2026", time: "8:55 AM", method: "Manual", branch: "Branch 1", status: "Expired" }
];

const DEFAULT_NORMAL_ATTENDANCE = [
    { memberId: "M-1042", member: "Omar Tarek", mobile: "0102 331 4568", plan: "3-Month Plan", checkin: "7:31 PM", status: "Present" },
    { memberId: "M-0988", member: "Karim Nabil", mobile: "0106 998 2210", plan: "Monthly", checkin: "8:47 PM", status: "Late" },
    { memberId: "M-1019", member: "Salma Adel", mobile: "0111 445 8890", plan: "6-Month Plan", checkin: "6:58 PM", status: "Present" },
    { memberId: "M-1048", member: "Nour Hassan", mobile: "0114 447 6650", plan: "3-Month Plan", checkin: "7:20 PM", status: "Present" },
    { memberId: "M-0912", member: "Menna Samy", mobile: "0109 552 7714", plan: "Monthly", checkin: "7:58 PM", status: "Present" },
    { memberId: "M-1003", member: "Bassem Gamal", mobile: "0122 810 4466", plan: "6-Month Plan", checkin: "—", status: "Absent" },
    { memberId: "M-0960", member: "Mariam Hassan", mobile: "0110 884 2590", plan: "3-Month Plan", checkin: "6:40 PM", status: "Present" },
    { memberId: "M-0944", member: "Youssef Adel", mobile: "0110 772 4408", plan: "Monthly", checkin: "8:15 PM", status: "Expired" }
];

// Normal workspaces must never fall back to fixture names, amounts, or counts.
// Demo mode owns its own isolated dataset in demo-mode.js.
if (!(window.GYM_DEMO && window.GYM_DEMO.isDemoMode())) {
    MOCK_DATA.roles = {
        "OWN-01": { id: "OWN-01", name: "Owner", title: "Owner", avatar: "O", roleKey: "owner" }
    };
    MOCK_DATA.members.length = 0;
    MOCK_DATA.plans.length = 0;
    MOCK_DATA.payments.length = 0;
    DEFAULT_NORMAL_STAFF_LIST.length = 0;
    DEFAULT_NORMAL_PLANS.length = 0;
    DEFAULT_NORMAL_MEMBERS.length = 0;
    DEFAULT_NORMAL_CHECKINS.length = 0;
    DEFAULT_NORMAL_ATTENDANCE.length = 0;
}

window.GYMOS_SESSION_CONFIG = window.GYMOS_SESSION_CONFIG || {
    // 2 hours (120 minutes) session duration
    durationMs: 120 * 60 * 1000,
    getExpiresAtMs(checkedInAt) {
        const startMs = checkedInAt instanceof Date ? checkedInAt.getTime() : new Date(checkedInAt || 0).getTime();
        if (Number.isNaN(startMs) || startMs <= 0) return 0;
        return startMs + this.durationMs;
    },
    formatRemaining(remainingMs) {
        const totalSec = Math.max(0, Math.ceil(Number(remainingMs || 0) / 1000));
        const hrs = Math.floor(totalSec / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;
        if (this.durationMs >= 3600000 || hrs > 0) {
            return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
        }
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
};

function formatCurrentCheckinTime() {
    if (window.GYM_DEMO && typeof window.GYM_DEMO.formatTimeNow === "function") {
        return window.GYM_DEMO.formatTimeNow();
    }
    return new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function formatCurrentCheckinDate() {
    if (window.GYM_DEMO && typeof window.GYM_DEMO.formatShortDate === "function") {
        return window.GYM_DEMO.formatShortDate();
    }
    return new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

window.GYM_ATTENDANCE_STORE = {
    isSessionActive(record, nowMs = Date.now()) {
        if (!record || record.checkedOutAt) return false;
        const expiresAtMs = window.GYMOS_SESSION_CONFIG.getExpiresAtMs(record.checkedInAt);
        if (!expiresAtMs) return false;
        return nowMs < expiresAtMs;
    },

    getMembers() {
        if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) {
            const ws = window.GYM_DEMO.getActiveWorkspace();
            return ws && Array.isArray(ws.members) ? ws.members.slice() : [];
        }
        try {
            const raw = localStorage.getItem(NORMAL_MEMBERS_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (_err) {
            // Fallback to defaults
        }
        return DEFAULT_NORMAL_MEMBERS.map((m) => ({
            ...m,
            subscriptions: Array.isArray(m.subscriptions) ? m.subscriptions.slice() : []
        }));
    },

    saveMembers(list) {
        const cleanList = Array.isArray(list) ? list.slice() : [];
        MOCK_DATA.members = cleanList.slice();
        if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) {
            window.GYM_DEMO.updateActiveWorkspace((ws) => {
                ws.members = cleanList;
            });
            return;
        }
        try {
            localStorage.setItem(NORMAL_MEMBERS_STORAGE_KEY, JSON.stringify(cleanList));
        } catch (_err) {
            // Ignore storage errors
        }
    },

    getCheckins() {
        const nowMs = Date.now();
        if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) {
            const ws = window.GYM_DEMO.getActiveWorkspace();
            const list = ws && Array.isArray(ws.checkins) ? ws.checkins : [];
            return list.filter((rec) => this.isSessionActive(rec, nowMs));
        }
        try {
            const raw = localStorage.getItem(NORMAL_CHECKINS_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed.filter((rec) => this.isSessionActive(rec, nowMs));
            }
        } catch (_err) {
            // Fallback to defaults
        }
        return DEFAULT_NORMAL_CHECKINS.map((c) => ({ ...c })).filter((rec) => this.isSessionActive(rec, nowMs));
    },

    getAttendance() {
        if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) {
            const ws = window.GYM_DEMO.getActiveWorkspace();
            return ws && Array.isArray(ws.attendance) ? ws.attendance.slice() : [];
        }
        try {
            const raw = localStorage.getItem(NORMAL_ATTENDANCE_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (_err) {
            // Fallback to defaults
        }
        return DEFAULT_NORMAL_ATTENDANCE.map((a) => ({ ...a }));
    },

    getCurrentStaffDisplay() {
        const isDemo = Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
        const roleKeyName = isDemo ? window.GYM_DEMO.storageKey("gym_user_role") : "gym_user_role";
        const savedRoleId = localStorage.getItem(roleKeyName) || "OWN-01";
        const rolesMap = isDemo ? window.GYM_DEMO.getDemoRolesMap() : MOCK_DATA.roles;
        const user = rolesMap && rolesMap[savedRoleId];
        if (!user) return savedRoleId;
        return `${user.name} (${user.role || user.id})`;
    },

    recordCheckin(member, options) {
        if (!member || !member.id) return null;
        const opts = options || {};
        const method = opts.method || "QR";
        const isException = Boolean(opts.isException);
        const nowIso = new Date().toISOString();
        const recordId = `ATT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const nowTime = formatCurrentCheckinTime();
        const todayShort = formatCurrentCheckinDate();
        const staffName = this.getCurrentStaffDisplay();

        const checkinRecord = {
            id: recordId,
            memberId: member.id,
            memberName: member.name,
            date: todayShort,
            checkedInAt: nowIso,
            checkedOutAt: null,
            time: nowTime,
            method,
            branch: member.branch || "Branch 1",
            status: isException ? "Exception" : "Active",
            confirmedBy: staffName,
            reason: opts.reason || "",
            note: opts.note || ""
        };

        const attendanceRecord = {
            id: recordId,
            memberId: member.id,
            member: member.name,
            mobile: member.phone || "—",
            plan: member.plan || "None",
            checkin: nowTime,
            date: todayShort,
            checkedInAt: nowIso,
            checkedOutAt: null,
            method,
            confirmedBy: staffName,
            status: isException ? "Exception" : "Present"
        };

        if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) {
            window.GYM_DEMO.updateActiveWorkspace((ws) => {
                if (!Array.isArray(ws.checkins)) ws.checkins = [];
                if (!Array.isArray(ws.attendance)) ws.attendance = [];
                ws.checkins.unshift(checkinRecord);
                ws.attendance.unshift(attendanceRecord);
                const mIdx = (ws.members || []).findIndex((x) => x.id === member.id);
                if (mIdx >= 0) {
                    ws.members[mIdx].lastVisit = todayShort;
                }
            });
            MOCK_DATA.members = this.getMembers();
            return { checkinRecord, attendanceRecord };
        }

        const checkins = this.getCheckins();
        checkins.unshift(checkinRecord);
        const attendance = this.getAttendance();
        attendance.unshift(attendanceRecord);
        const members = this.getMembers();
        const mIdx = members.findIndex((x) => x.id === member.id);
        if (mIdx >= 0) {
            members[mIdx].lastVisit = todayShort;
        }
        try {
            localStorage.setItem(NORMAL_CHECKINS_STORAGE_KEY, JSON.stringify(checkins));
            localStorage.setItem(NORMAL_ATTENDANCE_STORAGE_KEY, JSON.stringify(attendance));
            localStorage.setItem(NORMAL_MEMBERS_STORAGE_KEY, JSON.stringify(members));
        } catch (_err) {
            // Ignore storage errors
        }
        MOCK_DATA.members = members;
        return { checkinRecord, attendanceRecord };
    },

    checkOut(recordId, memberId) {
        const nowIso = new Date().toISOString();
        const matchRow = (row) => {
            if (!row) return false;
            if (recordId && row.id) return row.id === recordId;
            return Boolean(memberId && row.memberId === memberId && !row.checkedOutAt);
        };
        if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) {
            window.GYM_DEMO.updateActiveWorkspace((ws) => {
                if (Array.isArray(ws.checkins)) {
                    ws.checkins = ws.checkins.filter((row) => !matchRow(row));
                }
                if (Array.isArray(ws.attendance)) {
                    ws.attendance = ws.attendance.map((row) => (matchRow(row) ? { ...row, checkedOutAt: nowIso } : row));
                }
            });
            return true;
        }

        try {
            const rawCheckins = JSON.parse(localStorage.getItem(NORMAL_CHECKINS_STORAGE_KEY) || "[]");
            if (Array.isArray(rawCheckins)) {
                localStorage.setItem(NORMAL_CHECKINS_STORAGE_KEY, JSON.stringify(rawCheckins.filter((row) => !matchRow(row))));
            }
            const rawAtt = JSON.parse(localStorage.getItem(NORMAL_ATTENDANCE_STORAGE_KEY) || "[]");
            if (Array.isArray(rawAtt)) {
                localStorage.setItem(
                    NORMAL_ATTENDANCE_STORAGE_KEY,
                    JSON.stringify(rawAtt.map((row) => (matchRow(row) ? { ...row, checkedOutAt: nowIso } : row)))
                );
            }
        } catch (_err) {
            // Ignore storage errors
        }
        return true;
    }
};

window.GYM_MODULE_SETTINGS = {
    getSettings() {
        try {
            if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode() && typeof window.GYM_DEMO.getDemoSettings === "function") {
                return window.GYM_DEMO.getDemoSettings();
            }
            const key = window.GYM_DEMO ? window.GYM_DEMO.storageKey("gym_settings_data") : "gym_settings_data";
            const raw = localStorage.getItem(key);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === "object") return parsed;
            }
        } catch (_err) {
            // Ignore
        }
        return {};
    },
    isTrainersEnabled() {
        const s = this.getSettings();
        return s.enableTrainers !== false;
    },
    getDefaultPtCommission() {
        const s = this.getSettings();
        const val = Number(s.defaultPtCommission);
        return Number.isFinite(val) && val >= 0 && val <= 100 ? val : 40;
    }
};

window.GYM_STAFF_STORE.getCurrentUserProfile = function getCurrentUserProfile() {
    const isDemo = Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
    const roleKeyName = isDemo ? window.GYM_DEMO.storageKey("gym_user_role") : "gym_user_role";
    const savedRoleId = localStorage.getItem(roleKeyName) || "OWN-01";
    const rolesMap = isDemo ? window.GYM_DEMO.getDemoRolesMap() : (MOCK_DATA && MOCK_DATA.roles ? MOCK_DATA.roles : {});
    return (rolesMap && rolesMap[savedRoleId]) || (savedRoleId === "OWN-01" ? { id: "OWN-01", name: "Owner", role: "Owner", roleKey: "owner", shiftHours: 8, access: ["Everything"] } : { id: savedRoleId, name: savedRoleId, role: "Staff", roleKey: "reception", shiftHours: 8, access: [] });
};

window.GYM_STAFF_STORE.isCurrentUserTrainer = function isCurrentUserTrainer() {
    const prof = this.getCurrentUserProfile();
    if (!prof) return false;
    if (prof.id === "OWN-01" || prof.roleKey === "owner" || prof.roleKey === "manager") return false;
    const acc = Array.isArray(prof.access) ? prof.access : [];
    if (acc.includes("Everything") || acc.includes("Staff & access")) return false;
    const roleKey = String(prof.roleKey || "").toLowerCase();
    const roleLabel = String(prof.role || "").toLowerCase();
    if (roleKey === "trainer") return true;
    if (roleLabel.includes("trainer") || roleLabel.includes("coach") || roleLabel.includes("مدرب")) {
        return !acc.includes("Subscriptions") && !acc.includes("Payments");
    }
    return false;
};

window.GYM_STAFF_STORE.canManagePtPlans = function canManagePtPlans() {
    if (this.isCurrentUserTrainer()) return false;
    return !window.GYM_PLANS_STORE || window.GYM_PLANS_STORE.canManagePlans();
};

const NORMAL_PT_PLANS_STORAGE_KEY = "gym_normal_pt_plans_v1";
const NORMAL_PT_ACTIVE_SESSIONS_KEY = "gym_normal_pt_active_sessions_v1";
const NORMAL_PT_SESSIONS_LOG_KEY = "gym_normal_pt_sessions_log_v1";
const NORMAL_MEMBER_PT_PKGS_KEY = "gym_normal_member_pt_packages_v1";

window.GYM_PT_STORE = {
    isDemo() {
        return Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
    },

    computeCommission(pkg) {
        if (window.GYM_DEMO && typeof window.GYM_DEMO.computePtCommissionAmounts === "function") {
            return window.GYM_DEMO.computePtCommissionAmounts(pkg);
        }
        const p = pkg || {};
        const sessions = Math.max(1, Number(p.sessions || p.sessionsTotal || 1));
        const price = Math.max(0, Number(p.price || 0));
        const cType = p.commissionType || "percent";
        const cVal = Math.max(0, Number(p.commissionValue ?? p.commissionPct ?? 40));
        const sessionValue = Math.round(price / sessions);
        let perSession = 0;
        let perPackage = 0;
        if (cType === "fixed_session") {
            perSession = Math.round(cVal);
            perPackage = Math.round(cVal * sessions);
        } else if (cType === "fixed_package") {
            perPackage = Math.round(cVal);
            perSession = Math.round(cVal / sessions);
        } else {
            perPackage = Math.round((price * cVal) / 100);
            perSession = Math.round((sessionValue * cVal) / 100);
        }
        return { sessions, price, sessionValue, commissionType: cType, commissionValue: cVal, perSession, perPackage };
    },

    formatCommissionRule(pkg, isAr) {
        const calc = this.computeCommission(pkg);
        if (calc.commissionType === "fixed_session") {
            return isAr ? `${calc.commissionValue.toLocaleString()} ج.م / جلسة` : `${calc.commissionValue.toLocaleString()} EGP / session`;
        }
        if (calc.commissionType === "fixed_package") {
            return isAr ? `${calc.commissionValue.toLocaleString()} ج.م / باقة` : `${calc.commissionValue.toLocaleString()} EGP / pack`;
        }
        return isAr ? `${calc.commissionValue}% (${calc.perSession.toLocaleString()} ج.م/جلسة)` : `${calc.commissionValue}% (${calc.perSession.toLocaleString()} EGP/ses)`;
    },

    getPtPlans() {
        if (this.isDemo()) {
            const ws = window.GYM_DEMO.ensureRichDemoWorkspace();
            return ws && Array.isArray(ws.ptPlans) ? ws.ptPlans.slice() : [];
        }
        try {
            const raw = JSON.parse(localStorage.getItem(NORMAL_PT_PLANS_STORAGE_KEY) || "[]");
            return Array.isArray(raw) ? raw : [];
        } catch (_err) {
            return [];
        }
    },

    getActivePtPlans() {
        return this.getPtPlans().filter((p) => p && p.status !== "Hidden");
    },

    savePtPlans(list) {
        const cleanList = Array.isArray(list) ? list.slice() : [];
        if (this.isDemo()) {
            window.GYM_DEMO.updateActiveWorkspace((ws) => {
                ws.ptPlans = cleanList;
            });
            return cleanList;
        }
        try {
            localStorage.setItem(NORMAL_PT_PLANS_STORAGE_KEY, JSON.stringify(cleanList));
        } catch (_err) {
            // Ignore
        }
        return cleanList;
    },

    _getNormalMemberPtMap() {
        try {
            const parsed = JSON.parse(localStorage.getItem(NORMAL_MEMBER_PT_PKGS_KEY) || "{}");
            return parsed && typeof parsed === "object" ? parsed : {};
        } catch (_err) {
            return {};
        }
    },

    _saveNormalMemberPtMap(map) {
        try {
            localStorage.setItem(NORMAL_MEMBER_PT_PKGS_KEY, JSON.stringify(map || {}));
        } catch (_err) {
            // Ignore
        }
    },

    getMemberPtPackages(memberOrId, trainerId) {
        if (!memberOrId) return [];
        const cleanTid = trainerId ? String(trainerId).trim().toUpperCase() : "";
        let pkgs = [];
        if (this.isDemo()) {
            const member = typeof memberOrId === "object"
                ? memberOrId
                : ((window.GYM_DEMO.getActiveWorkspace()?.members || []).find((m) => m.id === memberOrId) || null);
            pkgs = member && Array.isArray(member.ptPackages) ? member.ptPackages : [];
        } else {
            const memberId = typeof memberOrId === "object" ? (memberOrId.dbId || memberOrId.id) : memberOrId;
            const livePkgs = typeof memberOrId === "object" && Array.isArray(memberOrId.ptPackages) ? memberOrId.ptPackages : null;
            if (livePkgs) {
                pkgs = livePkgs;
            } else {
                const map = this._getNormalMemberPtMap();
                pkgs = Array.isArray(map[memberId]) ? map[memberId] : [];
            }
        }
        return pkgs.filter((pkg) => {
            if (!pkg) return false;
            if (!cleanTid) return true;
            const pkgTid = String(pkg.trainerId || "").trim().toUpperCase();
            const pkgCode = String(pkg.trainerStaffCode || "").trim().toUpperCase();
            return pkgTid === cleanTid || (pkgCode && pkgCode === cleanTid);
        });
    },

    getTrainerPtMembers(trainerId) {
        const cleanTid = String(trainerId || "").trim().toUpperCase();
        if (this.isDemo()) {
            const ws = window.GYM_DEMO.ensureRichDemoWorkspace();
            const members = Array.isArray(ws?.members) ? ws.members : [];
            return members
                .map((m) => {
                    const pkgs = this.getMemberPtPackages(m, cleanTid);
                    if (!pkgs.length) return null;
                    const rem = pkgs.reduce((s, p) => s + Math.max(0, Number(p.sessionsRemaining || 0)), 0);
                    const tot = pkgs.reduce((s, p) => s + Math.max(0, Number(p.sessionsTotal || 0)), 0);
                    return { member: m, packages: pkgs, remaining: rem, total: tot };
                })
                .filter(Boolean);
        }
        const members = Array.isArray(MOCK_DATA?.members) ? MOCK_DATA.members : [];
        return members
            .map((m) => {
                const pkgs = this.getMemberPtPackages(m, cleanTid);
                if (!pkgs.length) return null;
                const rem = pkgs.reduce((s, p) => s + Math.max(0, Number(p.sessionsRemaining || 0)), 0);
                const tot = pkgs.reduce((s, p) => s + Math.max(0, Number(p.sessionsTotal || 0)), 0);
                return { member: m, packages: pkgs, remaining: rem, total: tot };
            })
            .filter(Boolean);
    },

    buyPtPackage(opts) {
        if (this.isDemo()) {
            return window.GYM_DEMO.buyDemoPtPackage(opts);
        }
        const input = opts || {};
        const memberId = String(input.memberId || "").trim();
        const ptPlanId = String(input.ptPlanId || "").trim();
        const trainerId = String(input.trainerId || "").trim();
        const ptPlan = this.getActivePtPlans().find((p) => p.id === ptPlanId);
        if (!memberId || !ptPlan || !trainerId) {
            return { ok: false, errorCode: "missing_params" };
        }
        const calc = this.computeCommission(ptPlan);
        const createdPkg = {
            id: "MPT-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
            ptPlanId: ptPlan.id,
            planName: ptPlan.name,
            trainerId,
            trainerName: String(input.trainerName || trainerId),
            sessionsTotal: calc.sessions,
            sessionsRemaining: calc.sessions,
            price: calc.price,
            paidAmount: input.amountPaid != null ? Number(input.amountPaid) : calc.price,
            commissionType: calc.commissionType,
            commissionValue: calc.commissionValue,
            perSessionCommission: calc.perSession,
            purchasedAt: new Date().toISOString(),
            purchasedDate: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
            status: "Active"
        };
        const map = this._getNormalMemberPtMap();
        const list = Array.isArray(map[memberId]) ? map[memberId] : [];
        list.unshift(createdPkg);
        map[memberId] = list;
        this._saveNormalMemberPtMap(map);
        return { ok: true, ptPackage: createdPkg, memberId };
    },

    getActiveSessions(trainerId) {
        const cleanTid = trainerId ? String(trainerId).trim().toUpperCase() : "";
        let list = [];
        if (this.isDemo()) {
            const ws = window.GYM_DEMO.ensureRichDemoWorkspace();
            list = Array.isArray(ws?.activePtSessions) ? ws.activePtSessions.slice() : [];
        } else {
            try {
                const parsed = JSON.parse(localStorage.getItem(NORMAL_PT_ACTIVE_SESSIONS_KEY) || "[]");
                list = Array.isArray(parsed) ? parsed : [];
            } catch (_err) {
                list = [];
            }
        }
        return list.filter((s) => !cleanTid || String(s.trainerId || "").trim().toUpperCase() === cleanTid);
    },

    startSession(opts) {
        if (this.isDemo()) {
            return window.GYM_DEMO.startDemoPtSession(opts);
        }
        const input = opts || {};
        const memberObj = input.member || (MOCK_DATA?.members || []).find((m) => m.id === input.memberId || m.dbId === input.memberId);
        const memberKey = memberObj ? (memberObj.dbId || memberObj.id) : String(input.memberId || "");
        const trainerId = String(input.trainerId || "").trim();
        if (!memberKey || !trainerId) return { ok: false, errorCode: "missing_params" };

        const active = this.getActiveSessions(trainerId);
        const dup = active.find((s) => s.memberId === memberKey || (memberObj && s.memberCode === memberObj.id));
        if (dup) return { ok: false, errorCode: "already_active", session: dup };

        const pkgs = this.getMemberPtPackages(memberObj || memberKey, trainerId).filter((p) => Number(p.sessionsRemaining || 0) > 0);
        if (!pkgs.length) return { ok: false, errorCode: "no_pt_subscription", member: memberObj };

        const targetPkg = pkgs[pkgs.length - 1];
        const calc = this.computeCommission(targetPkg);
        const durationMs = Number(input.durationMs || (window.GYMOS_SESSION_CONFIG?.durationMs) || 120 * 60 * 1000);
        const startedAtMs = Date.now();
        const session = {
            id: "PTSES-" + startedAtMs + "-" + Math.random().toString(36).slice(2, 5),
            memberId: memberKey,
            memberCode: memberObj ? memberObj.id : memberKey,
            memberName: memberObj ? memberObj.name : String(input.memberName || "Member"),
            memberPhone: memberObj ? (memberObj.phone || "") : "",
            trainerId,
            trainerName: String(input.trainerName || targetPkg.trainerName || trainerId),
            ptPackageId: targetPkg.id,
            planName: targetPkg.planName || "PT Package",
            sessionsRemainingAtStart: Number(targetPkg.sessionsRemaining || 0),
            sessionsTotal: Number(targetPkg.sessionsTotal || calc.sessions),
            commissionType: calc.commissionType,
            commissionValue: calc.commissionValue,
            commissionAmount: calc.perSession,
            sessionValue: calc.sessionValue,
            startedAt: new Date(startedAtMs).toISOString(),
            startedAtMs,
            expiresAtMs: startedAtMs + durationMs,
            expiresAt: new Date(startedAtMs + durationMs).toISOString()
        };
        const all = this.getActiveSessions();
        all.unshift(session);
        try {
            localStorage.setItem(NORMAL_PT_ACTIVE_SESSIONS_KEY, JSON.stringify(all));
        } catch (_err) { /* ignore */ }
        return { ok: true, session, member: memberObj };
    },

    completeSession(sessionId, mode) {
        if (this.isDemo()) {
            return window.GYM_DEMO.completeDemoPtSession(sessionId, mode);
        }
        const all = this.getActiveSessions();
        const idx = all.findIndex((s) => s.id === sessionId);
        if (idx < 0) return { ok: false, errorCode: "already_completed_or_missing" };
        const session = all.splice(idx, 1)[0];
        try {
            localStorage.setItem(NORMAL_PT_ACTIVE_SESSIONS_KEY, JSON.stringify(all));
        } catch (_err) { /* ignore */ }

        const map = this._getNormalMemberPtMap();
        const memberPkgs = Array.isArray(map[session.memberId]) ? map[session.memberId] : [];
        const pkg = memberPkgs.find((p) => p.id === session.ptPackageId && Number(p.sessionsRemaining || 0) > 0) ||
            memberPkgs.find((p) => String(p.trainerId || "").toUpperCase() === String(session.trainerId || "").toUpperCase() && Number(p.sessionsRemaining || 0) > 0);
        let nextRem = 0;
        if (pkg) {
            pkg.sessionsRemaining = Math.max(0, Number(pkg.sessionsRemaining || 0) - 1);
            if (pkg.sessionsRemaining === 0) pkg.status = "Completed";
            nextRem = pkg.sessionsRemaining;
            map[session.memberId] = memberPkgs;
            this._saveNormalMemberPtMap(map);
        }

        const now = new Date();
        const entry = {
            id: "PTLOG-" + Date.now(),
            sessionId: session.id,
            memberId: session.memberId,
            memberCode: session.memberCode || session.memberId,
            memberName: session.memberName,
            trainerId: session.trainerId,
            trainerName: session.trainerName,
            plan: session.planName,
            commissionType: session.commissionType,
            commissionValue: session.commissionValue,
            commissionAmount: Number(session.commissionAmount || 0),
            completionMode: mode || "manual",
            date: now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
            month: now.toISOString().slice(0, 7),
            createdAt: now.toISOString()
        };
        const logs = this.getSessionsLog();
        logs.unshift(entry);
        try {
            localStorage.setItem(NORMAL_PT_SESSIONS_LOG_KEY, JSON.stringify(logs));
        } catch (_err) { /* ignore */ }

        return { ok: true, entry, ptRemaining: nextRem, ptTotal: Number(session.sessionsTotal || 0) };
    },

    sweepExpiredSessions() {
        if (this.isDemo()) {
            return window.GYM_DEMO.sweepExpiredPtSessions();
        }
        const nowMs = Date.now();
        const active = this.getActiveSessions();
        const expired = active.filter((s) => Number(s.expiresAtMs || new Date(s.expiresAt || 0).getTime()) <= nowMs);
        const completed = [];
        expired.forEach((s) => {
            const res = this.completeSession(s.id, "auto_timeout");
            if (res && res.ok) completed.push(res);
        });
        return completed;
    },

    getSessionsLog(trainerId) {
        const cleanTid = trainerId ? String(trainerId).trim().toUpperCase() : "";
        let logs = [];
        if (this.isDemo()) {
            const ws = window.GYM_DEMO.getActiveWorkspace();
            logs = Array.isArray(ws?.ptSessionsLog) ? ws.ptSessionsLog : [];
        } else {
            try {
                const parsed = JSON.parse(localStorage.getItem(NORMAL_PT_SESSIONS_LOG_KEY) || "[]");
                logs = Array.isArray(parsed) ? parsed : [];
            } catch (_err) {
                logs = [];
            }
        }
        return logs.filter((l) => !cleanTid || String(l.trainerId || "").trim().toUpperCase() === cleanTid);
    }
};

/* ============================================================
   Staff Shift Attendance & Countdown Timer Store
   ============================================================ */
window.GYM_STAFF_SHIFT_STORE = {
    STORAGE_KEY_BASE: "gym_staff_shifts_state_v1",

    _getStorageKey() {
        const isDemo = Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
        if (isDemo) return "gymos_demo_staff_shifts_v1";
        const gymId = (() => {
            try { return localStorage.getItem("gym_active_id") || "default"; } catch (_e) { return "default"; }
        })();
        return `${this.STORAGE_KEY_BASE}_${gymId}`;
    },

    normalizeShiftHours(val) {
        const num = Number(val);
        if (!Number.isFinite(num) || num <= 0) return 8;
        return Math.min(24, Math.max(0.01, Math.round(num * 100) / 100));
    },

    formatCountdown(remainingMs) {
        const totalSec = Math.max(0, Math.ceil(Number(remainingMs || 0) / 1000));
        const hrs = Math.floor(totalSec / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;
        return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    },

    formatHoursLabel(hours, isAr) {
        const h = this.normalizeShiftHours(hours);
        if (h < 1) {
            const mins = Math.max(1, Math.round(h * 60));
            return isAr ? `${mins} دقيقة` : `${mins} min`;
        }
        if (isAr) {
            return h === 1 ? "ساعة واحدة" : h === 2 ? "ساعتان" : `${h} ساعات`;
        }
        return `${h} ${h === 1 ? "hr" : "hrs"}`;
    },

    _readState() {
        const isDemo = Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
        try {
            const raw = localStorage.getItem(this._getStorageKey());
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === "object") {
                    return {
                        activeByStaff: parsed.activeByStaff && typeof parsed.activeByStaff === "object" ? parsed.activeByStaff : {},
                        history: Array.isArray(parsed.history) ? parsed.history : []
                    };
                }
            }
        } catch (_err) {
            // Ignore
        }
        if (isDemo) {
            const nowMs = Date.now();
            const yesterdayStart = new Date(nowMs - 86400000);
            yesterdayStart.setHours(9, 0, 0, 0);
            const yesterdayEnd = new Date(yesterdayStart.getTime() + 8 * 3600 * 1000);
            return {
                activeByStaff: {},
                history: [
                    {
                        id: "SHIFT-DEMO-1",
                        staffId: "ST-01",
                        staffName: "Mariam",
                        jobTitle: "Receptionist",
                        shiftHours: 8,
                        startedAt: yesterdayStart.toISOString(),
                        startedAtMs: yesterdayStart.getTime(),
                        endsAtMs: yesterdayEnd.getTime(),
                        endedAt: yesterdayEnd.toISOString(),
                        endedAtMs: yesterdayEnd.getTime(),
                        status: "completed"
                    },
                    {
                        id: "SHIFT-DEMO-2",
                        staffId: "ST-04",
                        staffName: "Dina",
                        jobTitle: "Accountant",
                        shiftHours: 8,
                        startedAt: yesterdayStart.toISOString(),
                        startedAtMs: yesterdayStart.getTime(),
                        endsAtMs: yesterdayEnd.getTime(),
                        endedAt: yesterdayEnd.toISOString(),
                        endedAtMs: yesterdayEnd.getTime(),
                        status: "completed"
                    }
                ]
            };
        }
        return { activeByStaff: {}, history: [] };
    },

    _writeState(state) {
        try {
            localStorage.setItem(this._getStorageKey(), JSON.stringify(state));
        } catch (_err) {
            // Ignore storage errors
        }
    },

    getActiveShift(staffId) {
        const cleanId = String(staffId || "").trim().toUpperCase();
        if (!cleanId) return null;
        const state = this._readState();
        return state.activeByStaff[cleanId] || null;
    },

    getAllActiveShifts() {
        const state = this._readState();
        return Object.values(state.activeByStaff || {});
    },

    getShiftHistory() {
        const state = this._readState();
        return Array.isArray(state.history) ? state.history.slice() : [];
    },

    getAllShiftsCombined() {
        const active = this.getAllActiveShifts().map((s) => ({ ...s, status: "active" }));
        const history = this.getShiftHistory();
        return [...active, ...history].sort((a, b) => Number(b.startedAtMs || 0) - Number(a.startedAtMs || 0));
    },

    syncStaffShiftFromDb(staffId, dbShifts) {
        if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) return null;
        const cleanId = String(staffId || "").trim().toUpperCase();
        if (!cleanId || !Array.isArray(dbShifts)) return null;
        const state = this._readState();
        const dbActive = dbShifts.find(
            (s) => s && s.status === "active" && String(s.staffId || "").trim().toUpperCase() === cleanId
        );
        if (dbActive) {
            state.activeByStaff[cleanId] = {
                id: dbActive.id,
                dbId: dbActive.dbId || dbActive.id,
                staffId: cleanId,
                staffName: dbActive.staffName || cleanId,
                jobTitle: dbActive.jobTitle || "Staff",
                shiftHours: this.normalizeShiftHours(dbActive.shiftHours),
                startedAt: dbActive.startedAt,
                startedAtMs: Number(dbActive.startedAtMs || Date.parse(dbActive.startedAt) || Date.now()),
                endsAt: dbActive.endsAt,
                endsAtMs: Number(dbActive.endsAtMs || Date.parse(dbActive.endsAt) || Date.now()),
                status: "active"
            };
            this._writeState(state);
            return state.activeByStaff[cleanId];
        }
        const existingLocal = state.activeByStaff[cleanId];
        if (existingLocal && existingLocal.dbId) {
            delete state.activeByStaff[cleanId];
            this._writeState(state);
        }
        return state.activeByStaff[cleanId] || null;
    },

    async startShift(userProfile) {
        const staffId = String(userProfile?.id || "").trim().toUpperCase();
        if (!staffId || staffId === "OWN-01" || userProfile?.roleKey === "owner") {
            return { ok: false, errorCode: "owner_not_applicable" };
        }
        const existing = this.getActiveShift(staffId);
        if (existing) {
            return { ok: true, shift: existing, alreadyActive: true };
        }

        const shiftHours = this.normalizeShiftHours(userProfile?.shiftHours);
        const startedAtMs = Date.now();
        const durationMs = Math.round(shiftHours * 3600 * 1000);
        const endsAtMs = startedAtMs + durationMs;
        const shift = {
            id: "SHIFT-" + startedAtMs + "-" + Math.random().toString(36).slice(2, 6),
            staffId,
            staffName: String(userProfile?.name || staffId).trim(),
            jobTitle: String(userProfile?.role || "Staff").trim(),
            shiftHours,
            startedAt: new Date(startedAtMs).toISOString(),
            startedAtMs,
            endsAt: new Date(endsAtMs).toISOString(),
            endsAtMs,
            status: "active"
        };

        const state = this._readState();
        state.activeByStaff[staffId] = shift;
        this._writeState(state);

        const isDemo = Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
        if (isDemo && window.GYM_DEMO && typeof window.GYM_DEMO.pushDemoNotification === "function") {
            window.GYM_DEMO.pushDemoNotification({
                actorName: shift.staffName,
                actorCode: shift.staffId,
                actorRole: userProfile?.roleKey || "staff",
                actionType: "staff_shift_start",
                targetName: shift.staffName,
                titleAr: "بدء وردية عمل موظف",
                titleEn: "Staff shift started",
                messageAr: `بدأ ${shift.staffName} (${shift.staffId}) العمل · مدة الوردية ${this.formatHoursLabel(shiftHours, true)}.`,
                messageEn: `${shift.staffName} (${shift.staffId}) started work · ${this.formatHoursLabel(shiftHours, false)} shift.`
            });
        } else if (!isDemo && window.GYMOS_LIVE_DATA && typeof window.GYMOS_LIVE_DATA.startStaffShift === "function") {
            try {
                const liveRecord = await window.GYMOS_LIVE_DATA.startStaffShift(shift);
                if (liveRecord && liveRecord.id) {
                    shift.dbId = liveRecord.id;
                    const updatedState = this._readState();
                    updatedState.activeByStaff[staffId] = shift;
                    this._writeState(updatedState);
                }
            } catch (_err) {
                // Local shift stays active even if optional DB table is pending migration
            }
        }

        document.dispatchEvent(new CustomEvent("gym:staffshiftchanged", { detail: { action: "start", shift } }));
        return { ok: true, shift };
    },

    async endShift(staffId, userProfile) {
        const cleanId = String(staffId || userProfile?.id || "").trim().toUpperCase();
        if (!cleanId) return { ok: false, errorCode: "missing_staff_id" };
        const state = this._readState();
        const activeShift = state.activeByStaff[cleanId];
        if (!activeShift) return { ok: false, errorCode: "no_active_shift" };

        const endedAtMs = Date.now();
        const completedEntry = {
            ...activeShift,
            endedAt: new Date(endedAtMs).toISOString(),
            endedAtMs,
            status: "completed"
        };

        delete state.activeByStaff[cleanId];
        state.history.unshift(completedEntry);
        if (state.history.length > 200) state.history.length = 200;
        this._writeState(state);

        const isDemo = Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
        if (isDemo && window.GYM_DEMO && typeof window.GYM_DEMO.pushDemoNotification === "function") {
            window.GYM_DEMO.pushDemoNotification({
                actorName: completedEntry.staffName,
                actorCode: completedEntry.staffId,
                actorRole: userProfile?.roleKey || "staff",
                actionType: "staff_shift_end",
                targetName: completedEntry.staffName,
                titleAr: "إنهاء وردية عمل موظف",
                titleEn: "Staff shift completed",
                messageAr: `أنهى ${completedEntry.staffName} (${completedEntry.staffId}) وردية العمل بنجاح (${this.formatHoursLabel(completedEntry.shiftHours, true)}).`,
                messageEn: `${completedEntry.staffName} (${completedEntry.staffId}) finished their work shift (${this.formatHoursLabel(completedEntry.shiftHours, false)}).`
            });
        } else if (!isDemo && window.GYMOS_LIVE_DATA && typeof window.GYMOS_LIVE_DATA.endStaffShift === "function") {
            try {
                await window.GYMOS_LIVE_DATA.endStaffShift(completedEntry);
            } catch (_err) {
                // Local history is already recorded
            }
        }

        document.dispatchEvent(new CustomEvent("gym:staffshiftchanged", { detail: { action: "end", shift: completedEntry } }));
        return { ok: true, shift: completedEntry };
    }
};

window.GYM_STAFF_STORE.syncRoles();
