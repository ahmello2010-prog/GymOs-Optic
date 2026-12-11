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
