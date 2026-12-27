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

    let cachedStoreRaw = null;
    let cachedStoreObj = null;
    let cachedSettingsRaw = null;
    let cachedSettingsObj = null;

    function getStore() {
        try {
            const raw = localStorage.getItem(DEMO_STORE_KEY);
            if (!raw) {
                cachedStoreRaw = null;
                cachedStoreObj = null;
                return createEmptyStore();
            }
            if (raw === cachedStoreRaw && cachedStoreObj) {
                return cachedStoreObj;
            }
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== "object") {
                cachedStoreRaw = null;
                cachedStoreObj = null;
                return createEmptyStore();
            }
            const normalized = {
                version: 1,
                accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
                activeAccountId: parsed.activeAccountId || null,
                workspaces: parsed.workspaces && typeof parsed.workspaces === "object" ? parsed.workspaces : {}
            };
            cachedStoreRaw = raw;
            cachedStoreObj = normalized;
            return normalized;
        } catch (_err) {
            cachedStoreRaw = null;
            cachedStoreObj = null;
            return createEmptyStore();
        }
    }

    function saveStore(store) {
        try {
            const serialized = JSON.stringify(store);
            cachedStoreRaw = serialized;
            cachedStoreObj = store;
            localStorage.setItem(DEMO_STORE_KEY, serialized);
        } catch (_err) {
            cachedStoreRaw = null;
            cachedStoreObj = null;
        }
    }

    const DEMO_SETTINGS_KEY = "gymos_demo_gym_settings_data";

    function getDemoSettings() {
        try {
            const raw = localStorage.getItem(DEMO_SETTINGS_KEY);
            if (!raw) {
                cachedSettingsRaw = null;
                cachedSettingsObj = null;
                return {};
            }
            if (raw === cachedSettingsRaw && cachedSettingsObj) {
                return cachedSettingsObj;
            }
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") {
                cachedSettingsRaw = raw;
                cachedSettingsObj = parsed;
                return parsed;
            }
        } catch (_err) {
            // Ignore
        }
        return {};
    }

    function saveDemoSettings(patch) {
        try {
            const current = getDemoSettings();
            const merged = Object.assign({}, current, patch || {});
            const serialized = JSON.stringify(merged);
            cachedSettingsRaw = serialized;
            cachedSettingsObj = merged;
            localStorage.setItem(DEMO_SETTINGS_KEY, serialized);
            return merged;
        } catch (_err) {
            cachedSettingsRaw = null;
            cachedSettingsObj = null;
            return patch || {};
        }
    }

    window.addEventListener("storage", (ev) => {
        if (ev.key === DEMO_STORE_KEY || ev.key === null) {
            cachedStoreRaw = null;
            cachedStoreObj = null;
        }
        if (ev.key === DEMO_SETTINGS_KEY || ev.key === null) {
            cachedSettingsRaw = null;
            cachedSettingsObj = null;
        }
    });

    function isTrainersEnabled() {
        const s = getDemoSettings();
        return s.enableTrainers !== false;
    }

    function getDefaultPtCommission() {
        const s = getDemoSettings();
        const num = Number(s.defaultPtCommission);
        return Number.isFinite(num) && num >= 0 && num <= 100 ? num : 40;
    }

    function getDefaultDemoBranches(address) {
        return [
            {
                id: "BR-1",
                name: "Branch 1",
                nameAr: "الفرع 1",
                address: address || "12 El Gomhoria St, Mansoura",
                hours: "Sat–Thu 06:00–23:00 · Fri 14:00–22:00"
            },
            {
                id: "BR-2",
                name: "Branch 2",
                nameAr: "الفرع 2",
                address: "El Mashaya St, Mansoura",
                hours: "Sat–Thu 07:00–22:00 · Fri closed"
            }
        ];
    }

    function isoDaysOffset(daysOffset) {
        const d = new Date(Date.now() + daysOffset * 86400000);
        return d.toISOString().slice(0, 10);
    }

    function formatDisplayOffsetDate(daysOffset) {
        const d = new Date(Date.now() + daysOffset * 86400000);
        return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    }

    function buildRichDemoSeed(account) {
        const todayShort = formatShortDate(new Date());
        const minutesAgoIso = (mins) => new Date(Date.now() - mins * 60000).toISOString();
        const minutesAgoTime = (mins) =>
            new Date(Date.now() - mins * 60000).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
        const monthTag = new Date().toISOString().slice(0, 7);

        const staff = [
            {
                id: "OWN-01",
                name: account.managerName || "Ahmed Tarek",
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
                sensitiveActions: ["Delete a member", "Give a discount", "Refund a payment"],
                accessLabel: "Everything",
                status: "Active"
            },
            {
                id: "ST-01",
                name: "Mariam",
                role: "Receptionist",
                roleKey: "reception",
                password: "demo",
                access: ["Members", "Subscriptions", "Payments", "Check-in", "Renewals"],
                sensitiveActions: [],
                accessLabel: "Members, Subscriptions, Payments, Check-in, Renewals",
                status: "Active"
            },
            {
                id: "ST-02",
                name: "Youssef",
                role: "Receptionist",
                roleKey: "reception",
                password: "demo",
                access: ["Leads", "Subscriptions", "Renewals"],
                sensitiveActions: [],
                accessLabel: "Leads, Subscriptions, Renewals",
                status: "Active"
            },
            {
                id: "ST-04",
                name: "Dina",
                role: "Accountant",
                roleKey: "accountant",
                password: "demo",
                access: ["Payments", "Reports", "Expenses", "Withdrawals", "Salaries"],
                sensitiveActions: [],
                accessLabel: "Payments, Reports, Expenses, Withdrawals, Salaries",
                status: "Active"
            },
            {
                id: "ST-05",
                name: "Hany",
                role: "Trainer",
                roleKey: "trainer",
                password: "demo",
                commissionRate: 40,
                access: ["My classes", "Members", "Check-in"],
                sensitiveActions: [],
                accessLabel: "My classes, Members, Check-in",
                status: "Active"
            }
        ];

        const plans = [
            {
                id: "PL-01",
                name: "Monthly",
                duration: "1 month",
                price: 450,
                freezeDays: 7,
                activeMembers: 84,
                status: "Active"
            },
            {
                id: "PL-02",
                name: "3-Month Plan",
                duration: "3 months",
                price: 1200,
                freezeDays: 14,
                activeMembers: 52,
                status: "Active"
            },
            {
                id: "PL-03",
                name: "6-Month Plan",
                duration: "6 months",
                price: 2200,
                freezeDays: 30,
                activeMembers: 29,
                status: "Active"
            }
        ];

        const ptPlans = [
            {
                id: "PT-01",
                name: "PT 8 Sessions Pack",
                sessions: 8,
                price: 1200,
                commissionType: "percent",
                commissionValue: 40,
                note: "Starter personal training package (8 sessions)",
                status: "Active"
            },
            {
                id: "PT-02",
                name: "PT 12 Sessions Pack",
                sessions: 12,
                price: 1650,
                commissionType: "percent",
                commissionValue: 40,
                note: "Most popular monthly coaching pack",
                status: "Active"
            },
            {
                id: "PT-03",
                name: "PT 20 Sessions VIP",
                sessions: 20,
                price: 2500,
                commissionType: "fixed_session",
                commissionValue: 70,
                note: "Dedicated transformation program (fixed 70 EGP per session)",
                status: "Active"
            }
        ];

        const members = [
            {
                id: "M-1088",
                name: "Salma Adel",
                phone: "0115 902 3345",
                email: "salma.a@example.com",
                dob: "30 Jul 2000",
                gender: "Female",
                plan: "3-Month Plan",
                status: "Active",
                lastVisit: todayShort,
                joined: formatDisplayOffsetDate(-45),
                branch: "Branch 1",
                emergency: "Mona Adel · 0109 888 7766",
                notes: "Evening personal training program with Coach Hany.",
                assignedTrainerId: "ST-05",
                assignedTrainerName: "Hany",
                ptTotal: 12,
                ptRemaining: 9,
                ptCommissionPct: 40,
                ptPackages: [
                    {
                        id: "MPT-1088-1",
                        ptPlanId: "PT-02",
                        planName: "PT 12 Sessions Pack",
                        trainerId: "ST-05",
                        trainerName: "Hany",
                        sessionsTotal: 12,
                        sessionsRemaining: 9,
                        price: 1650,
                        paidAmount: 1650,
                        commissionType: "percent",
                        commissionValue: 40,
                        perSessionCommission: 55,
                        purchasedAt: isoDaysOffset(-12),
                        status: "Active"
                    }
                ],
                subscriptions: [
                    {
                        id: "SUB-1088-1",
                        plan: "3-Month Plan",
                        price: 1200,
                        paidAmount: 1200,
                        balance: 0,
                        startDate: isoDaysOffset(-12),
                        endDate: isoDaysOffset(78),
                        status: "Active"
                    }
                ]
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
                lastVisit: todayShort,
                joined: formatDisplayOffsetDate(-90),
                branch: "Branch 1",
                emergency: "Samy Ali · 0101 222 9988",
                notes: "",
                ptPackages: [],
                subscriptions: [
                    {
                        id: "SUB-1093-1",
                        plan: "3-Month Plan",
                        price: 1200,
                        paidAmount: 1200,
                        balance: 0,
                        startDate: isoDaysOffset(-25),
                        endDate: isoDaysOffset(65),
                        status: "Active"
                    }
                ]
            },
            {
                id: "M-1050",
                name: "Karim Nabil",
                phone: "0102 887 1190",
                email: "karim.n@example.com",
                dob: "11 Nov 1996",
                gender: "Male",
                plan: "3-Month Plan",
                status: "Expiring soon",
                lastVisit: formatDisplayOffsetDate(-1),
                joined: formatDisplayOffsetDate(-120),
                branch: "Branch 1",
                emergency: "Nabil Adel · 0111 444 5566",
                notes: "Remaining balance 400 EGP to collect at desk.",
                ptPackages: [],
                subscriptions: [
                    {
                        id: "SUB-1050-1",
                        plan: "3-Month Plan",
                        price: 1200,
                        paidAmount: 800,
                        balance: 400,
                        startDate: isoDaysOffset(-86),
                        endDate: isoDaysOffset(4),
                        status: "Expiring soon"
                    }
                ]
            },
            {
                id: "M-1048",
                name: "Nour Hassan",
                phone: "0110 456 7823",
                email: "nour.h@example.com",
                dob: "04 Sep 1999",
                gender: "Female",
                plan: "Monthly",
                status: "Frozen",
                lastVisit: formatDisplayOffsetDate(-9),
                joined: formatDisplayOffsetDate(-60),
                branch: "Branch 1",
                emergency: "Tarek Hassan · 0122 333 4455",
                notes: "Frozen for 10 days during travel.",
                assignedTrainerId: "ST-05",
                assignedTrainerName: "Hany",
                ptTotal: 8,
                ptRemaining: 5,
                ptCommissionPct: 40,
                ptPackages: [
                    {
                        id: "MPT-1048-1",
                        ptPlanId: "PT-01",
                        planName: "PT 8 Sessions Pack",
                        trainerId: "ST-05",
                        trainerName: "Hany",
                        sessionsTotal: 8,
                        sessionsRemaining: 5,
                        price: 1200,
                        paidAmount: 1200,
                        commissionType: "percent",
                        commissionValue: 40,
                        perSessionCommission: 60,
                        purchasedAt: isoDaysOffset(-20),
                        status: "Active"
                    }
                ],
                subscriptions: [
                    {
                        id: "SUB-1048-1",
                        plan: "Monthly",
                        price: 450,
                        paidAmount: 450,
                        balance: 0,
                        startDate: isoDaysOffset(-20),
                        endDate: isoDaysOffset(20),
                        status: "Frozen"
                    }
                ]
            },
            {
                id: "M-0412",
                name: "Omar Tarek",
                phone: "0102 345 6789",
                email: "omar.tarek@gmail.com",
                dob: "16 Jan 2001",
                gender: "Male",
                plan: "Monthly",
                status: "Expired",
                lastVisit: formatDisplayOffsetDate(-15),
                joined: formatDisplayOffsetDate(-200),
                branch: "Branch 1",
                emergency: "Mona Tarek · 0111 222 3344",
                notes: "Prefers evening training.",
                subscriptions: [
                    {
                        id: "SUB-0412-1",
                        plan: "Monthly",
                        price: 450,
                        paidAmount: 0,
                        balance: 450,
                        startDate: isoDaysOffset(-45),
                        endDate: isoDaysOffset(-15),
                        status: "Expired"
                    }
                ]
            },
            {
                id: "M-1004",
                name: "Huda Ali",
                phone: "0106 221 9087",
                email: "huda.ali@example.com",
                dob: "22 May 1998",
                gender: "Female",
                plan: "Monthly",
                status: "Expired",
                lastVisit: formatDisplayOffsetDate(-3),
                joined: formatDisplayOffsetDate(-140),
                branch: "Branch 2",
                emergency: "Sara Ali · 0100 111 2233",
                notes: "",
                subscriptions: [
                    {
                        id: "SUB-1004-1",
                        plan: "Monthly",
                        price: 450,
                        paidAmount: 450,
                        balance: 0,
                        startDate: isoDaysOffset(-33),
                        endDate: isoDaysOffset(-3),
                        status: "Expired"
                    }
                ]
            }
        ];

        const leads = [
            {
                id: "LD-201",
                name: "Tarek Mahmoud",
                phone: "0100 541 8822",
                interest: "PT 12 Sessions + Gym",
                source: "Instagram",
                status: "Follow up",
                nextFollowUp: formatDisplayOffsetDate(1),
                notes: "Asked about evening PT availability with Coach Hany."
            },
            {
                id: "LD-202",
                name: "Yara Mostafa",
                phone: "0112 708 9941",
                interest: "3-Month Plan",
                source: "Walk-in",
                status: "Invited",
                nextFollowUp: formatDisplayOffsetDate(2),
                notes: "Toured Branch 1 yesterday afternoon."
            }
        ];

        const checkins = [
            {
                id: "ATT-DEMO-1",
                memberId: "M-1088",
                memberName: "Salma Adel",
                date: todayShort,
                checkedInAt: minutesAgoIso(18),
                checkedOutAt: null,
                time: minutesAgoTime(18),
                method: "QR",
                branch: "Branch 1",
                status: "Active",
                confirmedBy: "Mariam (Receptionist)"
            },
            {
                id: "ATT-DEMO-2",
                memberId: "M-1093",
                memberName: "Menna Samy",
                date: todayShort,
                checkedInAt: minutesAgoIso(42),
                checkedOutAt: null,
                time: minutesAgoTime(42),
                method: "QR",
                branch: "Branch 1",
                status: "Active",
                confirmedBy: "Mariam (Receptionist)"
            },
            {
                id: "ATT-DEMO-3",
                memberId: "M-1050",
                memberName: "Karim Nabil",
                date: todayShort,
                checkedInAt: minutesAgoIso(74),
                checkedOutAt: null,
                time: minutesAgoTime(74),
                method: "Manual",
                branch: "Branch 1",
                status: "Exception",
                confirmedBy: "Ahmed Tarek (Owner)",
                reason: "Renewing at reception tomorrow"
            }
        ];

        const attendance = [
            {
                id: "ATT-DEMO-1",
                memberId: "M-1088",
                member: "Salma Adel",
                mobile: "0115 902 3345",
                plan: "PT 12 Sessions + Gym",
                checkin: minutesAgoTime(18),
                date: todayShort,
                checkedInAt: minutesAgoIso(18),
                checkedOutAt: null,
                method: "QR",
                confirmedBy: "Mariam (Receptionist)",
                status: "Present"
            },
            {
                id: "ATT-DEMO-2",
                memberId: "M-1093",
                member: "Menna Samy",
                mobile: "0109 663 2210",
                plan: "3-Month Plan",
                checkin: minutesAgoTime(42),
                date: todayShort,
                checkedInAt: minutesAgoIso(42),
                checkedOutAt: null,
                method: "QR",
                confirmedBy: "Mariam (Receptionist)",
                status: "Present"
            },
            {
                id: "ATT-DEMO-3",
                memberId: "M-1050",
                member: "Karim Nabil",
                mobile: "0102 887 1190",
                plan: "3-Month Plan",
                checkin: minutesAgoTime(74),
                date: todayShort,
                checkedInAt: minutesAgoIso(74),
                checkedOutAt: null,
                method: "Manual",
                confirmedBy: "Ahmed Tarek (Owner)",
                status: "Exception"
            }
        ];

        const payments = [
            {
                id: "PAY-501",
                receipt: "RC-501",
                member: "Salma Adel",
                memberId: "M-1088",
                phone: "0115 902 3345",
                plan: "PT 12 Sessions + Gym",
                amount: 1800,
                method: "Card",
                date: todayShort,
                recordedBy: "Mariam (ST-01)",
                status: "Paid"
            },
            {
                id: "PAY-502",
                receipt: "RC-502",
                member: "Menna Samy",
                memberId: "M-1093",
                phone: "0109 663 2210",
                plan: "3-Month Plan",
                amount: 1200,
                method: "Cash",
                date: formatDisplayOffsetDate(-1),
                recordedBy: "Mariam (ST-01)",
                status: "Paid"
            },
            {
                id: "PAY-503",
                receipt: "RC-503",
                member: "Karim Nabil",
                memberId: "M-1050",
                phone: "0102 887 1190",
                plan: "3-Month Plan",
                amount: 800,
                method: "InstaPay",
                date: formatDisplayOffsetDate(-3),
                recordedBy: "Mariam (ST-01)",
                status: "Partial"
            },
            {
                id: "PAY-504",
                receipt: "RC-504",
                member: "Nour Hassan",
                memberId: "M-1048",
                phone: "0110 456 7823",
                plan: "PT 12 Sessions + Gym",
                amount: 1800,
                method: "Wallet",
                date: formatDisplayOffsetDate(-8),
                recordedBy: "Ahmed Tarek (OWN-01)",
                status: "Paid"
            }
        ];

        const balances = [
            {
                id: "BAL-1",
                memberId: "M-1050",
                member: "Karim Nabil",
                phone: "0102 887 1190",
                plan: "3-Month Plan",
                amountDue: 400,
                dueSince: formatDisplayOffsetDate(-20),
                overdueDays: 12,
                status: "Partial"
            },
            {
                id: "BAL-2",
                memberId: "M-0412",
                member: "Omar Tarek",
                phone: "0102 345 6789",
                plan: "Monthly",
                amountDue: 450,
                dueSince: formatDisplayOffsetDate(-15),
                overdueDays: 15,
                status: "Overdue"
            }
        ];

        const renewals = [
            {
                memberId: "M-1050",
                member: "Karim Nabil",
                phone: "0102 887 1190",
                plan: "3-Month Plan",
                expires: formatDisplayOffsetDate(4),
                daysLeft: 4,
                bucket: "7days",
                status: "Expiring soon"
            },
            {
                memberId: "M-0412",
                member: "Omar Tarek",
                phone: "0102 345 6789",
                plan: "Monthly",
                expires: formatDisplayOffsetDate(-15),
                daysLeft: -15,
                bucket: "expired",
                status: "Expired"
            },
            {
                memberId: "M-1004",
                member: "Huda Ali",
                phone: "0106 221 9087",
                plan: "Monthly",
                expires: formatDisplayOffsetDate(-3),
                daysLeft: -3,
                bucket: "expired",
                status: "Expired"
            }
        ];

        const expenses = [
            {
                id: "EXP-301",
                date: formatDisplayOffsetDate(-5),
                category: "Rent",
                note: "Monthly hall rent · Branch 1",
                amount: 12000,
                method: "Bank transfer",
                paidBy: "Dina (ST-04)"
            },
            {
                id: "EXP-302",
                date: formatDisplayOffsetDate(-2),
                category: "Utilities",
                note: "Electricity & water bill",
                amount: 2450,
                method: "Cash",
                paidBy: "Dina (ST-04)"
            },
            {
                id: "EXP-303",
                date: todayShort,
                category: "Maintenance",
                note: "Cable machine belt replacement",
                amount: 950,
                method: "Cash",
                paidBy: "Ahmed Tarek"
            }
        ];

        const withdrawals = [
            {
                id: "WDR-201",
                date: formatDisplayOffsetDate(-4),
                type: "Owner draw",
                reason: "Mid-month owner settlement",
                amount: 5000,
                by: "Ahmed Tarek"
            }
        ];

        const salaries = [
            {
                id: "SAL-401",
                date: formatDisplayOffsetDate(-6),
                staffId: "ST-01",
                staffName: "Mariam",
                role: "Receptionist",
                base: 5500,
                bonus: 400,
                deduction: 0,
                net: 5900,
                method: "Cash",
                status: "Paid"
            },
            {
                id: "SAL-402",
                date: formatDisplayOffsetDate(-6),
                staffId: "ST-04",
                staffName: "Dina",
                role: "Accountant",
                base: 6500,
                bonus: 0,
                deduction: 0,
                net: 6500,
                method: "Bank transfer",
                status: "Paid"
            }
        ];

        const approvals = [
            {
                id: "APR-1",
                type: "Exception entry",
                typeAr: "دخول استثنائي",
                memberId: "M-0412",
                memberName: "Omar Tarek",
                requestedBy: "Mariam · ST-01",
                details: "Forgot renewal card, promised to renew tomorrow",
                detailsAr: "طلب دخول استثنائي، تعهّد بالتجديد غدًا",
                createdAt: minutesAgoIso(25),
                status: "Pending"
            },
            {
                id: "APR-2",
                type: "Freeze request",
                typeAr: "طلب تجميد اشتراك",
                memberId: "M-1088",
                memberName: "Salma Adel",
                requestedBy: "Mariam · ST-01",
                details: "Requesting 5 freeze days starting next week",
                detailsAr: "طلب تجميد 5 أيام بدءًا من الأسبوع القادم",
                createdAt: minutesAgoIso(55),
                status: "Pending"
            }
        ];

        const classes = [
            {
                id: "CLS-1",
                time: "6:00 PM",
                title: "Strength & Conditioning",
                titleAr: "القوة البدنية واللياقة",
                trainerId: "ST-05",
                trainerName: "Hany",
                branch: "Branch 1",
                enrolled: 14,
                capacity: 18
            },
            {
                id: "CLS-2",
                time: "7:30 PM",
                title: "Functional Core & Mobility",
                titleAr: "التمارين الوظيفية والمرونة",
                trainerId: "ST-05",
                trainerName: "Hany",
                branch: "Branch 1",
                enrolled: 10,
                capacity: 15
            },
            {
                id: "CLS-3",
                time: "9:00 PM",
                title: "HIIT Cardio Burn",
                titleAr: "حرق الدهون HIIT",
                trainerId: "ST-05",
                trainerName: "Hany",
                branch: "Branch 2",
                enrolled: 8,
                capacity: 16
            }
        ];

        const ptSessionsLog = [
            {
                id: "PTLOG-1",
                memberId: "M-1088",
                memberName: "Salma Adel",
                trainerId: "ST-05",
                trainerName: "Hany",
                plan: "PT 12 Sessions + Gym",
                commissionPct: 40,
                sessionValue: 150,
                commissionAmount: 60,
                date: formatDisplayOffsetDate(-2),
                month: monthTag,
                createdAt: minutesAgoIso(60 * 48),
                notes: "Upper body hypertrophy session"
            },
            {
                id: "PTLOG-2",
                memberId: "M-1088",
                memberName: "Salma Adel",
                trainerId: "ST-05",
                trainerName: "Hany",
                plan: "PT 12 Sessions + Gym",
                commissionPct: 40,
                sessionValue: 150,
                commissionAmount: 60,
                date: todayShort,
                month: monthTag,
                createdAt: minutesAgoIso(180),
                notes: "Lower body strength progression"
            },
            {
                id: "PTLOG-3",
                memberId: "M-1048",
                memberName: "Nour Hassan",
                trainerId: "ST-05",
                trainerName: "Hany",
                plan: "PT 12 Sessions + Gym",
                commissionPct: 40,
                sessionValue: 150,
                commissionAmount: 60,
                date: formatDisplayOffsetDate(-10),
                month: monthTag,
                createdAt: minutesAgoIso(60 * 240),
                notes: "Core stability assessment"
            }
        ];

        const notifications = [
            {
                id: "NOTIF-DEMO-1",
                actorName: "Mariam",
                actorCode: "ST-01",
                actorRole: "reception",
                actionType: "payment",
                targetName: "Salma Adel",
                titleAr: "تحصيل اشتراك PT",
                titleEn: "PT subscription collected",
                messageAr: "سجّلت مريم (ST-01) دفعة بقيمة 1,800 ج.م للعضوة سلمى عادل (باقة PT).",
                messageEn: "Mariam (ST-01) recorded a 1,800 EGP payment for Salma Adel (PT 12 Sessions + Gym).",
                isRead: false,
                createdAt: minutesAgoIso(35)
            },
            {
                id: "NOTIF-DEMO-2",
                actorName: "Hany",
                actorCode: "ST-05",
                actorRole: "trainer",
                actionType: "pt_session",
                targetName: "Salma Adel",
                titleAr: "تسجيل جلسة تدريب شخصي",
                titleEn: "PT session logged",
                messageAr: "سجّل المدرب هاني (ST-05) جلسة PT للعضوة سلمى عادل (المتبقي 9 من 12).",
                messageEn: "Coach Hany (ST-05) logged a PT session for Salma Adel (9 of 12 remaining).",
                isRead: false,
                createdAt: minutesAgoIso(180)
            }
        ];

        return {
            id: account.id,
            gymName: account.gymName,
            managerName: account.managerName,
            email: account.email,
            phone: account.phone,
            address: account.address,
            contactNumbers: account.contactNumbers,
            createdAt: account.createdAt,
            ownerId: "OWN-01",
            branches: getDefaultDemoBranches(account.address),
            staff,
            members,
            leads,
            plans,
            ptPlans,
            payments,
            balances,
            checkins,
            attendance,
            renewals,
            expenses,
            withdrawals,
            salaries,
            approvals,
            notifications,
            classes,
            activePtSessions: [],
            ptSessionsLog,
            _ptShapeVersion: 1
        };
    }

    function createRichDemoWorkspace(overrides) {
        const opts = overrides || {};
        const store = getStore();
        const existingActive = store.activeAccountId && store.workspaces[store.activeAccountId]
            ? store.workspaces[store.activeAccountId]
            : null;
        if (existingActive && !opts.forceReset) {
            if (ensureWorkspacePtShape(existingActive)) {
                saveStore(store);
            }
            return existingActive;
        }

        const id = "DEMO-GYM-1";
        const createdAt = new Date().toISOString();
        const account = {
            id,
            gymName: opts.gymName || "Optic Demo Gym",
            managerName: opts.managerName || "Ahmed Tarek",
            email: String(opts.email || "demo@opticgym.local").trim().toLowerCase(),
            phone: opts.phone || "0100 200 4500",
            password: opts.password || "demo",
            address: opts.address || "12 El Gomhoria St, Mansoura",
            contactNumbers: [opts.phone || "0100 200 4500", "0111 334 7800"],
            createdAt
        };

        const filteredAccounts = store.accounts.filter((a) => a.id !== id);
        filteredAccounts.unshift(account);
        store.accounts = filteredAccounts;
        store.activeAccountId = id;
        store.workspaces[id] = buildRichDemoSeed(account);
        saveStore(store);

        try {
            if (!localStorage.getItem("gymos_demo_user_role")) {
                localStorage.setItem("gymos_demo_user_role", "OWN-01");
            }
            const existingSettings = getDemoSettings();
            if (!Object.keys(existingSettings).length || opts.forceReset) {
                saveDemoSettings({
                    gymName: account.gymName,
                    gymPhone: account.contactNumbers.join(" · "),
                    gymEmail: account.email,
                    gymAddress: account.address,
                    gymCurrency: "EGP",
                    gymTimezone: "Africa/Cairo",
                    receiptFooter: "Thank you for training with us.",
                    enableTrainers: true,
                    defaultPtCommission: 40
                });
            }
            localStorage.setItem("gymos_demo_twofa_phone", account.phone);
        } catch (_err) {
            // Ignore
        }

        return store.workspaces[id];
    }

    function ensureWorkspacePtShape(ws) {
        if (!ws || typeof ws !== "object") return false;
        if (
            ws._ptShapeVersion === 1 &&
            Array.isArray(ws.ptPlans) &&
            Array.isArray(ws.activePtSessions) &&
            Array.isArray(ws.ptSessionsLog)
        ) {
            return false;
        }
        let mutated = false;
        if (!Array.isArray(ws.ptPlans)) {
            ws.ptPlans = [
                {
                    id: "PT-01",
                    name: "PT 8 Sessions Pack",
                    sessions: 8,
                    price: 1200,
                    commissionType: "percent",
                    commissionValue: 40,
                    note: "Starter personal training package (8 sessions)",
                    status: "Active"
                },
                {
                    id: "PT-02",
                    name: "PT 12 Sessions Pack",
                    sessions: 12,
                    price: 1650,
                    commissionType: "percent",
                    commissionValue: 40,
                    note: "Most popular coaching pack",
                    status: "Active"
                }
            ];
            mutated = true;
        }
        if (!Array.isArray(ws.activePtSessions)) {
            ws.activePtSessions = [];
            mutated = true;
        }
        if (!Array.isArray(ws.ptSessionsLog)) {
            ws.ptSessionsLog = [];
            mutated = true;
        }
        if (Array.isArray(ws.members)) {
            ws.members.forEach((m) => {
                if (!Array.isArray(m.ptPackages)) {
                    m.ptPackages = [];
                    const legacyTotal = Number(m.ptTotal || 0);
                    const legacyRem = Number(m.ptRemaining || 0);
                    if (legacyTotal > 0 && m.assignedTrainerId) {
                        m.ptPackages.push({
                            id: `MPT-MIG-${m.id}`,
                            ptPlanId: "PT-02",
                            planName: m.plan || "PT Package",
                            trainerId: m.assignedTrainerId,
                            trainerName: m.assignedTrainerName || "Trainer",
                            sessionsTotal: legacyTotal,
                            sessionsRemaining: Math.max(0, legacyRem),
                            price: 1650,
                            paidAmount: 1650,
                            commissionType: "percent",
                            commissionValue: Number(m.ptCommissionPct ?? 40),
                            perSessionCommission: Math.round((1650 / Math.max(1, legacyTotal)) * (Number(m.ptCommissionPct ?? 40) / 100)),
                            purchasedAt: new Date().toISOString(),
                            status: legacyRem > 0 ? "Active" : "Completed"
                        });
                    }
                    mutated = true;
                }
            });
        }
        if (ws._ptShapeVersion !== 1) {
            ws._ptShapeVersion = 1;
            mutated = true;
        }
        return mutated;
    }

    function ensureRichDemoWorkspace(overrides) {
        const ws = getActiveWorkspace();
        if (ws) {
            if (ensureWorkspacePtShape(ws)) {
                updateActiveWorkspace((cur) => ensureWorkspacePtShape(cur));
            }
            return ws;
        }
        const store = getStore();
        if (store.accounts.length > 0 && !store.activeAccountId) {
            const firstId = store.accounts[0].id;
            if (store.workspaces[firstId]) {
                store.activeAccountId = firstId;
                ensureWorkspacePtShape(store.workspaces[firstId]);
                saveStore(store);
                return store.workspaces[firstId];
            }
        }
        return createRichDemoWorkspace(overrides);
    }

    function computePtCommissionAmounts(pkg) {
        const p = pkg || {};
        const sessions = Math.max(1, Number(p.sessions || p.sessionsTotal || 1));
        const price = Math.max(0, Number(p.price || 0));
        const cType = p.commissionType || "percent";
        const cVal = Math.max(0, Number(p.commissionValue ?? p.commissionPct ?? p.ptCommissionPct ?? getDefaultPtCommission()));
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
    }

    function getMemberPtPackagesForTrainer(member, trainerId) {
        if (!member) return [];
        const cleanTid = String(trainerId || "").trim().toUpperCase();
        const pkgs = Array.isArray(member.ptPackages) ? member.ptPackages : [];
        return pkgs.filter((pkg) => {
            if (!pkg) return false;
            if (!cleanTid) return true;
            return String(pkg.trainerId || "").trim().toUpperCase() === cleanTid;
        });
    }

    function syncMemberLegacyPtSummary(member, fallbackTrainerId) {
        if (!member) return;
        const pkgs = Array.isArray(member.ptPackages) ? member.ptPackages : [];
        const total = pkgs.reduce((s, p) => s + Number(p.sessionsTotal || 0), 0);
        const rem = pkgs.reduce((s, p) => s + Math.max(0, Number(p.sessionsRemaining || 0)), 0);
        const primary = pkgs.find((p) => Number(p.sessionsRemaining || 0) > 0) || pkgs[0] || null;
        member.ptTotal = total;
        member.ptRemaining = rem;
        if (primary) {
            member.assignedTrainerId = primary.trainerId || fallbackTrainerId || member.assignedTrainerId || "";
            member.assignedTrainerName = primary.trainerName || member.assignedTrainerName || "";
            member.ptCommissionPct = Number(primary.commissionValue ?? getDefaultPtCommission());
        }
    }

    function buyDemoPtPackage(opts) {
        const input = opts || {};
        const memberId = String(input.memberId || "").trim();
        const ptPlanId = String(input.ptPlanId || "").trim();
        const trainerId = String(input.trainerId || "").trim();
        if (!memberId || !ptPlanId || !trainerId) {
            return { ok: false, errorCode: "missing_params" };
        }

        let result = { ok: false, errorCode: "not_found" };
        updateActiveWorkspace((ws) => {
            ensureWorkspacePtShape(ws);
            const member = (ws.members || []).find((m) => m.id === memberId);
            const ptPlan = (ws.ptPlans || []).find((p) => p.id === ptPlanId && p.status !== "Hidden");
            const trainerObj = (ws.staff || []).find((s) => String(s.id || "").toUpperCase() === trainerId.toUpperCase());
            if (!member || !ptPlan) {
                result = { ok: false, errorCode: !member ? "member_not_found" : "plan_not_found" };
                return;
            }
            const trainerName = String(input.trainerName || (trainerObj && trainerObj.name) || trainerId).trim();
            const calc = computePtCommissionAmounts(ptPlan);
            const payMethod = String(input.paymentMethod || "Cash").trim();
            const amountPaid = input.amountPaid != null ? Math.max(0, Number(input.amountPaid)) : calc.price;
            const nowIso = new Date().toISOString();
            const todayShort = formatShortDate(new Date());

            if (!Array.isArray(member.ptPackages)) member.ptPackages = [];
            const createdPkg = {
                id: "MPT-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
                ptPlanId: ptPlan.id,
                planName: ptPlan.name,
                trainerId: trainerObj ? trainerObj.id : trainerId,
                trainerName,
                sessionsTotal: calc.sessions,
                sessionsRemaining: calc.sessions,
                price: calc.price,
                paidAmount: amountPaid,
                commissionType: calc.commissionType,
                commissionValue: calc.commissionValue,
                perSessionCommission: calc.perSession,
                purchasedAt: nowIso,
                purchasedDate: todayShort,
                status: "Active"
            };
            member.ptPackages.unshift(createdPkg);
            syncMemberLegacyPtSummary(member, createdPkg.trainerId);

            if (!Array.isArray(ws.payments)) ws.payments = [];
            ws.payments.unshift({
                id: "PAY-PT-" + Date.now(),
                receipt: "PT-" + String(Date.now()).slice(-4),
                memberId: member.id,
                member: member.name,
                phone: member.phone || "",
                plan: `${ptPlan.name} (${trainerName})`,
                category: "pt_package",
                amount: amountPaid,
                method: payMethod,
                date: todayShort,
                recordedBy: `${trainerName} (${createdPkg.trainerId})`,
                status: amountPaid < calc.price ? "Partial" : "Paid"
            });

            result = {
                ok: true,
                ptPackage: createdPkg,
                memberId: member.id,
                memberName: member.name
            };
        });

        if (result.ok) {
            pushDemoNotification({
                actorName: result.ptPackage.trainerName,
                actorCode: result.ptPackage.trainerId,
                actorRole: "trainer",
                actionType: "pt_package_purchased",
                targetName: result.memberName,
                titleAr: "شراء باقة تدريب شخصي (PT)",
                titleEn: "PT Package Purchased",
                messageAr: `أضاف المدرب ${result.ptPackage.trainerName} (${result.ptPackage.trainerId}) باقة «${result.ptPackage.planName}» (${result.ptPackage.sessionsTotal} جلسات · ${result.ptPackage.price.toLocaleString()} ج.م) للعضو ${result.memberName}.`,
                messageEn: `Coach ${result.ptPackage.trainerName} (${result.ptPackage.trainerId}) added "${result.ptPackage.planName}" (${result.ptPackage.sessionsTotal} sessions · ${result.ptPackage.price.toLocaleString()} EGP) to ${result.memberName}.`
            });
        }
        return result;
    }

    function startDemoPtSession(opts) {
        const input = opts || {};
        const memberId = String(input.memberId || "").trim();
        const trainerId = String(input.trainerId || "").trim();
        if (!memberId || !trainerId) return { ok: false, errorCode: "missing_params" };

        const durationMs = Number(input.durationMs || (window.GYMOS_SESSION_CONFIG?.durationMs) || 120 * 60 * 1000);
        let result = { ok: false, errorCode: "not_found" };

        updateActiveWorkspace((ws) => {
            ensureWorkspacePtShape(ws);
            const member = (ws.members || []).find((m) => m.id === memberId);
            if (!member) {
                result = { ok: false, errorCode: "member_not_found" };
                return;
            }

            // First check if already in active PT session with this trainer
            const cleanTid = trainerId.toUpperCase();
            const alreadyActive = (ws.activePtSessions || []).find(
                (s) => s.memberId === member.id && String(s.trainerId || "").toUpperCase() === cleanTid
            );
            if (alreadyActive) {
                result = { ok: false, errorCode: "already_active", session: alreadyActive };
                return;
            }

            const matchingPkgs = getMemberPtPackagesForTrainer(member, trainerId).filter(
                (p) => Number(p.sessionsRemaining || 0) > 0
            );
            if (!matchingPkgs.length) {
                result = { ok: false, errorCode: "no_pt_subscription", member };
                return;
            }

            // Pick the oldest active package with sessions remaining (FIFO)
            const targetPkg = matchingPkgs[matchingPkgs.length - 1];
            const calc = computePtCommissionAmounts(targetPkg);
            const staffObj = (ws.staff || []).find((s) => String(s.id || "").toUpperCase() === cleanTid);
            const trainerName = String(input.trainerName || targetPkg.trainerName || (staffObj && staffObj.name) || trainerId);
            const startedAtMs = Date.now();
            const session = {
                id: "PTSES-" + startedAtMs + "-" + Math.random().toString(36).slice(2, 5),
                memberId: member.id,
                memberName: member.name,
                memberPhone: member.phone || "",
                trainerId: staffObj ? staffObj.id : trainerId,
                trainerName,
                ptPackageId: targetPkg.id,
                ptPlanId: targetPkg.ptPlanId || "",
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

            ws.activePtSessions.unshift(session);
            result = { ok: true, session, member };
        });

        return result;
    }

    function completeDemoPtSession(sessionId, mode) {
        if (!sessionId) return { ok: false, errorCode: "missing_session" };
        let result = { ok: false, errorCode: "not_found" };
        updateActiveWorkspace((ws) => {
            ensureWorkspacePtShape(ws);
            const idx = (ws.activePtSessions || []).findIndex((s) => s.id === sessionId);
            if (idx < 0) {
                result = { ok: false, errorCode: "already_completed_or_missing" };
                return;
            }
            // Remove atomically before deducting to prevent double deduction
            const session = ws.activePtSessions.splice(idx, 1)[0];
            const member = (ws.members || []).find((m) => m.id === session.memberId);
            let pkg = null;
            if (member && Array.isArray(member.ptPackages)) {
                pkg =
                    member.ptPackages.find((p) => p.id === session.ptPackageId && Number(p.sessionsRemaining || 0) > 0) ||
                    getMemberPtPackagesForTrainer(member, session.trainerId).find((p) => Number(p.sessionsRemaining || 0) > 0) ||
                    null;
            }
            let nextRemaining = 0;
            let totalSessions = Number(session.sessionsTotal || 0);
            if (pkg) {
                pkg.sessionsRemaining = Math.max(0, Number(pkg.sessionsRemaining || 0) - 1);
                if (pkg.sessionsRemaining === 0) pkg.status = "Completed";
                nextRemaining = pkg.sessionsRemaining;
                totalSessions = Number(pkg.sessionsTotal || totalSessions);
            }
            if (member) {
                member.lastVisit = formatShortDate(new Date());
                syncMemberLegacyPtSummary(member, session.trainerId);
            }

            const now = new Date();
            const entry = {
                id: "PTLOG-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
                sessionId: session.id,
                memberId: session.memberId,
                memberName: session.memberName,
                trainerId: session.trainerId,
                trainerName: session.trainerName,
                plan: session.planName || "PT Package",
                commissionType: session.commissionType || "percent",
                commissionPct: session.commissionType === "percent" ? Number(session.commissionValue || 0) : 0,
                commissionValue: Number(session.commissionValue || 0),
                sessionValue: Number(session.sessionValue || 0),
                commissionAmount: Number(session.commissionAmount || 0),
                completionMode: mode || "manual",
                date: formatShortDate(now),
                month: now.toISOString().slice(0, 7),
                createdAt: now.toISOString(),
                notes: mode === "auto_timeout" ? "Completed automatically after 2h timer" : "Ended by trainer"
            };
            ws.ptSessionsLog.unshift(entry);
            result = {
                ok: true,
                entry,
                ptRemaining: nextRemaining,
                ptTotal: totalSessions
            };
        });

        if (result.ok) {
            pushDemoNotification({
                actorName: result.entry.trainerName,
                actorCode: result.entry.trainerId,
                actorRole: "trainer",
                actionType: "pt_session",
                targetName: result.entry.memberName,
                titleAr: "اكتمال جلسة PT",
                titleEn: "PT session completed",
                messageAr: `اكتملت جلسة PT للعضو ${result.entry.memberName} مع ${result.entry.trainerName} (تم خصم جلسة واحدة واحتساب عمولة ${result.entry.commissionAmount} ج.م، المتبقي ${result.ptRemaining}/${result.ptTotal}).`,
                messageEn: `Completed PT session for ${result.entry.memberName} with ${result.entry.trainerName} (-1 session, +${result.entry.commissionAmount} EGP commission, ${result.ptRemaining}/${result.ptTotal} left).`
            });
        }
        return result;
    }

    function sweepExpiredPtSessions() {
        const ws = getActiveWorkspace();
        if (!ws || !Array.isArray(ws.activePtSessions) || !ws.activePtSessions.length) return [];
        const nowMs = Date.now();
        const expiredIds = ws.activePtSessions
            .filter((s) => Number(s.expiresAtMs || new Date(s.expiresAt || 0).getTime()) <= nowMs)
            .map((s) => s.id);
        const completed = [];
        expiredIds.forEach((sid) => {
            const res = completeDemoPtSession(sid, "auto_timeout");
            if (res && res.ok) completed.push(res);
        });
        return completed;
    }

    function logDemoPtSession(opts) {
        const input = opts || {};
        const memberId = String(input.memberId || "").trim();
        if (!memberId) return { ok: false, errorCode: "missing_member" };

        let result = { ok: false, errorCode: "not_found" };
        updateActiveWorkspace((ws) => {
            ensureWorkspacePtShape(ws);
            if (!Array.isArray(ws.members)) return;
            const member = ws.members.find((m) => m.id === memberId);
            if (!member) return;

            const trainerId = String(input.trainerId || member.assignedTrainerId || "ST-05").trim();
            const matchingPkg = getMemberPtPackagesForTrainer(member, trainerId).find((p) => Number(p.sessionsRemaining || 0) > 0) ||
                (Array.isArray(member.ptPackages) ? member.ptPackages.find((p) => Number(p.sessionsRemaining || 0) > 0) : null);

            if (!matchingPkg) {
                result = { ok: false, errorCode: "no_sessions_left" };
                return;
            }

            const calc = computePtCommissionAmounts(matchingPkg);
            matchingPkg.sessionsRemaining = Math.max(0, Number(matchingPkg.sessionsRemaining || 0) - 1);
            if (matchingPkg.sessionsRemaining === 0) matchingPkg.status = "Completed";
            member.lastVisit = formatShortDate(new Date());
            syncMemberLegacyPtSummary(member, matchingPkg.trainerId);

            if (!Array.isArray(ws.ptSessionsLog)) ws.ptSessionsLog = [];
            const now = new Date();
            const entry = {
                id: "PTLOG-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
                memberId: member.id,
                memberName: member.name,
                trainerId: matchingPkg.trainerId || trainerId,
                trainerName: matchingPkg.trainerName || "Trainer",
                plan: matchingPkg.planName || "PT Package",
                commissionType: calc.commissionType,
                commissionPct: calc.commissionType === "percent" ? calc.commissionValue : 0,
                commissionValue: calc.commissionValue,
                sessionValue: calc.sessionValue,
                commissionAmount: calc.perSession,
                date: formatShortDate(now),
                month: now.toISOString().slice(0, 7),
                createdAt: now.toISOString(),
                notes: String(input.notes || "").trim()
            };
            ws.ptSessionsLog.unshift(entry);
            result = {
                ok: true,
                ptRemaining: matchingPkg.sessionsRemaining,
                ptTotal: Number(matchingPkg.sessionsTotal || calc.sessions),
                commissionAmount: calc.perSession,
                entry
            };
        });

        if (result.ok) {
            pushDemoNotification({
                actorName: result.entry.trainerName,
                actorCode: result.entry.trainerId,
                actorRole: "trainer",
                actionType: "pt_session",
                targetName: result.entry.memberName,
                titleAr: "تسجيل جلسة PT",
                titleEn: "PT session logged",
                messageAr: `تم تسجيل جلسة PT للعضو ${result.entry.memberName} مع ${result.entry.trainerName} (المتبقي ${result.ptRemaining} من ${result.ptTotal}).`,
                messageEn: `Logged PT session for ${result.entry.memberName} with ${result.entry.trainerName} (${result.ptRemaining}/${result.ptTotal} left).`
            });
        }

        return result;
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
            ptPlans: [],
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
            classes: [],
            activePtSessions: [],
            ptSessionsLog: []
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
                commissionRate: st.commissionRate,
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
            saveDemoSettings({
                gymName: account.gymName,
                gymPhone: account.contactNumbers.join(" · "),
                gymEmail: account.email,
                gymAddress: account.address,
                gymCurrency: "EGP",
                gymTimezone: "Africa/Cairo",
                receiptFooter: "",
                enableTrainers: true,
                defaultPtCommission: 40
            });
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

    function authenticateDemoEmail(email, _password) {
        const cleanEmail = String(email || "").trim().toLowerCase();
        ensureRichDemoWorkspace();
        const store = getStore();
        let match = cleanEmail
            ? store.accounts.find((acc) => String(acc.email || "").toLowerCase() === cleanEmail)
            : null;
        if (!match) {
            match = store.accounts.find((acc) => acc.id === store.activeAccountId) || store.accounts[0];
        }
        if (match) {
            store.activeAccountId = match.id;
            saveStore(store);
        }
        try {
            sessionStorage.setItem(MODE_SESSION_KEY, "demo");
            localStorage.setItem("gymos_demo_user_role", "OWN-01");
            const ws = store.workspaces[store.activeAccountId];
            if (ws) {
                saveDemoSettings({
                    gymName: ws.gymName,
                    gymPhone: (ws.contactNumbers || [ws.phone]).filter(Boolean).join(" · "),
                    gymEmail: ws.email,
                    gymAddress: ws.address,
                    gymCurrency: "EGP",
                    gymTimezone: "Africa/Cairo"
                });
            }
        } catch (_err) {
            // Ignore
        }
        return { ok: true, account: match };
    }

    function authenticateDemoStaff(staffId, _password) {
        const rawId = String(staffId || "").trim().toUpperCase() || "ST-01";
        const normalizedId = rawId === "REC-01" ? "ST-01" : rawId;
        ensureRichDemoWorkspace();
        const store = getStore();
        let targetAccountId = store.activeAccountId || (store.accounts[0] && store.accounts[0].id);
        let foundStaff = null;

        const wsIds = Object.keys(store.workspaces);
        for (let i = 0; i < wsIds.length; i++) {
            const ws = store.workspaces[wsIds[i]];
            if (ws && Array.isArray(ws.staff)) {
                const match = ws.staff.find((s) => {
                    const sid = String(s.id || "").trim().toUpperCase();
                    return sid === rawId || sid === normalizedId;
                });
                if (match) {
                    targetAccountId = wsIds[i];
                    foundStaff = match;
                    break;
                }
            }
        }

        // In Demo Mode, accept any Staff ID and auto-provision a realistic local staff profile if needed.
        if (!foundStaff && targetAccountId && store.workspaces[targetAccountId]) {
            const ws = store.workspaces[targetAccountId];
            if (!Array.isArray(ws.staff)) ws.staff = [];
            const idLower = normalizedId.toLowerCase();
            const isTrainer = idLower.includes("tr") || idLower.includes("coach") || idLower.includes("st-05");
            const isAccountant = idLower.includes("acc") || idLower.includes("fin") || idLower.includes("st-04");
            const isOwner = idLower.includes("own");
            const roleKey = isOwner ? "owner" : isTrainer ? "trainer" : isAccountant ? "accountant" : "reception";
            const roleName = isOwner
                ? "Owner"
                : isTrainer
                  ? "Trainer"
                  : isAccountant
                    ? "Accountant"
                    : "Receptionist";
            const access = isOwner
                ? [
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
                : isTrainer
                  ? ["My classes", "Members", "Check-in"]
                  : isAccountant
                    ? ["Payments", "Reports", "Expenses", "Withdrawals", "Salaries"]
                    : ["Members", "Subscriptions", "Payments", "Check-in", "Renewals"];

            foundStaff = {
                id: normalizedId,
                name: normalizedId,
                role: roleName,
                roleKey,
                commissionRate: isTrainer ? getDefaultPtCommission() : undefined,
                access,
                sensitiveActions: isOwner ? ["Delete a member", "Give a discount", "Refund a payment"] : [],
                accessLabel: access.join(", "),
                status: "Active"
            };
            ws.staff.push(foundStaff);
            saveStore(store);
        }

        store.activeAccountId = targetAccountId;
        saveStore(store);
        try {
            sessionStorage.setItem(MODE_SESSION_KEY, "demo");
            localStorage.setItem("gymos_demo_user_role", foundStaff ? foundStaff.id : "OWN-01");
        } catch (_err) {
            // Ignore
        }
        return { ok: true, staff: foundStaff };
    }

    function enterDemoMode() {
        try {
            sessionStorage.setItem(MODE_SESSION_KEY, "demo");
            ensureRichDemoWorkspace();
            const roleId = localStorage.getItem("gymos_demo_user_role");
            const ws = getActiveWorkspace();
            const validRole = roleId && ws && Array.isArray(ws.staff) && ws.staff.some((s) => s.id === roleId);
            if (!validRole) {
                localStorage.setItem("gymos_demo_user_role", "OWN-01");
            }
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
        [
            "gymos_demo_user_role",
            "gymos_demo_settings_data",
            "gymos_demo_gym_settings_data",
            "gymos_demo_twofa_enabled",
            "gymos_demo_twofa_phone"
        ].forEach((key) => {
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
                background: radial-gradient(circle at 50% 30%, rgba(235, 189, 75, 0.14), rgba(8, 8, 9, 0.97) 68%);
                color: #f8f8f8;
                font-family: "Readex Pro", "Segoe UI", Tahoma, system-ui, sans-serif;
                animation: demoLoaderFadeIn 0.18s ease forwards;
            }
            @keyframes demoLoaderFadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes demoDumbbellPulse {
                0%, 100% { transform: scale(0.96); opacity: 0.92; }
                50% { transform: scale(1.04); opacity: 1; }
            }
            .demo-loader-card {
                width: min(440px, 100%);
                padding: 26px 28px 28px;
                border-radius: 18px;
                border: 1px solid rgba(235, 189, 75, 0.35);
                background: #121216;
                box-shadow: 0 24px 60px rgba(0, 0, 0, 0.72);
                text-align: center;
            }
            .demo-loader-lottie-wrap {
                width: 96px;
                height: 96px;
                margin: 0 auto 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                animation: demoDumbbellPulse 1.1s ease-in-out infinite;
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
                font-size: 21px;
                font-weight: 700;
                color: #ffffff;
            }
            .demo-loader-step {
                margin: 0 0 20px;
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
                width: 100%;
                height: 100%;
                border-radius: 999px;
                background: linear-gradient(90deg, #c99a2e, #f7d374);
                transform-origin: left center;
                transform: scaleX(0);
                will-change: transform;
            }
            [dir="rtl"] .demo-loader-fill {
                transform-origin: right center;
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

    function pauseBackgroundAnimationsForDemoLaunch() {
        try {
            if (window.gymosCurtain && typeof window.gymosCurtain.pause === "function") {
                window.gymosCurtain.pause();
            }
            document.querySelectorAll("video").forEach((vid) => {
                if (vid && typeof vid.pause === "function" && !vid.paused) {
                    vid.pause();
                }
            });
        } catch (_err) {
            // Ignore
        }
    }

    function startDemoLoadingFlow(targetUrl, durationMs) {
        const totalMs = Math.min(1200, Math.max(550, Number(durationMs) || 850));
        pauseBackgroundAnimationsForDemoLaunch();
        ensureLoadingOverlayStyles();

        const existing = document.getElementById("gymos-demo-loader");
        if (existing) existing.remove();

        const isAr =
            document.documentElement.lang === "ar" ||
            (window.GYM_I18N && window.GYM_I18N.getLanguage() === "ar");

        const steps = isAr
            ? [
                  "جارٍ فصل الوضع التجريبي تمامًا عن قاعدة البيانات...",
                  "جارٍ تجهيز بيانات محلية متكاملة...",
                  "بيئة تجريبية محلية جاهزة للدخول..."
              ]
            : [
                  "Isolating Demo Mode from live database...",
                  "Preparing local demo workspace...",
                  "Offline Demo workspace is ready..."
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
                    <svg viewBox="0 0 120 120" width="84" height="84" fill="none">
                        <rect x="24" y="54" width="72" height="12" rx="6" fill="#ebbd4b" />
                        <rect x="16" y="34" width="12" height="52" rx="6" fill="#f7d374" />
                        <rect x="30" y="24" width="14" height="72" rx="7" fill="#c99a2e" />
                        <rect x="76" y="24" width="14" height="72" rx="7" fill="#c99a2e" />
                        <rect x="92" y="34" width="12" height="52" rx="6" fill="#f7d374" />
                    </svg>
                </div>
                <div class="demo-loader-badge" data-no-translate="true">LOCAL DEMO MODE</div>
                <h2 class="demo-loader-title" data-no-translate="true">${
                    isAr ? "جارٍ تشغيل الوضع التجريبي المحلي" : "Launching Local Demo Mode"
                }</h2>
                <p class="demo-loader-step" id="demo-loader-step" data-no-translate="true">${steps[0]}</p>
                <div class="demo-loader-track"><div class="demo-loader-fill" id="demo-loader-fill"></div></div>
                <div class="demo-loader-meta" data-no-translate="true">
                    <span>${isAr ? "محلي بالكامل · بدون قاعدة بيانات" : "100% Local · Offline Demo"}</span>
                    <span id="demo-loader-pct">0%</span>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const fillEl = document.getElementById("demo-loader-fill");
        const pctEl = document.getElementById("demo-loader-pct");
        const stepEl = document.getElementById("demo-loader-step");
        const start = performance.now();
        const inPages = window.location.pathname.includes("/pages/");
        const fallbackDashboard = inPages ? "dashboard.html?mode=demo" : "pages/dashboard.html?mode=demo";

        let demoInitialized = false;
        let lastPct = -1;
        let lastStepIdx = 0;

        function tick(now) {
            if (!demoInitialized) {
                demoInitialized = true;
                enterDemoMode();
            }
            const elapsed = now - start;
            const progress = Math.min(1, elapsed / totalMs);
            const pct = Math.round(progress * 100);
            if (fillEl) fillEl.style.transform = `scaleX(${progress})`;
            if (pct !== lastPct) {
                lastPct = pct;
                if (pctEl) pctEl.textContent = pct + "%";
            }
            const idx = Math.min(steps.length - 1, Math.floor(progress * steps.length));
            if (idx !== lastStepIdx) {
                lastStepIdx = idx;
                if (stepEl) stepEl.textContent = steps[idx];
            }
            if (progress < 1) {
                window.requestAnimationFrame(tick);
            } else {
                window.location.href = targetUrl || fallbackDashboard;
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
        DEMO_SETTINGS_KEY,
        isDemoMode,
        storageKey,
        escapeHtml,
        getStore,
        saveStore,
        getDemoSettings,
        saveDemoSettings,
        isTrainersEnabled,
        getDefaultPtCommission,
        createRichDemoWorkspace,
        ensureRichDemoWorkspace,
        ensureWorkspacePtShape,
        computePtCommissionAmounts,
        getMemberPtPackagesForTrainer,
        buyDemoPtPackage,
        startDemoPtSession,
        completeDemoPtSession,
        sweepExpiredPtSessions,
        logDemoPtSession,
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
