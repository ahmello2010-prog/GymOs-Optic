/* نظام الترجمة الأساسي: يعتمد على data-i18n و data-i18n-placeholder. */
(function () {
    const translations = {
        en: {
            "nav.dashboard": "Dashboard",
            "nav.members": "Members",
            "nav.subscriptions": "Subscriptions",
            "nav.payments": "Payments",
            "nav.checkin": "Check-in",
            "nav.attendance": "Attendance",
            "nav.renewals": "Renewals",
            "nav.reports": "Reports",
            "nav.expenses": "Expenses",
            "nav.withdrawals": "Withdrawals",
            "nav.salaries": "Salaries",
            "nav.myclasses": "My classes",
            "nav.staff": "Staff & access",
            "nav.settings": "Settings",
            "branch.one": "Branch 1",
            "branch.two": "Branch 2",
            "branch.all": "All branches",
            "role.owner": "Owner",
            "role.receptionist": "Receptionist",
            "role.accountant": "Accountant",
            "role.trainer": "Trainer",
            "initial.ahmed": "A",
            "action.signout": "Sign out",
            "common.save": "Save changes",
            "common.cancel": "Cancel",
            "common.search": "Search",
            "common.loading": "Loading..."
        },
        ar: {
            "nav.dashboard": "لوحة التحكم",
            "nav.members": "الأعضاء",
            "nav.subscriptions": "الاشتراكات",
            "nav.payments": "المدفوعات",
            "nav.checkin": "تسجيل الحضور",
            "nav.attendance": "الحضور",
            "nav.renewals": "التجديدات",
            "nav.reports": "التقارير",
            "nav.expenses": "المصروفات",
            "nav.withdrawals": "المسحوبات",
            "nav.salaries": "الرواتب",
            "nav.myclasses": "حصصي",
            "nav.staff": "الموظفون والصلاحيات",
            "nav.settings": "الإعدادات",
            "branch.one": "الفرع 1",
            "branch.two": "الفرع 2",
            "branch.all": "كل الفروع",
            "role.owner": "المالك",
            "role.receptionist": "موظف الاستقبال",
            "role.accountant": "المحاسب",
            "role.trainer": "المدرب",
            "initial.ahmed": "أ",
            "action.signout": "تسجيل الخروج",
            "common.save": "حفظ التغييرات",
            "common.cancel": "إلغاء",
            "common.search": "بحث",
            "common.loading": "جارٍ التحميل..."
        }
    };

    function isPlatformAdminPage() {
        return /\/(?:super-admin|admin-login)\.html$/i.test(window.location.pathname);
    }

    function getLanguage() {
        const rawKey = isPlatformAdminPage() ? "gym_admin_lang" : "gym_lang";
        const key = window.GYM_DEMO ? window.GYM_DEMO.storageKey(rawKey) : rawKey;
        if (isPlatformAdminPage()) return localStorage.getItem(key) === "ar" ? "ar" : "en";
        return localStorage.getItem(key) === "en" ? "en" : "ar";
    }

    const phrases = {
        "Log in": "تسجيل الدخول",
        "Log In": "تسجيل الدخول",
        "log in": "تسجيل الدخول",
        "Login": "تسجيل الدخول",
        "Log out": "تسجيل الخروج",
        "Sign up": "إنشاء حساب",
        "Sign Up": "إنشاء حساب",
        "sign up": "إنشاء حساب",
        "تسجيل الدخول (Log in)": "تسجيل الدخول",
        "إنشاء حساب (Sign up)": "إنشاء حساب",
        "Sign in": "تسجيل الدخول",
        "sign in": "تسجيل الدخول",
        "Sign out": "تسجيل الخروج",
        "Sign out all": "تسجيل الخروج من جميع الأجهزة",
        "Sign in to your gym workspace": "سجّل الدخول إلى مساحة عمل صالتك الرياضية",
        "Sign in with your staff ID": "تسجيل الدخول باستخدام معرّف الموظف",
        "Sign in with Email": "تسجيل الدخول بالبريد الإلكتروني",
        "← Sign in with Email": "تسجيل الدخول بالبريد الإلكتروني →",
        "Sign in with your staff ID →": "تسجيل الدخول بمعرّف الموظف ←",
        "Back to sign in": "العودة إلى تسجيل الدخول",
        "Forgot password?": "هل نسيت كلمة المرور؟",
        "Reset your password": "إعادة تعيين كلمة المرور",
        "Enter the email on your account and we will send you a reset link.": "أدخل البريد الإلكتروني لحسابك وسنرسل إليك رابط إعادة التعيين.",
        "Send reset link": "إرسال رابط إعادة التعيين",
        "Link sent": "تم إرسال الرابط",
        "Check your email": "تحقق من بريدك الإلكتروني",
        "If the address is on a GymOS account, the reset link is on its way.": "إذا كان البريد مسجلًا في GymOS، فسيصلك رابط إعادة التعيين الآن.",
        "Did not get it?": "لم يصلك الرابط؟",
        "Send again": "إعادة الإرسال",
        "Choose a new password": "اختر كلمة مرور جديدة",
        "Enter and confirm your new password.": "أدخل كلمة المرور الجديدة ثم أكدها.",
        "New password": "كلمة المرور الجديدة",
        "Confirm new password": "تأكيد كلمة المرور الجديدة",
        "Update password": "تحديث كلمة المرور",
        "Password updated": "تم تحديث كلمة المرور",
        "Your password has been changed. Sign in with your new password.": "تم تغيير كلمة المرور بنجاح. يمكنك تسجيل الدخول بكلمة المرور الجديدة الآن.",
        "Authentication mode": "طريقة تسجيل الدخول",
        "Branch access is set by the owner.": "يحدد المالك صلاحيات الوصول للفروع.",

        // Landing page (index.html)
        "Optic GymOS — Your Gym, in Sync": "Optic GymOS — إدارة متكاملة لصالتك الرياضية",
        "Main Page": "الصفحة الرئيسية",
        "Knowledge": "الدليل التعريفي",
        "Teamwork": "فريق العمل",
        "DEMO MODE": "وضع الديمو",
        "Exit Demo Mode": "إنهاء وضع الديمو",
        "• Seamless entry for members": "• دخول سريع وسلس للأعضاء",
        "Total control for your gym.": "تحكم كامل في كل تفاصيل صالتك الرياضية.",
        "A fast, friction-free check-in experience at the door, backed by a clear workspace that keeps your subscriptions, team permissions, and daily operations running smoothly.": "تجربة تسجيل حضور سريعة على الباب، مدعومة بلوحة إدارة واضحة تحفظ الاشتراكات وصلاحيات الفريق والعمليات اليومية بسلاسة.",
        "Enter your workspace": "ادخل إلى مساحة العمل",
        "Play on Demo Mode": "جرّب الوضع التجريبي (Demo)",
        "GYM WORKSPACES": "مساحات عمل الصالات",
        "Single-Gym Core": "إدارة الصالة الواحدة",
        "Multi-branch check-ins, plans & team": "تسجيل الحضور والباقات وفريق العمل للفروع",
        "GYMOS KNOWLEDGE": "دليل استخدام GymOS",
        "Everything you need to run your gym on GymOS": "كل ما تحتاجه لإدارة صالتك الرياضية عبر GymOS",
        "Short guides, setup steps and answers for owners, reception, accountants and trainers.": "شروحات موجزة وخطوات إعداد وإجابات للمالك والاستقبال والمحاسبين والمدربين.",
        "Start here": "ابدأ من هنا",
        "Set up your gym in 10 minutes": "جهّز صالتك الرياضية خلال 10 دقائق",
        "Add your gym details, branches, working hours, and logo.": "أضف بيانات الصالة والفروع وساعات العمل والشعار.",
        "Add members and plans": "أضف الأعضاء والباقات",
        "Create membership plans with pricing and duration, and add members and leads.": "أنشئ باقات الاشتراك بالأسعار والمدد، وأضف الأعضاء والمهتمين بالاشتراك.",
        "Check members in at the door": "سجّل حضور الأعضاء عند الدخول",
        "Search by name, phone, or member ID, and handle expired, frozen, or unregistered entries.": "ابحث بالاسم أو رقم الهاتف أو معرّف العضو، وتعامل مع الاشتراكات المنتهية أو المجمدة أو الدخول غير المسجل.",
        "Run the day": "إدارة التشغيل اليومي",
        "Subscriptions and renewals": "الاشتراكات والتجديدات",
        "See who is expiring soon, renew in one step, and manage freeze days.": "تابع الاشتراكات القريبة من الانتهاء، وجدّد بخطوة واحدة، وأدِر أيام التجميد.",
        "Payments and balances": "المدفوعات والأرصدة المستحقة",
        "Record payments and track overdue balances, refunds, and receipts.": "سجّل المدفوعات وتابع المبالغ المتأخرة والمرتجعات والإيصالات.",
        "Attendance and reports": "سجل الحضور والتقارير",
        "Track daily attendance, revenue versus expenses, profit, withdrawals, and salaries.": "تابع الحضور اليومي، والإيرادات مقابل المصروفات، وصافي الربح، والمسحوبات، والرواتب.",
        "Team and access": "الفريق والصلاحيات",
        "Staff and permissions": "الموظفون والصلاحيات",
        "Add staff members, choose what each role can access, and start from a ready-made template.": "أضف الموظفين، وحدد صلاحيات كل معرّف، أو ابدأ من نموذج صلاحيات جاهز.",
        "Branch by branch": "إدارة كل فرع على حدة",
        "Each branch keeps its own members, schedules, and numbers separately.": "يحتفظ كل فرع بأعضائه وجداوله وأرقامه المالية بشكل مستقل.",
        "Answers": "أسئلة شائعة",
        "What happens when a subscription expires?": "ماذا يحدث عند انتهاء الاشتراك؟",
        "The member cannot check in until they renew, unless the owner approves an exception entry.": "لا يمكن للعضو تسجيل الدخول حتى يجدد اشتراكه، إلا إذا وافق المالك على دخول استثنائي.",
        "Can reception view owner reports?": "هل يمكن لموظف الاستقبال رؤية تقارير المالك؟",
        "No, each role only sees what belongs to its access.": "لا، يرى كل دور الشاشات والبيانات المسموح بها في صلاحياته فقط.",
        "Can I manage more than one branch?": "هل يمكنني إدارة أكثر من فرع؟",
        "Yes, and each branch keeps its own data and schedules separately.": "نعم، ويحتفظ كل فرع ببياناته وجداوله وحساباته بشكل مستقل.",
        "How do members check in?": "كيف يسجل الأعضاء الحضور؟",
        "By name, phone number, member ID, or QR code.": "بالاسم أو رقم الهاتف أو معرّف العضو أو رمز QR.",
        "Can I freeze a membership?": "هل يمكن تجميد الاشتراك؟",
        "Yes, for a set number of days counted toward the subscription.": "نعم، لعدد محدد من الأيام وفق شروط الباقة.",
        "Ready to run your gym from one screen?": "هل أنت جاهز لإدارة صالتك من شاشة واحدة؟",
        "One unified workspace for front-desk check-ins, memberships, payments, and multi-branch gym operations.": "مساحة عمل موحدة لتسجيل حضور الاستقبال، والاشتراكات، والمدفوعات، وإدارة الفروع.",
        "Explore": "استكشف",
        "Enter Workspace": "دخول مساحة العمل",
        "Start Here": "ابدأ من هنا",
        "Run the Day": "التشغيل اليومي",
        "Social": "التواصل",
        "Developed by": "تطوير",
        "Optic Company": "شركة أوبتيك",
        "Back to top": "العودة للأعلى",
        "Primary navigation": "القائمة الرئيسية",
        "Gym training showcase": "عرض تدريبات الصالة",
        "Site footer": "تذييل الصفحة",
        "Optic GymOS home": "الصفحة الرئيسية لـ Optic GymOS",

        // Common UI, titles, actions & navigation
        "GymOS - Sign In": "GymOS - تسجيل الدخول",
        "GymOS - Create Gym Workspace": "GymOS - إنشاء مساحة عمل الصالة",
        "GymOS - Platform Admin Sign In": "GymOS - تسجيل دخول مدير المنصة",
        "GymOS - Dashboard": "GymOS - لوحة التحكم",
        "GymOS - Check-in": "GymOS - تسجيل الحضور",
        "GymOS - Attendance": "GymOS - الحضور",
        "GymOS - Members & Leads": "GymOS - الأعضاء والمهتمون",
        "GymOS - Member Profile": "GymOS - ملف العضو",
        "GymOS - Payments & Balances": "GymOS - المدفوعات والأرصدة",
        "GymOS - Renewals": "GymOS - التجديدات",
        "GymOS - Expenses": "GymOS - المصروفات",
        "GymOS - Reports": "GymOS - التقارير",
        "GymOS - Settings": "GymOS - الإعدادات",
        "GymOS - Staff & Access": "GymOS - الموظفون والصلاحيات",
        "GymOS - Subscriptions & Renewals": "GymOS - الاشتراكات والتجديدات",
        "GymOS - Subscription Details": "GymOS - تفاصيل الاشتراك",
        "GymOS - Platform Admin": "GymOS - مدير المنصة",
        "Branch": "الفرع",
        "Branch 1": "الفرع 1",
        "Branch 2": "الفرع 2",
        "Branch 3": "الفرع 3",
        "Main Branch": "الفرع الرئيسي",
        "Staff account": "حساب موظف",
        "Receptionist": "موظف الاستقبال",
        "Trainer": "المدرب",
        "Accountant": "المحاسب",
        "Cleaner": "عامل النظافة",
        "Manager": "مدير",
        "Other": "أخرى",
        "Blank": "فارغ",
        "Finance": "الشؤون المالية",
        "Status": "الحالة",
        "Admin ID": "معرّف المدير",
        "Access Platform": "الدخول إلى المنصة",
        "Back to Home": "العودة إلى الرئيسية",
        "Don't have a workspace yet?": "ليس لديك مساحة عمل بعد؟",
        "Already have an account?": "لديك حساب بالفعل؟",
        "Exit Demo": "إنهاء الديمو",
        "Demo Mode · Isolated clean workspace": "وضع الديمو · مساحة عمل تجريبية مستقلة",
        "Demo Mode · Creating a clean isolated workspace": "وضع الديمو · جارٍ تجهيز مساحة عمل مستقلة",
        "Create your gym workspace": "أنشئ مساحة عمل صالتك الرياضية",
        "Enter your gym details to start with a clean, empty workspace.": "أدخل بيانات صالتك لتبدأ بمساحة عمل نظيفة وجاهزة.",
        "Full name of owner or manager": "الاسم الكامل للمالك أو المدير",
        "At least 6 characters": "6 أحرف على الأقل",
        "Re-enter password": "أعد إدخال كلمة المرور",
        "Detailed Gym Address *": "العنوان التفصيلي للصالة *",
        "City, district, street name, building number, landmark": "المدينة، الحي، اسم الشارع، رقم المبنى، أقرب معلم",
        "Gym Contact Numbers *": "أرقام تواصل الصالة *",
        "Reception phone or gym hotline": "هاتف الاستقبال أو الخط الساخن للصالة",
        "Additional contact number (WhatsApp / desk)": "رقم تواصل إضافي (واتساب / الاستقبال)",
        "Check you@gymos.app. The link works for 30 minutes.": "تحقق من بريدك الإلكتروني (you@gymos.app). يعمل الرابط لمدة 30 دقيقة.",
        "GYM WORKSPACE": "مساحة عمل الصالة",
        "© 2026 Optic GymOS. All rights reserved.": "© 2026 Optic GymOS. جميع الحقوق محفوظة.",
        "Gym Website": "الموقع الإلكتروني الخاص بصالتك الرياضية",
        "Platform-wide settings for GymOS.": "إعدادات عامة لمنصة GymOS.",
        "Email me when a gym is suspended": "أرسل إليّ إشعارًا عند إيقاف صالة رياضية.",
        "Email me on failed payments": "أرسل إليّ إشعارًا عند فشل عملية دفع.",
        "Email me when a new gym signs up": "أرسل إليّ إشعارًا عند تسجيل صالة رياضية جديدة.",
        "Weekly summary every Monday": "ملخص أسبوعي يُرسل كل يوم اثنين.",
        "Alerts email": "البريد الإلكتروني لاستقبال التنبيهات",
        "Alerts go to this address only.": "تُرسل التنبيهات إلى هذا العنوان فقط.",
        "Daily check-in log across your gym. Only IDs with attendance access see this page.": "سجل الحضور اليومي في صالتك الرياضية. لا تظهر هذه الصفحة إلا للمعرّفات المصرّح لها بالاطلاع على الحضور.",
        "Export today": "تصدير بيانات اليوم",
        "Export CSV": "تصدير ملف CSV",
        "Export": "تصدير",
        "All": "الكل",
        "Today": "اليوم",
        "This week": "هذا الأسبوع",
        "This month": "هذا الشهر",
        "Last month": "الشهر الماضي",
        "REVENUE VS EXPENSES · LAST 6 MONTHS": "الإيرادات والمصروفات · آخر 6 أشهر",
        "Gym logo": "شعار الصالة",
        "Optic Gym logo": "شعار الصالة الرياضية",
        "Present": "حاضر",
        "Late": "متأخر",
        "Absent": "غائب",
        "Invited": "مدعوّ",
        "Converted": "تم تحويله",
        "Joined": "انضمّ",
        "Granted": "مسموح",
        "Lost": "مفقود",
        "Cold": "غير مهتم",
        "Follow up": "متابعة",
        "Expiring soon": "قارب على الانتهاء",
        "Expiring Soon": "ينتهي قريبًا",
        "Ending soon": "ينتهي قريبًا",
        "PRESENT TODAY": "الحضور اليوم",
        "LATE CHECK-INS": "حالات التأخر في تسجيل الحضور",
        "ABSENT TODAY": "الغياب اليوم",
        "Welcome back": "مرحبًا بعودتك",
        "Welcome back, Omar": "مرحبًا بعودتك يا عمر",
        "Check-in": "تسجيل الحضور",
        "Check-ins": "تسجيلات الحضور",
        "check-in": "تسجيل الحضور",
        "check-ins": "تسجيلات الحضور",
        "Confirm check-in": "تأكيد تسجيل الحضور",
        "Checked in today": "المسجلون اليوم",
        "In the gym now": "متواجدون بالصالة الآن",
        "Exceptions today": "استثناءات اليوم",
        "Needs owner review": "تحتاج مراجعة المالك",
        "Scan QR": "مسح رمز QR",
        "Test Modals:": "معاينة الحالات:",
        "1. Granted": "1. مسموح",
        "2. Expired": "2. منتهي",
        "3. Frozen": "3. مجمّد",
        "4. Exception": "4. استثناء",
        "5. Not Found": "5. غير موجود",
        "View all": "عرض الكل",
        "[Click frame to simulate scan]": "[اضغط على الإطار لمحاكاة المسح]",
        "Registered member to simulate": "عضو مسجل للمحاكاة",
        "Subscription inactive — renewal or exception required": "الاشتراك غير نشط — يلزم التجديد أو تسجيل دخول استثنائي",
        "Ask for exception": "طلب دخول استثنائي",
        "Renewals are recorded under Payments": "تُسجّل التجديدات في قسم المدفوعات",
        "Only the owner can unfreeze before the end date": "المالك فقط يمكنه فك التجميد قبل موعد الانتهاء",
        "Pending owner approval": "بانتظار موافقة المالك",
        "APPROVED BY": "تمت الموافقة بواسطة",
        "Prefilled with the logged-in staff member": "يُملأ تلقائيًا باسم الموظف المسجّل حاليًا",
        "NOTE (OPTIONAL)": "ملاحظة (اختياري)",
        "Note (Optional)": "ملاحظة (اختياري)",
        "Note (optional)": "ملاحظة (اختياري)",
        "Approve & check in": "موافقة وتسجيل الحضور",
        "Try again": "حاول مرة أخرى",
        "New members are added from the Members page too": "يمكن إضافة الأعضاء الجدد من صفحة الأعضاء أيضًا",
        "Your ID decides which screens you see.": "يحدد معرّفك الشاشات التي يمكنك رؤيتها.",
        "No ID yet? The owner creates one for you in Staff & access.": "ليس لديك معرّف بعد؟ سينشئه لك المالك من قسم الموظفين والصلاحيات.",
        "Platform Administration Portal": "بوابة إدارة المنصة",
        "Super Admin": "مدير المنصة",
        "Platform Admin": "مدير المنصة",
        "Everyone who trains here, and people who asked about joining.": "كل من يتدرب هنا، ومن استفسروا عن الانضمام.",
        "Plans members can buy, and who is about to renew.": "الباقات المتاحة للأعضاء، ومن اقترب موعد تجديدهم.",
        "Profits, expenses, withdrawals and salaries. Only IDs with finance access see this page.": "الأرباح والمصروفات والمسحوبات والرواتب. لا تظهر هذه الصفحة إلا للمعرّفات التي تملك صلاحية الشؤون المالية.",
        "Every payment recorded at the desk, in the app or online. Only IDs with payments access see this page.": "كل دفعة مسجلة في الاستقبال أو التطبيق أو عبر الإنترنت. لا تظهر هذه الصفحة إلا للمعرّفات التي تملك صلاحية المدفوعات.",
        "All gyms on the platform. Add a gym, suspend it, or open its details.": "كل الصالات على المنصة. أضف صالة أو أوقفها أو افتح تفاصيلها.",
        "Gym plans on the platform. Renew, change or open a plan to see its details.": "باقات الصالات على المنصة. جدّد باقة أو عدّلها أو افتح تفاصيلها.",
        "There are no fixed roles. Add any staff member and choose exactly what their ID can see and do.": "لا توجد أدوار ثابتة. أضف أي موظف وحدد بدقة ما يمكن لمعرّفه رؤيته وتنفيذه.",
        "The owner adds a staff member (receptionist, trainer, accountant, cleaner, anyone) and gets a new ID.": "يضيف المالك موظفًا (للاستقبال أو التدريب أو المحاسبة أو النظافة أو غير ذلك) ويحصل الموظف على معرّف جديد.",
        "The owner adds a staff member (receptionist, trainer, accountant, cleaner, anyone) and sets their Staff ID and password.": "يضيف المالك موظفًا (استقبال أو مدرب أو محاسب أو عامل نظافة أو أي دور) ويحدد له معرّف الموظف وكلمة المرور.",
        "The owner picks the pages and actions that this ID can use. Two receptionists can have different access.": "يحدد المالك الصفحات والإجراءات المتاحة لهذا المعرّف. ويمكن منح موظفي الاستقبال صلاحيات مختلفة.",
        "Choose exactly what this ID can open and do. Same screen for any staff member.": "حدد بدقة ما يمكن لهذا المعرّف فتحه وتنفيذه. الواجهة واحدة لجميع الموظفين.",
        "The owner hasn't turned on this page for your ID.": "لم يفعّل المالك هذه الصفحة لمعرّفك.",
        "Ask the owner if you need access.": "اطلب من المالك منحك الصلاحية إذا احتجت إليها.",
        "Ask the gym owner if you need access.": "اطلب من مالك الصالة منحك الصلاحية إذا احتجت إليها.",
        "Only the actions your ID allows.": "الإجراءات التي يسمح بها معرّفك فقط.",
        "After saving, add a subscription so the member can check in from day one. You can also do it later from their profile.": "بعد الحفظ، أضف اشتراكًا ليتمكن العضو من تسجيل الحضور فورًا. ويمكنك إضافته لاحقًا من ملف العضو.",
        "Create a member profile, then add their subscription": "أنشئ ملفًا للعضو، ثم أضف اشتراكه.",
        "Check the number, or add them as a new member.": "تحقق من الرقم، أو أضفه كعضو جديد.",
        "No member matches your search.": "لا يوجد عضو يطابق بحثك.",
        "2 failed attempts today · repeated failures are logged": "محاولتان فاشلتان اليوم · تُسجّل المحاولات الفاشلة المتكررة",
        "Point the camera at the member's QR code": "وجّه الكاميرا نحو رمز QR الخاص بالعضو.",
        "Frozen members can't check in until unfrozen": "لا يمكن للأعضاء المجمّدين تسجيل الحضور حتى إلغاء التجميد.",
        "Frozen members can't check in until you unfreeze them.": "لا يمكن للأعضاء المجمّدين تسجيل الحضور حتى تفك التجميد عنهم.",
        "Freeze keeps the remaining days and pauses check-ins until it ends.": "يحافظ التجميد على الأيام المتبقية ويوقف تسجيل الحضور حتى انتهائه.",
        "Check-ins pause while frozen. The remaining days on subscription are kept.": "يتوقف تسجيل الحضور أثناء التجميد، مع الاحتفاظ بأيام الاشتراك المتبقية.",
        "The Standard Plan pauses and keeps its 30 remaining days. Omar can't check in while it's frozen.": "تتوقف الباقة القياسية مع الاحتفاظ بأيامها الثلاثين المتبقية. لن يتمكن عمر من تسجيل الحضور أثناء التجميد.",
        "Freezing pauses check-ins without ending the subscription.": "يوقف التجميد تسجيل الحضور دون إنهاء الاشتراك.",
        "Freezes and cancellations are logged here and in Payments.": "تُسجّل عمليات التجميد والإلغاء هنا وفي صفحة المدفوعات.",
        "The freeze is logged in Payments.": "تم تسجيل التجميد في سجل المدفوعات.",
        "Changing a price does not change subscriptions that are already running.": "لا يؤدي تغيير السعر إلى تعديل الاشتراكات السارية حاليًا.",
        "Activates immediately and appears in Payments.": "يُفعّل فورًا ويظهر في صفحة المدفوعات.",
        "Turn off to hide this plan from new subscriptions": "أوقفه لإخفاء هذه الباقة عن الاشتراكات الجديدة.",
        "This action can't be undone.": "لا يمكن التراجع عن هذا الإجراء.",
        "This removes profile, subscriptions and check-in history. Payments stay in your records.": "سيؤدي ذلك إلى حذف الملف والاشتراكات وسجل الحضور. ستبقى المدفوعات في سجلاتك.",
        "This removes his profile, subscriptions and check-in history. Payments stay in your records.": "سيؤدي ذلك إلى حذف ملفه والاشتراكات وسجل الحضور. ستبقى المدفوعات في سجلاتك.",
        "Reception and owner accounts use the same sign in.": "تستخدم حسابات الاستقبال والمالك طريقة تسجيل الدخول نفسها.",
        "Staff sign in with their ID and only see what the owner turned on.": "يسجل الموظفون الدخول بمعرّفاتهم ولا يرون إلا ما أتاحه المالك.",
        "Staff sign in with their ID & password and only see what the owner turned on (Settings for Appearance & Language always stays fixed in the sidebar).": "يسجل الموظفون الدخول بمعرّف الموظف وكلمة المرور ولا يرون إلا الصفحات التي أتاحها المالك (الإعدادات للمظهر واللغة تظل ثابتة دائمًا في القائمة الجانبية).",
        "Members who still owe money. Follow up before the subscription runs out.": "الأعضاء الذين ما زالت عليهم مستحقات. تابع معهم قبل انتهاء الاشتراك.",
        "Someone who asked about joining but has not subscribed.": "شخص استفسر عن الانضمام ولم يشترك بعد.",
        "Members and people interested in joining": "الأعضاء والمهتمون بالانضمام",
        "Enter payment details collected at the desk.": "أدخل تفاصيل المبلغ المحصّل في الاستقبال.",
        "Balance after this payment": "الرصيد بعد هذه الدفعة",
        "0 EGP · subscription becomes Active": "0 جنيه · يصبح الاشتراك نشطًا",
        "Record a salary payment for Hassan Omar · ST-03.": "سجّل دفعة راتب لحسن عمر · ST-03.",
        "The plan stays active until 28 Dec 2026.": "تظل الباقة نشطة حتى 28 ديسمبر 2026.",
        "Access ends after that date.": "ينتهي الوصول بعد ذلك التاريخ.",
        "Valid until 12 Dec 2026": "صالح حتى 12 ديسمبر 2026",
        "Forgot password? Ask the gym owner to reset it.": "هل نسيت كلمة المرور؟ اطلب من مالك الصالة إعادة تعيينها.",
        "Your changes were saved successfully": "تم حفظ التغييرات بنجاح",
        "Platform settings saved!": "تم حفظ إعدادات المنصة!",
        "Password reset link sent to your email.": "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.",
        "Receipt generated for": "تم إنشاء إيصال لـ",
        "← Back to main page": "العودة إلى الصفحة الرئيسية →",
        "← Back to profile": "العودة إلى الملف →",
        "← Gyms": "← الصالات",
        "← Members": "← الأعضاء",
        "← Payments": "← المدفوعات",
        "← Staff & access": "← الموظفون والصلاحيات",
        "← Subscriptions": "← الاشتراكات",
        "← Back to dashboard": "← العودة إلى لوحة التحكم",
        "Back to dashboard": "العودة إلى لوحة التحكم",
        "Name, phone or member ID... (Type Omar, Nour, Salma & press Enter)": "الاسم أو الهاتف أو معرّف العضو... (اكتب عمر أو نور أو سلمى ثم اضغط Enter)",
        "Name, phone or member ID…": "الاسم أو رقم الهاتف أو معرّف العضو…",
        "Search name, phone or ID...": "ابحث بالاسم أو الهاتف أو المعرّف...",
        "Search member, ID or receipt no.": "ابحث باسم العضو أو المعرّف أو رقم الإيصال",
        "Search member or ID": "ابحث باسم العضو أو المعرّف",
        "Search member...": "ابحث عن عضو...",
        "e.g. Ahmed Samy": "مثال: أحمد سامي",
        "e.g. Mona Tarek · 0111 222 3344": "مثال: منى طارق · 0111 222 3344",
        "Anything the team should know...": "أي معلومات ينبغي للفريق معرفتها...",
        "Moving abroad, asked about refunds.": "ينتقل إلى الخارج، واستفسر عن استرداد المبلغ.",
        "e.g. November rent, main hall": "مثال: إيجار نوفمبر، القاعة الرئيسية",
        "e.g. Owner draw, personal": "مثال: مسحوبات المالك، شخصية",
        "e.g. Summer 2-Month": "مثال: باقة صيفية لشهرين",
        "e.g. Titans Fitness": "مثال: تايتنز فتنس",
        "e.g. Tarek Mahmoud": "مثال: طارق محمود",
        "e.g. October bill": "مثال: فاتورة أكتوبر",
        "e.g. paid at the front desk": "مثال: تم الدفع في الاستقبال",
        "Follow up before the subscription runs out.": "تابع قبل انتهاء الاشتراك.",
        "Friday, 27 November 2026 · All branches": "الجمعة، 27 نوفمبر 2026 · كل الفروع",
        "Friday, 27 November 2026 · Branch 1": "الجمعة، 27 نوفمبر 2026 · الفرع 1",
        "Last visit: 3 days ago · 9 visits this month": "آخر زيارة: قبل 3 أيام · 9 زيارات هذا الشهر",
        "Ended 21 days ago · 3 Nov 2026": "انتهى قبل 21 يومًا · 3 نوفمبر 2026",
        "M-0412 · Joined 14 Mar 2025 · Branch 1": "M-0412 · تاريخ الانضمام 14 مارس 2025 · الفرع 1",
        "Frozen until 15 Jan 2027 · 19 days left": "مجمّد حتى 15 يناير 2027 · متبقي 19 يومًا",
        "Standard Plan · expired 21 days ago": "الباقة القياسية · انتهت قبل 21 يومًا",
        "Standard Plan · monthly": "الباقة القياسية · شهري",
        "Standard Plan ended 3 Nov": "انتهت الباقة القياسية في 3 نوفمبر",
        "Standard Plan ended 3 Nov 2026.": "انتهت الباقة القياسية في 3 نوفمبر 2026.",
        "Status updates after renewal.": "تتحدّث الحالة تلقائيًا بعد التجديد.",
        "Ended 3 Nov 2026 · grace period used on 10 Nov": "انتهى في 3 نوفمبر 2026 · استُخدمت فترة السماح في 10 نوفمبر",
        "+12% vs yesterday": "+12% مقارنة بالأمس",
        "+6 this month": "+6 هذا الشهر",
        "Peak 6–9 PM": "ذروة الحضور من 6 إلى 9 مساءً",
        "Peak 7–9 PM": "ذروة الحضور من 7 إلى 9 مساءً",
        "Next: 6:00 PM Strength": "التالي: تمارين القوة، 6:00 مساءً",
        "Members (registration)": "الأعضاء (التسجيل)",
        "What this ID will see": "ما سيراه هذا المعرّف",
        "PAGES THIS ID CAN OPEN": "الصفحات التي يمكن لهذا المعرّف فتحها",
        "SENSITIVE ACTIONS": "الإجراءات الحساسة",
        "CURRENT SUBSCRIPTION": "الاشتراك الحالي",
        "PAYMENT HISTORY": "سجل المدفوعات",
        "TODAY'S CHECK-INS": "تسجيلات الحضور اليوم",
        "TODAY'S CLASSES": "حصص اليوم",
        "QUICK ACTIONS": "إجراءات سريعة",
        "NEEDS YOUR APPROVAL": "بانتظار موافقتك",
        "ACTIVITY BY STAFF ID TODAY": "النشاط حسب معرّف الموظف اليوم",
        "EXPIRING SOON": "ينتهي قريبًا",
        "EXPIRING IN 7 DAYS": "ينتهي خلال 7 أيام",
        "EXPIRING IN 14 DAYS": "ينتهي خلال 14 يومًا",
        "EXPIRED, UNPAID": "منتهي ولم يُدفع",
        "TO RECORD THIS WEEK": "للتسجيل هذا الأسبوع",
        "YOUR ACCESS": "صلاحياتك",
        "MONTH BY MONTH": "حسب الشهر",
        "NEXT STEP": "الخطوة التالية",
        "DANGER ZONE": "منطقة الخطر",
        "HOW IT WORKS": "طريقة العمل",
        "PLATFORM SETTINGS": "إعدادات المنصة",
        "WHAT THIS ID WILL SEE": "ما سيراه هذا المعرّف",
        "Standard Plan · 450 EGP / month": "الباقة القياسية · 450 جنيهًا / شهر",
        "450 EGP / month": "450 جنيهًا / شهر",
        "450 EGP / month · started 3 Oct 2026": "450 جنيهًا / شهر · بدأ في 3 أكتوبر 2026",
        "No payment yet": "لا توجد مدفوعات بعد",
        "No notes yet.": "لا توجد ملاحظات بعد.",
        "Not provided": "غير مذكور",
        "Access granted": "تم السماح بالدخول",
        "Outstanding balance: 450 EGP": "الرصيد المستحق: 450 جنيهًا",
        "Your ID can't open this page": "لا يمكن لمعرّفك فتح هذه الصفحة",
        "Not available for your ID": "غير متاح لمعرّفك",
        "Delete member · Menna Samy": "حذف العضوة · منة سامي",
        "Good evening, Ahmed": "مساء الخير، أحمد",
        "Good evening, Mariam": "مساء الخير، مريم",
        "Good evening, Dina": "مساء الخير، دينا",
        "Good evening, Hany": "مساء الخير، هاني",
        "Forgot membership card, will renew tomorrow": "نسيت بطاقة العضوية، سأجدد غدًا",
        "DD MM YYYY": "يوم شهر سنة",
        "Everything": "كل الصلاحيات",
        "EN / AR": "الإنجليزية / العربية",
        "Prefers evening training. PT add-on with coach Ahmed twice a week.": "يفضّل التمرين مساءً. تدريب شخصي إضافي مع المدرب أحمد مرتين أسبوعيًا.",
        "Monthly": "شهري",
        "3-Month Plan": "باقة 3 أشهر",
        "6-Month Plan": "باقة 6 أشهر",
        "Yearly": "سنوي",
        "Student Monthly": "باقة طلابية شهرية",
        "Standard Plan": "الباقة القياسية",
        "Premium Plan": "الباقة المميزة",
        "Bank Transfer": "تحويل بنكي",
        "Bank transfer": "تحويل بنكي",
        "Vodafone Cash": "فودافون كاش",
        "Active Members": "الأعضاء النشطون",
        "Active, can be sold": "نشطة ومتاحة للبيع",
        "Attendance this month": "الحضور هذا الشهر",
        "Best week: 5 visits": "أفضل أسبوع: 5 زيارات",
        "Current plan": "الباقة الحالية",
        "Outstanding Balances": "الأرصدة المستحقة",
        "Outstanding balances": "الأرصدة المستحقة",
        "Total Outstanding": "إجمالي الأرصدة المستحقة",
        "Members With a Balance": "أعضاء عليهم مستحقات",
        "Overdue 30+ Days": "متأخر أكثر من 30 يومًا",
        "Overdue 30+ days": "متأخر أكثر من 30 يومًا",
        "All balances": "جميع الأرصدة",
        "Partial payments": "دفعات جزئية",
        "Last Payment": "آخر دفعة",
        "Last Visit": "آخر زيارة",
        "Last visit": "آخر زيارة",
        "Last Contact": "آخر تواصل",
        "Next Follow-up": "المتابعة القادمة",
        "New Members Today": "الأعضاء الجدد اليوم",
        "Check-ins Today": "الحضور اليوم",
        "Check-ins in My Classes": "الحضور في حصصي",
        "Expenses This Month": "مصروفات هذا الشهر",
        "Collected This Month": "المبالغ المحصّلة هذا الشهر",
        "Collected Today": "المبالغ المحصّلة اليوم",
        "Revenue · Nov": "الإيرادات · نوفمبر",
        "Expenses · Nov": "المصروفات · نوفمبر",
        "Net Profit": "صافي الربح",
        "Salaries + Withdrawals": "الرواتب + المسحوبات",
        "Entries This Month": "القيود هذا الشهر",
        "Owner Draws": "مسحوبات المالك",
        "Petty Cash": "النثريات",
        "Paid By": "دافع المبلغ",
        "Paid On": "تاريخ الدفع",
        "Withdrawn By": "سُحب بواسطة",
        "Approved By": "اعتمد بواسطة",
        "Renewal Date": "موعد التجديد",
        "Recent check-ins": "تسجيلات الحضور الأخيرة",
        "Recent Check-ins": "تسجيلات الحضور الأخيرة",
        "RECENT CHECK-INS": "تسجيلات الحضور الأخيرة",
        "LAST PAYMENTS": "آخر المدفوعات",
        "Subscription expired": "انتهى الاشتراك",
        "Membership frozen": "العضوية مجمّدة",
        "Exception approval": "الموافقة على الاستثناء",
        "Member not found": "لم يتم العثور على العضو",
        "Gym Members": "أعضاء الصالة",
        "Gym members": "أعضاء الصالة",
        "Gym member": "عضو بالصالة",
        "Gym information": "معلومات الصالة",
        "New check-in": "تسجيل حضور جديد",
        "Mark attendance": "تسجيل الحضور",
        "Record payment": "تسجيل دفعة",
        "Record a payment": "تسجيل دفعة",
        "Record withdrawal": "تسجيل مسحوبات",
        "Record salary": "تسجيل راتب",
        "Add expense": "إضافة مصروف",
        "Add withdrawal": "إضافة مسحوبات",
        "Pay salary": "دفع راتب",
        "Collect an outstanding balance": "تحصيل رصيد مستحق",
        "Collect balance": "تحصيل رصيد",
        "Collect payment": "تحصيل الدفعة",
        "Subscription with balance due": "اشتراك عليه رصيد مستحق",
        "Collect money owed on existing subscriptions here. Add or renew a subscription from the member profile.": "حصّل هنا المبالغ المستحقة على الاشتراكات القائمة. أضف الاشتراك أو جدّده من ملف العضو.",
        "Add or renew a subscription from the member profile.": "أضف الاشتراك أو جدّده من ملف العضو.",
        "Amount paid now (EGP)": "المبلغ المدفوع الآن (جنيه)",
        "Balance after first payment: ": "المتبقي بعد الدفعة الأولى: ",
        "Amount (EGP)": "المبلغ (جنيه)",
        "Amount (EGP) *": "المبلغ (جنيه) *",
        "Amount is required": "المبلغ مطلوب",
        "Category *": "الفئة *",
        "Date *": "التاريخ *",
        "Full Name": "الاسم الكامل",
        "Full name": "الاسم الكامل",
        "Full Name *": "الاسم الكامل *",
        "Phone *": "رقم الهاتف *",
        "Date of Birth": "تاريخ الميلاد",
        "Emergency contact": "جهة اتصال الطوارئ",
        "EMERGENCY CONTACT": "جهة اتصال الطوارئ",
        "MEMBERSHIP STATUS": "حالة العضوية",
        "Start Date": "تاريخ البدء",
        "Start date": "تاريخ البدء",
        "Pay Date": "تاريخ الصرف",
        "Payment Method": "طريقة الدفع",
        "NET TO PAY": "صافي المستحق للدفع",
        "Save changes": "حفظ التغييرات",
        "Edit member": "تعديل بيانات العضو",
        "Edit plan": "تعديل الباقة",
        "Add plan": "إضافة باقة",
        "+ Add plan": "+ إضافة باقة",
        "Add staff": "إضافة موظف",
        "+ Add staff (new ID)": "+ إضافة موظف (معرّف جديد)",
        "Add member": "إضافة عضو",
        "+ Add member": "+ إضافة عضو",
        "Add new member": "إضافة عضو جديد",
        "Add lead": "إضافة عميل محتمل",
        "+ Add lead": "+ إضافة عميل محتمل",
        "Add branch": "إضافة فرع",
        "+ Upload photo": "+ رفع صورة",
        "Change photo": "تغيير الصورة",
        "Edit access": "تعديل الصلاحيات",
        "Save access": "حفظ الصلاحيات",
        "Save payment": "حفظ الدفعة",
        "Save expense": "حفظ المصروف",
        "Save withdrawal": "حفظ المسحوبات",
        "Save salary": "حفظ الراتب",
        "Save plan": "حفظ الباقة",
        "Save gym": "حفظ الصالة",
        "Save lead": "حفظ العميل المحتمل",
        "Save phone": "حفظ رقم الهاتف",
        "Open profile": "فتح الملف",
        "Open Reports": "فتح التقارير",
        "Open Renewals": "فتح التجديدات",
        "Open Check-in": "فتح تسجيل الحضور",
        "Open in Payments": "فتح في المدفوعات",
        "Open class": "فتح الحصة",
        "View details": "عرض التفاصيل",
        "View all members": "عرض جميع الأعضاء",
        "View balances": "عرض الأرصدة",
        "Renew now": "جدّد الآن",
        "Add subscription": "إضافة اشتراك",
        "+ Add subscription": "+ إضافة اشتراك",
        "Freeze membership": "تجميد العضوية",
        "Freeze subscription": "تجميد الاشتراك",
        "Freeze this subscription": "تجميد هذا الاشتراك",
        "Freeze this subscription?": "هل تريد تجميد هذا الاشتراك؟",
        "Freeze Until": "تجميد حتى",
        "Freeze Days": "أيام التجميد",
        "Freeze Days Allowed": "أيام التجميد المسموح بها",
        "Keep active": "إبقاؤه نشطًا",
        "Keep subscription": "الاحتفاظ بالاشتراك",
        "Cancel subscription": "إلغاء الاشتراك",
        "Delete member": "حذف العضو",
        "Delete a member": "حذف عضو",
        "Give a discount": "منح خصم",
        "Refund a payment": "استرداد دفعة",
        "Scan member QR": "مسح رمز QR للعضو",
        "Test Access Denied": "تجربة رفض الصلاحية",
        "Preview Role:": "معاينة الدور:",
        "Trainer (Hany)": "المدرب (هاني)",
        "Go to subscription": "الذهاب إلى الاشتراك",

        // Dashboard cards & Staff view
        "EGP · cash + wallet": "جنيه · نقدًا + محفظة إلكترونية",
        "EGP · incl. salaries": "جنيه · شاملًا الرواتب",
        "EGP · owner only": "جنيه · للمالك فقط",
        "Copy link": "نسخ الرابط",
        "Collect on next visit": "تحصيل في الزيارة القادمة",
        "Added by you": "أضفتهم بنفسك",
        "Need more? Ask the owner to change your access.": "تحتاج صلاحيات إضافية؟ اطلب من المالك تعديل صلاحياتك.",
        "Finance only. No members or check-in for this ID.": "الشؤون المالية فقط. لا تظهر شاشات الأعضاء أو الحضور لهذا المعرّف.",
        "Training tools only. No payments or reports for this ID.": "أدوات التدريب فقط. لا تظهر المدفوعات أو التقارير لهذا المعرّف.",
        "My Classes Today": "حصصي اليوم",
        "My Members": "أعضائي",
        "My members": "أعضائي",
        "My classes": "حصصي",
        "Assigned to you": "مسندة إليك",
        "Salaries Due": "الرواتب المستحقة",
        "Withdrawals · Nov": "المسحوبات · نوفمبر",
        "Electricity bill": "فاتورة الكهرباء",
        "Cleaning supplies": "مستلزمات النظافة",
        "Cleaning materials": "مواد النظافة",
        "Owner withdrawal": "مسحوبات المالك",
        "Ask owner for access": "اطلب الصلاحية من المالك",
        "Request sent": "تم إرسال الطلب",
        "The owner will see your request in Staff & access.": "سيظهر طلبك للمالك في قسم الموظفين والصلاحيات.",
        "Cancel request": "إلغاء الطلب",
        "This page is limited to the owner. You can ask the owner to give your ID access, and it will appear here once approved.": "هذه الصفحة مخصصة للمالك فقط. يمكنك طلب منح معرّفك الصلاحية، وستظهر لك فور الموافقة.",

        // Members & Renewals & Subscriptions & Reports & Expenses & Staff pages
        "active and frozen": "نشط ومجمّد",
        "with app access": "لديهم حساب دخول",
        "within 7 days": "خلال 7 أيام",
        "memberships paused": "عضويات متوقفة مؤقتًا",
        "ALL PEOPLE": "جميع الأشخاص",
        "Plan / Job Title": "الباقة / المسمى الوظيفي",
        "Job Title": "المسمى الوظيفي",
        "All statuses": "جميع الحالات",
        "Add a member, then start their subscription from the member profile.": "أضف عضوًا أولًا، ثم فعّل اشتراكه من ملفه الشخصي.",
        "New Leads": "عملاء محتملون جدد",
        "this week": "هذا الأسبوع",
        "Follow-ups Due": "متابعات مستحقة",
        "today or overdue": "اليوم أو متأخرة",
        "Joined This Month": "انضموا هذا الشهر",
        "from 29 leads": "من أصل 29 مهتمًا",
        "Interested In": "مهتم بـ",
        "Walk-in": "حضور مباشر",
        "Wants evening classes": "يفضّل الحصص المسائية",
        "A lead becomes a member when staff add a subscription for them.": "يتحول المهتم إلى عضو فور إضافة اشتراك له من الموظفين.",
        "Expiring This Week": "تنتهي هذا الأسبوع",
        "Expired, Not Renewed": "منتهية ولم تُجدد",
        "last 30 days": "آخر 30 يومًا",
        "Renewed This Month": "مجددة هذا الشهر",
        "86% renewal rate": "نسبة التجديد 86%",
        "Days Left": "الأيام المتبقية",
        "Renew opens the add-subscription form for that member.": "زر التجديد يفتح نموذج إضافة الاشتراك لهذا العضو مباشرة.",
        "Plans appear when staff add a subscription.": "تظهر الباقات هنا عند إضافة الموظفين لاشتراك جديد.",
        "Plan Name": "اسم الباقة",
        "Visible to staff only": "ظاهر للموظفين فقط",
        "Auto-renew": "تجديد تلقائي",
        "Subscription details": "تفاصيل الاشتراك",
        "Member requested": "بناءً على طلب العضو",
        "Moving away": "الانتقال لمكان آخر",
        "Medical reason": "سبب طبي",
        "All methods": "كل الطرق",
        "Select a subscription to see its balance": "اختر اشتراكًا لعرض الرصيد المتبقي عليه",
        "Balances older than 30 days are flagged for the owner.": "تُميّز الأرصدة المتأخرة لأكثر من 30 يومًا لتنبيه المالك.",
        "Staff & access": "الموظفون والصلاحيات",
        "Can Access": "الصلاحيات المتاحة",
        "Staff ID": "معرّف الموظف",
        "Last Sign-In": "آخر تسجيل دخول",
        "Reset password": "إعادة تعيين كلمة المرور",
        "Disable this ID": "تعطيل هذا المعرّف",
        "START FROM": "ابدأ من قالب",
        "Front desk": "موظف الاستقبال",
        "Classes & trainers": "الحصص والمدربون",
        "Reports (profits)": "التقارير (الأرباح)",
        "Track what the gym spends, so Reports can show real profit.": "سجّل ما تنفقه الصالة حتى تعرض التقارير صافي الربح بدقة.",
        "Administrative expenses": "المصروفات الإدارية",
        "Total expenses": "إجمالي المصروفات",
        "Bills and supplies": "فواتير ومستلزمات",
        "One-time purchases": "مشتريات لمرة واحدة",
        "New expense": "مصروف جديد",
        "Everything with * is required": "كل الحقول المعلّمة بـ * مطلوبة",
        "Salaries and administrative expenses": "الرواتب والمصروفات الإدارية",
        "Monthly financial trend": "المؤشر المالي الشهري",
        "Monthly revenue, costs, and net profit": "الإيرادات والتكاليف وصافي الربح شهريًا",
        "All amounts in EGP. Each tab opens the full list for that type, with add and export.": "جميع المبالغ بالجنيه المصري. يفتح كل تبويب القائمة الكاملة مع الإضافة والتصدير.",
        "rent, utilities, supplies": "الإيجار والمرافق والمستلزمات",
        "Biggest Category": "أكبر بند صرف",
        "1 without a receipt": "1 بدون إيصال",
        "November rent, main hall": "إيجار نوفمبر، القاعة الرئيسية",
        "Treadmill belt repair": "إصلاح سير المشاية",
        "Instagram ads": "إعلانات إنستغرام",
        "Water and towels": "مياه ومناشف",
        "Owner draw, personal": "مسحوبات شخصية للمالك",
        "Pay supplier in cash": "سداد مورد نقدًا",
        "Petty cash top-up": "تغذية النثريات",
        "Equipment deposit": "عربون أجهزة",
        "Withdrawals from the cash drawer. Staff withdrawals need the owner's approval.": "المسحوبات من الخزينة. مسحوبات الموظفين تتطلب موافقة المالك.",
        "Base Salary": "الراتب الأساسي",
        "Bonus / Deduction": "المكافآت / الخصومات",
        "Net = base salary + bonus - deduction. Salaries are visible to the owner only.": "الصافي = الراتب الأساسي + المكافأة - الخصم. الرواتب ظاهرة للمالك فقط.",
        "Record money the gym spent. It appears in Reports > Expenses.": "سجّل ما أنفقته الصالة، وسيظهر في التقارير > المصروفات.",
        "Receipt (Optional)": "الإيصال (اختياري)",
        "Attach a photo or PDF": "أرفق صورة أو ملف PDF",
        "Record cash taken out. It appears in Reports > Withdrawals.": "سجّل المبلغ المسحوب، وسيظهر في التقارير > المسحوبات.",
        "Record a salary payment. It appears in Reports > Salaries.": "سجّل صرف الراتب، وسيظهر في التقارير > الرواتب.",
        "Memberships expiring soon or already expired · Branch 1": "العضويات القريبة من الانتهاء أو المنتهية · الفرع 1",
        "Renewals are recorded under Payments with the cashier's name.": "تُسجّل التجديدات في المدفوعات باسم الموظف المحصّل.",
        "Check-ins pause while frozen. The remaining days on his subscription are kept.": "يتوقف تسجيل الحضور أثناء التجميد، مع الاحتفاظ بالأيام المتبقية في اشتراكه.",
        "after 9:00 PM cutoff": "بعد موعد الإغلاق 9:00 مساءً",
        "no check-in yet": "لم يسجّل حضورًا بعد",
        "flagged for the owner": "معلّمة لمراجعة المالك",
        "2 already contacted": "تم التواصل مع 2 بالفعل",
        "Renewal rate 78%": "نسبة التجديد 78%",
        "Oldest: 24 days": "الأقدم: منذ 24 يومًا",
        "Dumbbell set": "طقم دمبلز",
        "October bill": "فاتورة أكتوبر",
        "Monthly line": "اشتراك الخط الشهري",
        "Withdrawn · Nov": "المسحوبات · نوفمبر",
        "1 this month": "1 هذا الشهر",
        "approved by owner": "بموافقة المالك",
        "3 of 4 staff": "3 من 4 موظفين",
        "1 staff, due 30 Nov": "موظف واحد، مستحق في 30 نوفمبر",
        "Price (EGP)": "السعر (جنيه)",
        "Annual Plan": "الباقة السنوية",
        "37 check-ins · 6 payments (4,200 EGP)": "37 تسجيل حضور · 6 دفعات (4,200 جنيه)",
        "2 new subscriptions · 4 leads called": "اشتراكَان جديدان · تم التواصل مع 4 مهتمين",
        "9 members edited · 1 discount request": "تعديل بيانات 9 أعضاء · طلب خصم واحد",
        "10% discount · 3-Month Plan": "خصم 10% · باقة 3 أشهر",
        "Refund 300 EGP · Huda Ali": "استرداد 300 جنيه · هدى علي",
        "Salary · Hany (Trainer)": "راتب · هاني (المدرب)",
        "Salary · Mariam (Receptionist)": "راتب · مريم (موظفة الاستقبال)",
        "Due 1 Dec · 3,500 EGP": "مستحق في 1 ديسمبر · 3,500 جنيه",
        "Due 1 Dec · 2,800 EGP": "مستحق في 1 ديسمبر · 2,800 جنيه",
        "Requested today · 2,000 EGP": "مطلوب اليوم · 2,000 جنيه",
        "Expense · 1,850 EGP": "مصروف · 1,850 جنيه",
        "Expense · 420 EGP": "مصروف · 420 جنيه",
        "Revenue minus expenses": "الإيرادات بعد خصم المصروفات",
        "No financial records yet.": "لا توجد سجلات مالية بعد.",
        "No financial data yet.": "لا توجد بيانات مالية بعد.",
        "No activity logged today yet.": "لا يوجد نشاط مسجّل اليوم بعد.",
        "No activity recorded today yet.": "لا يوجد نشاط مسجّل اليوم بعد.",
        "No staff activity recorded today yet.": "لا يوجد نشاط مسجّل للموظفين اليوم بعد.",
        "No check-ins today yet.": "لا توجد تسجيلات حضور اليوم بعد.",
        "No check-ins recorded today yet.": "لا توجد تسجيلات حضور مسجلة اليوم بعد.",
        "No check-ins yet": "لا توجد تسجيلات حضور بعد",
        "No check-ins yet.": "لا توجد تسجيلات حضور بعد.",
        "No expenses recorded yet.": "لا توجد مصروفات مسجلة بعد.",
        "No withdrawals recorded yet.": "لا توجد مسحوبات مسجلة بعد.",
        "No salary records yet.": "لا توجد رواتب مسجلة بعد.",
        "No monthly financial records yet.": "لا توجد سجلات مالية شهرية بعد.",
        "No pending requests.": "لا توجد طلبات معلّقة.",
        "No pending financial items this week.": "لا توجد بنود مالية معلّقة هذا الأسبوع.",
        "No revenue or expense records yet.": "لا توجد سجلات إيرادات أو مصروفات بعد.",
        "No classes scheduled for today yet.": "لا توجد حصص مجدولة لليوم بعد.",
        "No classes scheduled": "لا توجد حصص مجدولة",
        "Scheduled today": "مجدولة اليوم",
        "With balance due": "عليها رصيد مستحق",
        "Just now": "الآن",
        "Mark all read": "تحديد الكل كمقروء",
        "Mark read": "تحديد كمقروء",
        "No staff activity notifications yet.": "لا توجد إشعارات لنشاط الموظفين بعد.",
        "Are you sure you want to sign out?": "هل أنت متأكد من تسجيل الخروج؟",
        "You will be signed out of the current workspace.": "سيتم تسجيل خروجك من مساحة العمل الحالية.",
        "Are you sure you want to exit Demo Mode?": "هل أنت متأكد من الخروج من وضع الديمو؟",
        "You will leave Demo Mode.": "ستغادر وضع الديمو الآن.",
        "Your data will be kept. To delete it permanently, go to Settings and open Your Account.": "سيتم الاحتفاظ ببياناتك. ولحذفها نهائيًا، انتقل إلى الإعدادات ثم اختر قسم حسابك.",
        "Incorrect password.": "كلمة المرور غير صحيحة.",
        "Staff ID was not found or is inactive.": "معرّف الموظف غير موجود أو غير نشط.",
        "Staff ID was not found or has been disabled and removed.": "معرّف الموظف غير موجود أو تم تعطيله وحذفه.",
        "No Demo Mode accounts exist yet. Switch to Sign up to create your gym workspace.": "لا توجد حسابات في وضع الديمو بعد. انتقل إلى إنشاء حساب لإنشاء مساحة عمل صالتك.",
        "No Demo Mode account found for this email. Create one via Sign up.": "لا يوجد حساب في وضع الديمو لهذا البريد. أنشئ حسابًا جديدًا من تبويب إنشاء حساب.",
        "No demo gym account exists yet. Create your workspace from Sign up first.": "لا يوجد حساب صالة في وضع الديمو بعد. أنشئ مساحة عملك من إنشاء حساب أولًا.",
        "No notes yet": "لا توجد ملاحظات بعد",
        "No visits yet": "لا توجد زيارات بعد",
        "No payments yet": "لا توجد مدفوعات بعد",
        "No payments recorded yet.": "لا توجد مدفوعات مسجلة بعد.",
        "No subscriptions yet.": "لا توجد اشتراكات بعد.",
        "No active subscriptions yet": "لا توجد اشتراكات نشطة بعد",
        "No payment history yet.": "لا يوجد سجل مدفوعات بعد.",
        "No members yet.": "لا يوجد أعضاء بعد.",
        "No staff added yet.": "لم يُضف أي موظفين بعد.",
        "No leads saved yet.": "لا يوجد عملاء محتملون محفوظون بعد.",
        "No people recorded yet.": "لا يوجد أشخاص مسجلون بعد.",
        "Go to Members": "الذهاب إلى الأعضاء",
        "Linked accounts": "الحسابات المرتبطة",
        "Latest check-in": "آخر تسجيل حضور",
        "Balance collection": "تحصيل رصيد",
        "Subscription is frozen": "الاشتراك مجمّد",
        "Subscription cancelled.": "تم إلغاء الاشتراك.",
        "Unfreeze this subscription": "إلغاء تجميد هذا الاشتراك",
        "Unfreeze this subscription?": "هل تريد إلغاء تجميد هذا الاشتراك؟",
        "The subscription will become active again immediately so the member can check in.": "سيعود الاشتراك نشطًا فورًا وسيتمكن العضو من تسجيل الحضور.",
        "The subscription will pause and the member cannot check in while frozen.": "سيتوقف الاشتراك مؤقتًا ولن يتمكن العضو من تسجيل الحضور أثناء التجميد.",
        "Showing 6 of 7 expenses · Nov 2026. Each entry keeps who added it.": "عرض 6 من أصل 7 مصروفات · نوفمبر 2026. يحتفظ كل قيد باسم من أضافه.",

        // Settings page (pages/settings.html)
        "Gym details, branches, payments and alerts. Owner only.": "بيانات الصالة والفروع والمدفوعات والتنبيهات. للمالك فقط.",
        "Branches & hours": "الفروع وساعات العمل",
        "Payment settings": "إعدادات الدفع",
        "Your Account": "حسابك",
        "Deactivate and permanently delete": "تعطيل الحساب وحذفه نهائيًا",
        "Upload new": "رفع شعار جديد",
        "Shown on receipts and in the member app.": "يظهر في الإيصالات وفي تطبيق الأعضاء.",
        "GYM NAME": "اسم الصالة الرياضية",
        "EGP · Egyptian pound": "EGP · جنيه مصري",
        "TIME ZONE": "المنطقة الزمنية",
        "Africa/Cairo · GMT+2": "أفريقيا/القاهرة · GMT+2",
        "RECEIPT FOOTER": "تذييل الإيصال",
        "Each branch has its own working hours.": "لكل فرع ساعات عمل مستقلة.",
        "Branch editing is ready for this demo.": "تعديل الفرع متاح في هذا الوضع التجريبي.",
        "CLOSE": "إغلاق",
        "PAYMENT METHODS": "طرق الدفع",
        "Accepted at the front desk": "المقبولة في الاستقبال",
        "Mobile wallets": "المحافظ الإلكترونية",
        "Off · not shown when adding a payment": "متوقفة · لا تظهر عند إضافة دفعة",
        "Bank cards": "البطاقات البنكية",
        "Card machine at the desk": "ماكينة الدفع بالبطاقة في الاستقبال",
        "Allow partial payments": "السماح بالسداد الجزئي",
        "A member can pay part of the price, the rest stays in Outstanding balances": "يمكن للعضو دفع جزء من المبلغ، ويبقى الباقي ضمن الأرصدة المستحقة",
        "Require owner approval for refunds": "اشتراط موافقة المالك على المرتجعات",
        "Receptionists send a request, the owner approves": "يرسل موظف الاستقبال الطلب ويوافق عليه المالك",
        "OWNER ALERTS": "تنبيهات المالك",
        "Choose which alerts the owner receives.": "اختر التنبيهات التي تصل إلى المالك.",
        "Large payment or cash withdrawal": "دفعة كبيرة أو سحب نقدي",
        "Alert the owner when a single payment or cash withdrawal is at or above this amount.": "نبّه المالك عند تسجيل دفعة أو سحب نقدي يساوي هذا المبلغ أو يتجاوزه.",
        "ALERT FROM": "التنبيه بدءًا من",
        "Overdue 30 days or more": "متأخر 30 يومًا فأكثر",
        "Alert when a member's balance stays unpaid for 30 days or longer.": "نبّه عند بقاء مستحقات العضو غير مسددة لمدة 30 يومًا أو أكثر.",
        "Subscriptions ending within a week": "الاشتراكات المنتهية خلال أسبوع",
        "Alert when subscriptions end within the next 7 days.": "نبّه عند اقتراب انتهاء الاشتراكات خلال 7 أيام.",
        "Payment edited or deleted by staff": "تعديل أو حذف دفعة بواسطة الموظفين",
        "Alert when a staff member edits or deletes a payment.": "نبّه عند قيام أحد الموظفين بتعديل أو حذف دفعة.",
        "Daily summary": "الملخص اليومي",
        "A short end-of-day summary of payments, check-ins and renewals.": "ملخص مختصر في نهاية اليوم للمدفوعات والحضور والتجديدات.",
        "SEND AT": "يُرسل الساعة",
        "CHANGE PASSWORD": "تغيير كلمة المرور",
        "Choose a strong password to protect the owner account.": "اختر كلمة مرور قوية لحماية حساب المالك.",
        "CURRENT PASSWORD": "كلمة المرور الحالية",
        "NEW PASSWORD": "كلمة المرور الجديدة",
        "At least 8 characters": "8 أحرف على الأقل",
        "CONFIRM NEW PASSWORD": "تأكيد كلمة المرور الجديدة",
        "Passwords were last changed 2 months ago.": "تم تغيير كلمة المرور آخر مرة قبل شهرين.",
        "TWO-FACTOR AUTHENTICATION": "المصادقة الثنائية",
        "Two-Factor Authentication": "المصادقة الثنائية",
        "Codes are sent by SMS to the owner's phone when a new device signs in.": "تُرسل رموز التحقق عبر رسالة نصية لهاتف المالك عند تسجيل الدخول من جهاز جديد.",
        "Change phone number": "تغيير رقم الهاتف",
        "Turn on": "تفعيل",
        "Turn off": "إيقاف",
        "NEW PHONE NUMBER": "رقم الهاتف الجديد",
        "ACTIVE SESSIONS": "الجلسات النشطة",
        "Windows PC · Chrome": "كمبيوتر ويندوز · كروم",
        "Mansoura · Active now": "المنصورة · نشط الآن",
        "This device": "هذا الجهاز",
        "iPhone 12 · GymOS app": "آيفون 12 · تطبيق GymOS",
        "Mansoura · 2 hours ago": "المنصورة · قبل ساعتين",
        "Samsung A52 · Chrome": "سامسونج A52 · كروم",
        "Cairo · 3 days ago": "القاهرة · قبل 3 أيام",
        "Choose the look that is most comfortable for you.": "اختر المظهر الأنسب والأكثر راحة لعينيك.",
        "Light Mode": "الوضع الفاتح",
        "Bright surfaces and the default colors.": "خلفيات فاتحة بألوان النظام الافتراضية.",
        "Dark Mode": "الوضع الداكن",
        "Warm dark surfaces with the GymOS gold accent.": "خلفيات داكنة مريحة بلمسات ذهبية لهوية GymOS.",
        "Interface language": "لغة الواجهة",
        "Choose the language and reading direction for GymOS.": "اختر لغة واجهة GymOS واتجاه القراءة.",
        "English · LTR": "الإنجليزية · LTR",
        "Use GymOS in English.": "استخدام النظام باللغة الإنجليزية.",
        "Arabic · RTL": "العربية · RTL",
        "Use GymOS in Arabic.": "استخدام النظام باللغة العربية.",
        "Owner access required": "يتطلب صلاحية المالك",
        "Permanently delete this account?": "هل تريد حذف هذا الحساب نهائيًا؟",
        "All gym workspaces and records owned by this account, along with its Supabase login, will be permanently deleted.": "سيتم حذف جميع مساحات الصالات والسجلات المملوكة لهذا الحساب، بالإضافة إلى بيانات دخوله، بشكل نهائي.",
        "Delete permanently": "حذف نهائي",
        "to enable deletion": "لتفعيل الحذف",
        "Type the exact phrase in English, then press the button to continue.": "اكتب العبارة بالإنجليزية كما هي بالضبط، ثم اضغط للمتابعة.",
        "Repeat it": "أعد إدخالها",
        "Settings sections": "أقسام الإعدادات",
        "Appearance theme": "سمة المظهر",
        "Refund approval required": "موافقة الاسترداد مطلوبة",
        "Large payment alert": "تنبيه الدفعة الكبيرة",
        "Overdue balance alert": "تنبيه الرصيد المتأخر",
        "Subscription expiry alert": "تنبيه انتهاء الاشتراك",
        "Payment changes alert": "تنبيه تعديلات المدفوعات",

        "This permanently deletes your Supabase login and all gym workspaces and records owned by this account. This action cannot be undone.": "سيؤدي هذا إلى حذف حساب تسجيل الدخول في Supabase وجميع مساحات الصالات والسجلات المملوكة لهذا الحساب نهائيًا. لا يمكن التراجع عن هذا الإجراء.",
        "PNG or SVG, at least 256 px": "PNG أو SVG، بدقة لا تقل عن 256 بكسل",
        "12 El Gomhoria St, Mansoura": "12 شارع الجمهورية، المنصورة",
        "El Mashaya St, Mansoura": "شارع المشاية، المنصورة",
        "Vodafone Cash 01123456789 · e& money 01234565432": "فودافون كاش 01123456789 · إي آند موني 01234565432",
        "Account details": "تفاصيل الحساب",
        "No active sessions": "لا توجد جلسات نشطة",
        "Set weekly opening hours below.": "حدّد ساعات العمل الأسبوعية بالأسفل.",
        "New branch address": "عنوان الفرع الجديد",
        "Thank you for training with us.": "شكرًا لتدريبك معنا.",
        "Current Browser · Demo Mode": "المتصفح الحالي · وضع الديمو",

        // Super Admin portal (pages/super-admin.html)
        "Gym name": "اسم الصالة",
        "Plan name": "اسم الباقة",
        "Subscription type": "نوع الاشتراك",
        "Contact number": "رقم التواصل",
        "Price (EGP / month)": "السعر (جنيه / شهر)",
        "Members on plan": "الأعضاء على الباقة",
        "Gyms on plan": "الصالات على الباقة",
        "GYMS ON THIS PLAN": "الصالات المشتركة في هذه الباقة",
        "ALL SUBSCRIPTIONS": "جميع الاشتراكات",
        "Total Subscriptions": "إجمالي الاشتراكات",
        "Total Gyms": "إجمالي الصالات",
        "ALL GYMS": "جميع الصالات",
        "Date Added": "تاريخ الإضافة",
        "on the platform": "على المنصة",
        "on platform": "على المنصة",
        "gyms running": "صالة تعمل حاليًا",
        "payment overdue": "دفعة متأخرة",
        "across all gyms": "على مستوى كل الصالات",
        "No active gyms right now": "لا توجد صالات نشطة حاليًا",
        "Gyms appear here once they are live on the platform.": "تظهر الصالات هنا فور تفعيلها على المنصة.",
        "Showing 6 of 18 gyms. Tap a row to open the gym.": "عرض 6 من أصل 18 صالة. اضغط على أي صف لفتح الصالة.",
        "Iron House": "آيرون هاوس",
        "Iron House Gym": "صالة آيرون هاوس",
        "Peak Fitness": "بيك فتنس",
        "Nile Fit Club": "نادي نايل فت",
        "Nile Fit": "نايل فت",
        "Atlas Gym": "أطلس جيم",
        "Delta Gym": "دلتا جيم",
        "Edit gym": "تعديل بيانات الصالة",
        "active & expired": "نشطة ومنتهية",
        "MEMBERS OF THIS GYM": "أعضاء هذه الصالة",
        "Pro (2,000 EGP)": "برو (2,000 جنيه)",
        "Basic (1,000 EGP)": "الباقة الأساسية (1,000 جنيه)",
        "Standard Plan (450 EGP)": "الباقة القياسية (450 جنيهًا)",
        "Pro · 2,000 EGP / month": "برو · 2,000 جنيه / شهر",
        "Basic · 1,000 EGP / month": "الباقة الأساسية · 1,000 جنيه / شهر",
        "within 30 days": "خلال 30 يومًا",
        "gym plans on the platform": "باقات صالات على المنصة",
        "plan ended": "انتهت الباقة",
        "No active plans right now": "لا توجد باقات نشطة حاليًا",
        "Plans appear here once a gym is subscribed.": "تظهر الباقات هنا بمجرد اشتراك أي صالة.",
        "Link a gym to a plan and take the first payment.": "اربط صالة بباقة وسجّل الدفعة الأولى.",
        "The plan price is charged every month on the start date.": "يُحصّل سعر الباقة شهريًا في يوم البدء نفسه.",
        "First payment": "الدفعة الأولى",
        "Renewals due": "تجديدات مستحقة",
        "platform total": "إجمالي المنصة",
        "Platform name": "اسم المنصة",
        "Time zone": "المنطقة الزمنية",
        "Test mode": "الوضع التجريبي",
        "Payments run as a simulation, nothing is charged.": "تعمل المدفوعات كمحاكاة تجريبية دون خصم أي مبالغ فعلية.",
        "Maintenance mode": "وضع الصيانة",
        "Members see a notice and check-in pauses.": "يرى الأعضاء إشعار الصيانة ويتوقف تسجيل الحضور مؤقتًا.",
        "Default plan for new gyms": "الباقة الافتراضية للصالات الجديدة",
        "Trial period": "الفترة التجريبية",
        "Proration when a gym upgrades mid-month": "احتساب نسبي عند ترقية الصالة خلال الشهر",
        "Failed payment retries": "محاولات إعادة التحصيل الفاشلة",
        "Grace period before a plan expires": "فترة السماح قبل انتهاء الباقة",
        "Changes apply to new subscriptions only.": "تسري التعديلات على الاشتراكات الجديدة فقط.",
        "Update the gym record. Changes apply immediately.": "حدّث بيانات الصالة، وتسري التعديلات فورًا.",
        "Suspend gym": "إيقاف الصالة",
        "Suspending stops check-ins, renewals and member access right away. You can resume the gym at any time.": "يؤدي الإيقاف إلى تعطيل تسجيل الحضور والتجديدات ودخول الأعضاء فورًا، ويمكنك إعادة تفعيلها في أي وقت.",
        "Archive plan": "أرشفة الباقة",
        "The 18 gyms already on this plan keep their price until they switch. Archiving cannot be undone from this screen.": "تحتفظ الـ 18 صالة الحالية بسعرها حتى تقوم بالتغيير. لا يمكن التراجع عن الأرشفة من هذه الشاشة.",
        "Enter gym name": "أدخل اسم الصالة",
        "Select owner": "اختر المالك",
        "Enter phone number": "أدخل رقم الهاتف",
        "Select city": "اختر المدينة",
        "Select plan": "اختر الباقة",
        "Select status": "اختر الحالة",
        "Select branches": "اختر الفروع",
        "Add anything the gym should know about this subscription.": "أضف أي ملاحظات ينبغي للصالة معرفتها حول هذا الاشتراك.",
        "Add gym": "إضافة صالة",
        "Archive": "أرشفة",
        "Quarterly": "ربع سنوي"
    };

    const phrasesLower = Object.create(null);
    Object.keys(phrases).forEach((k) => {
        phrasesLower[k.toLowerCase()] = phrases[k];
    });

    const extraWords = {
        may:"مايو", jun:"يونيو", jul:"يوليو", friday:"الجمعة", any:"أي", anything:"أي شيء", coach:"المدرب", electricity:"الكهرباء", fit:"لياقة", fitness:"لياقة", job:"الوظيفة", joined:"انضم", materials:"مواد", medical:"طبي", optional:"اختياري", so:"لذا", team:"الفريق", between:"بين", continue:"متابعة", never:"أبدًا", partial:"جزئي", refunded:"مسترد", student:"طالب", mahmoud:"محمود", kareem:"كريم", cairo:"القاهرة", facebook:"فيسبوك", instagram:"إنستغرام", vodafone:"فودافون", ahmed:"أحمد", adel:"عادل", ali:"علي", ashraf:"أشرف", dina:"دينا", fares:"فارس", fathy:"فتحي", hala:"هالة", hana:"هناء", hany:"هاني", hassan:"حسن", huda:"هدى", ibrahim:"إبراهيم", kamal:"كمال", karim:"كريم", khaled:"خالد", mariam:"مريم", medhat:"مدحت", menna:"منة", mona:"منى", nabil:"نبيل", nour:"نور", omar:"عمر", rana:"رنا", salah:"صلاح", salma:"سلمى", samir:"سمير", samy:"سامي", sara:"سارة", tarek:"طارق", yara:"يارا", yasser:"ياسر", youssef:"يوسف", atlas:"أطلس", delta:"دلتا", iron:"آيرون", nile:"نايل", core:"كور", strength:"تمارين القوة", club:"نادي", studio:"استوديو", optic:"أوبتيك", gymos:"GymOS", qr:"QR", pt:"تدريب شخصي", whatsapp:"واتساب", linkedin:"لينكدإن", gmail:"جيميل"
    };

    const words = {
        about:"حول", above:"أعلى من", access:"الصلاحية", accountant:"المحاسب", accounts:"الحسابات", across:"ضمن", action:"إجراء", actions:"إجراءات", activates:"يُفعّل", active:"نشط", add:"إضافة", added:"أُضيف", adds:"يضيف", admin:"المدير", administration:"الإدارة", ads:"إعلانات", after:"بعد", again:"مجددًا", ago:"مضت", all:"الكل", allowed:"مسموح", allows:"يسمح", already:"بالفعل", also:"أيضًا", am:"صباحًا", amount:"المبلغ", amounts:"المبالغ", and:"و", anyone:"أي شخص", app:"التطبيق", appear:"يظهر", appears:"يظهر", apply:"تسري", approval:"الموافقة", approve:"موافقة", approved:"تمت الموافقة", ask:"اطلب", asked:"استفسر", assigned:"مُسند", attempts:"محاولات", attendance:"الحضور", auto:"تلقائي", back:"رجوع", balance:"الرصيد", balances:"الأرصدة", bank:"بنك", base:"أساسي", basic:"أساسي", before:"قبل", belt:"سير", best:"أفضل", biggest:"الأكبر", bill:"فاتورة", birth:"الميلاد", bonus:"مكافأة", branch:"فرع", branches:"الفروع", but:"لكن", buy:"شراء", by:"بواسطة", camera:"الكاميرا", can:"يمكن", cancel:"إلغاء", cancellations:"الإلغاءات", card:"بطاقة", cash:"نقدًا", category:"الفئة", change:"تغيير", changed:"تم تغييره", changes:"التغييرات", changing:"تغيير", choose:"اختر", city:"المدينة", classes:"الحصص", cleaner:"عامل النظافة", cleaning:"نظافة", click:"انقر", club:"نادي", code:"رمز", collect:"تحصيل", collected:"المحصّل", completed:"مكتمل", contact:"تواصل", convert:"تحويل", create:"إنشاء", creates:"ينشئ", currency:"العملة", current:"الحالي", cycle:"الدورة", danger:"خطر", dashboard:"لوحة التحكم", date:"التاريخ", day:"يوم", days:"أيام", decides:"يحدد", deduction:"خصم", delete:"حذف", denied:"مرفوض", deny:"رفض", description:"الوصف", desk:"الاستقبال", details:"التفاصيل", different:"مختلفة", discount:"خصم", done:"تم", draw:"سحب", draws:"مسحوبات", due:"مستحق", duration:"المدة", edit:"تعديل", email:"البريد الإلكتروني", emergency:"الطوارئ", ended:"انتهى", ending:"ينتهي", ends:"ينتهي", enter:"أدخل", entries:"قيود", evening:"مساءً", every:"كل", everyone:"الجميع", exactly:"بدقة", exception:"استثناء", exceptions:"استثناءات", expense:"مصروف", expenses:"المصروفات", expired:"منتهي", expiring:"ينتهي قريبًا", failed:"فاشل", failures:"إخفاقات", female:"أنثى", finance:"الشؤون المالية", financial:"مالي", fitness:"لياقة", fixed:"ثابتة", flagged:"معلّمة", follow:"متابعة", followups:"المتابعات", forgot:"نسيت", found:"موجود", frame:"إطار", freeze:"تجميد", freezes:"عمليات التجميد", freezing:"التجميد", friend:"صديق", from:"من", frozen:"مجمّد", full:"كامل", gender:"النوع", give:"منح", good:"جيد", grace:"سماح", granted:"مسموح", gym:"صالة رياضية", gyms:"الصالات الرياضية", hall:"قاعة", here:"هنا", hidden:"مخفي", hide:"إخفاء", history:"السجل", how:"كيف", immediately:"فورًا", incl:"شامل", instead:"بدلًا من", interested:"مهتم", items:"عناصر", joining:"الانضمام", keep:"احتفاظ", language:"اللغة", languages:"اللغات", last:"آخر", later:"لاحقًا", lead:"عميل محتمل", leads:"عملاء محتملون", left:"متبقي", main:"رئيسي", maintenance:"الصيانة", male:"ذكر", manual:"يدوي", marketing:"التسويق", matches:"يطابق", member:"عضو", members:"الأعضاء", membership:"العضوية", memberships:"العضويات", method:"الطريقة", methods:"الطرق", mode:"الوضع", money:"المال", month:"شهر", monthly:"شهري", months:"أشهر", name:"الاسم", need:"حاجة", net:"صافي", new:"جديد", next:"التالي", no:"لا", none:"بدون", note:"ملاحظة", notes:"ملاحظات", now:"الآن", number:"الرقم", off:"متوقف", on:"مفعّل", one:"واحد", online:"عبر الإنترنت", only:"فقط", open:"فتح", or:"أو", other:"أخرى", outstanding:"مستحق", overdue:"متأخر", overview:"نظرة عامة", owner:"المالك", page:"صفحة", pages:"صفحات", paid:"مدفوع", password:"كلمة المرور", paused:"متوقف مؤقتًا", pay:"دفع", payment:"دفعة", payments:"المدفوعات", peak:"ذروة", pending:"معلّق", people:"الأشخاص", period:"الفترة", personal:"شخصي", petty:"نثريات", phone:"الهاتف", plan:"باقة", plans:"الباقات", platform:"المنصة", portal:"بوابة", prefers:"يفضّل", premium:"مميزة", preview:"معاينة", price:"السعر", profile:"الملف", profit:"الربح", profits:"الأرباح", quick:"سريع", rate:"معدل", reason:"السبب", receipt:"إيصال", recent:"الأخيرة", reception:"الاستقبال", receptionist:"موظف الاستقبال", receptionists:"موظفو الاستقبال", record:"تسجيل", recorded:"مسجّل", records:"السجلات", refund:"استرداد", registration:"التسجيل", reject:"رفض", remaining:"المتبقية", renew:"تجديد", renewal:"التجديد", renewals:"التجديدات", renewed:"مجدّد", rent:"الإيجار", repair:"إصلاح", repeated:"متكررة", reports:"التقارير", requested:"مطلوب", requests:"طلبات", reset:"إعادة تعيين", revenue:"الإيرادات", review:"مراجعة", role:"الدور", roles:"الأدوار", running:"سارية", salaries:"الرواتب", salary:"راتب", same:"نفس", save:"حفظ", saving:"الحفظ", scan:"مسح", scope:"النطاق", screen:"شاشة", screens:"الشاشات", search:"بحث", sensitive:"حساسة", settings:"الإعدادات", shown:"ظاهر", simulation:"محاكاة", soon:"قريبًا", source:"المصدر", staff:"الموظفون", standard:"قياسية", start:"البدء", started:"بدأ", status:"الحالة", statuses:"الحالات", step:"خطوة", strength:"القوة", studio:"استوديو", subscribed:"مشترك", subscription:"اشتراك", subscriptions:"الاشتراكات", super:"فائق", supplier:"مورد", supplies:"مستلزمات", suspend:"إيقاف", suspended:"موقوف", switch:"تبديل", test:"تجريبي", time:"الوقت", title:"المسمى", today:"اليوم", total:"الإجمالي", trainer:"المدرب", training:"التدريب", transfer:"تحويل", treadmill:"جهاز المشي", try:"حاول", twice:"مرتين", two:"اثنان", unfrozen:"غير مجمّد", until:"حتى", updated:"محدّث", utilities:"مرافق", valid:"صالح", value:"القيمة", view:"عرض", visit:"زيارة", visits:"زيارات", wallet:"محفظة", week:"أسبوع", welcome:"مرحبًا", workspace:"مساحة العمل", yearly:"سنوي", yesterday:"الأمس", zone:"المنطقة", jan:"يناير", feb:"فبراير", mar:"مارس", aug:"أغسطس", sep:"سبتمبر", oct:"أكتوبر", nov:"نوفمبر", dec:"ديسمبر", january:"يناير", february:"فبراير", march:"مارس", april:"أبريل", june:"يونيو", july:"يوليو", august:"أغسطس", september:"سبتمبر", october:"أكتوبر", november:"نوفمبر", december:"ديسمبر", "qr":"QR", "egp":"جنيه", "id":"المعرّف", "ids":"المعرّفات", "pm":"مساءً", "am":"صباحًا", "gmt":"GMT"
    };
    Object.assign(words, extraWords);
    Object.assign(words, {
        present: "حاضر", late: "متأخر", absent: "غائب", invited: "مدعوّ", converted: "تم تحويله", joined: "انضمّ",
        granted: "مسموح", lost: "مفقود", cold: "غير مهتم", "follow up": "متابعة", "ending soon": "ينتهي قريبًا",
        daily: "يومي", export: "تصدير", log: "سجل", alerts: "التنبيهات", alert: "تنبيه", address: "العنوان",
        administrative: "إدارية", appearance: "المظهر", archive: "أرشفة", archiving: "الأرشفة", attach: "إرفاق",
        authentication: "المصادقة", available: "متاح", blank: "فارغ", booked: "محجوز", bright: "فاتح",
        cashier: "أمين الصندوق", cards: "البطاقات", charged: "محصّل", class: "حصة", closed: "مغلق",
        codes: "الرموز", comfortable: "مريح", confirm: "تأكيد", contacted: "تم التواصل", copy: "نسخ",
        created: "أُنشئ", custom: "مخصص", cutoff: "الموعد النهائي", dark: "داكن", default: "افتراضي",
        deleted: "محذوف", deletes: "يحذف", demo: "تجريبي", deposit: "إيداع", device: "جهاز",
        direction: "الاتجاه", disable: "تعطيل", drawer: "درج النقود", dumbbell: "دمبل", each: "كل",
        edited: "معدّل", editing: "تحرير", edits: "يعدّل", egyptian: "مصري", end: "نهاية", entry: "دخول",
        equipment: "المعدات", expires: "ينتهي", factor: "عامل", first: "الأول", footer: "تذييل", form: "نموذج",
        front: "أمامي", general: "عام", gold: "ذهبي", hours: "ساعات", information: "معلومات",
        interface: "الواجهة", internet: "الإنترنت", light: "فاتح", limited: "محدود",
        link: "رابط", list: "قائمة", live: "مباشر", longer: "أطول", look: "مظهر", machine: "جهاز",
        manager: "مدير", minutes: "دقائق", mobile: "الهاتف المحمول", monday: "الاثنين",
        nothing: "لا شيء", notice: "إشعار", notifications: "الإشعارات", older: "أقدم", oldest: "الأقدم",
        opens: "يفتح", own: "خاص", part: "جزء", passwords: "كلمات المرور", photo: "صورة", pound: "جنيه",
        preferences: "التفضيلات", prefilled: "معبأ مسبقًا", protect: "حماية", purchases: "المشتريات",
        quarterly: "ربع سنوي", range: "نطاق", reading: "القراءة", ready: "جاهز", real: "حقيقي", receipts: "الإيصالات",
        recurring: "متكرر", refunds: "المبالغ المستردة", request: "طلب", required: "مطلوب",
        restricted: "مقيّد", resume: "استئناف", revoke: "إلغاء", row: "صف", run: "تشغيل",
        saved: "تم الحفظ", security: "الأمان", select: "اختر", send: "إرسال", sent: "مُرسل", session: "جلسة",
        sessions: "الجلسات", short: "قصير", show: "عرض", showing: "عرض", single: "واحد",
        spent: "مُنفق", strong: "قوي", successfully: "بنجاح", summary: "ملخص",
        system: "النظام", tab: "تبويب", taken: "مسحوب", theme: "السمة",
        tomorrow: "غدًا", tools: "أدوات", towels: "مناشف", track: "متابعة", trainers: "المدربون",
        trial: "تجريبي", type: "نوع", unfreeze: "إلغاء التجميد", unpaid: "غير مدفوع",
        upcoming: "قادم", update: "تحديث", updates: "تحديثات", upgrades: "ترقيات", upload: "رفع",
        visible: "ظاهر", wallets: "المحافظ الإلكترونية", warm: "دافئ", water: "مياه", way: "طريقة",
        website: "الموقع الإلكتروني", weekly: "أسبوعي", working: "العمل", "check-ins": "تسجيلات الحضور",
        "check-in": "تسجيل الحضور", accent: "لمسة لونية", accepted: "مقبول", account: "الحساب", activity: "النشاط",
        adding: "إضافة", allow: "سماح", apr: "أبريل", arabic: "العربية", bills: "الفواتير",
        called: "تم الاتصال", characters: "أحرف", line: "خط", more: "المزيد",
        saturday: "السبت", sunday: "الأحد", thu: "الخميس",
        thursday: "الخميس", tuesday: "الثلاثاء", wednesday: "الأربعاء",
        english: "الإنجليزية", fri: "الجمعة", sat: "السبت", large: "كبير",
        al: "الـ", banque: "بنك", chrome: "كروم", el: "الـ", fawry: "فوري", galaxy: "جالاكسي",
        gomhoria: "الجمهورية", iphone: "آيفون", mansoura: "المنصورة", mansurah: "المنصورة",
        mashaya: "المشاية", misr: "مصر", mostafa: "مصطفى", samsung: "سامسونج", windows: "ويندوز",
        wahba: "وهبة", zaki: "زكي", instapay: "إنستاباي", colors: "الألوان",
        landing: "الترحيبية", logo: "الشعار", mobility: "تمارين المرونة", px: "بكسل",
        st: "شارع", surfaces: "الأسطح"
    });

    const originalText = new WeakMap();
    let runtimeKey = 0;
    let sourceDocumentTitle = null;

    function translateDynamicPattern(text) {
        let m;
        if ((m = text.match(/^GymOS\s*-\s*(.+)$/i))) {
            return `GymOS - ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^©\s*(\d{4})\s+Optic GymOS\.\s*All rights reserved\.?$/i))) {
            return `© ${m[1]} Optic GymOS. جميع الحقوق محفوظة.`;
        }
        if ((m = text.match(/^Branch:\s*(.+)$/i))) {
            return `الفرع: ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^Branch\s+(\d+)$/i))) {
            return `الفرع ${m[1]}`;
        }
        if ((m = text.match(/^Studio\s+(\d+)$/i))) {
            return `استوديو ${m[1]}`;
        }
        if ((m = text.match(/^([A-Z0-9-]+)\s*·\s*Staff$/i))) {
            return `${m[1]} · موظف`;
        }
        if ((m = text.match(/^Created\s+(.+)$/i))) {
            return `أُنشئت في ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^of\s+(\d+)\s+(active\s+)?members$/i))) {
            return `من أصل ${m[1]} ${m[2] ? "عضوًا نشطًا" : "عضو"}`;
        }
        if ((m = text.match(/^across\s+(\d+)\s+members$/i))) {
            return `على ${m[1]} أعضاء`;
        }
        if ((m = text.match(/^(\d+)\s+payments logged$/i))) {
            const count = Number(m[1]);
            const unit = count === 0 ? "دفعة مسجلة" : count >= 3 && count <= 10 ? "دفعات مسجلة" : "دفعة مسجلة";
            return `${count} ${unit}`;
        }
        if ((m = text.match(/^(\d+)\s+expenses logged$/i))) {
            const count = Number(m[1]);
            const unit = count >= 3 && count <= 10 ? "مصروفات مسجلة" : "مصروف مسجل";
            return `${count} ${unit}`;
            }
        if ((m = text.match(/^Good evening,\s*(.+)$/i))) {
            return `مساء الخير، ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^Welcome back,\s*(.+)$/i))) {
            return `مرحبًا بعودتك، ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^Welcome,\s*(.+)$/i))) {
            return `مرحبًا، ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^Edit access\s*·\s*(.+)$/i))) {
            return `تعديل الصلاحيات · ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^Preview as\s+(.+)$/i))) {
            return `معاينة بصلاحيات ${m[1]}`;
        }
        if ((m = text.match(/^WHAT\s+(.+?)\s+WILL SEE$/i))) {
            return `ما سيراه ${m[1]}`;
        }
        if ((m = text.match(/^Choose exactly what ID\s+(.+?)\s+can open and do\.\s*Same screen for any staff member\.$/i))) {
            return `حدد بدقة ما يمكن للمعرّف ${m[1]} فتحه وتنفيذه. الشاشة نفسها لأي موظف.`;
        }
        if ((m = text.match(/^(\d+)\s+items instead of\s+(\d+)\.\s*Pages you switch off are hidden for this ID\.$/i))) {
            return `${m[1]} عناصر بدلًا من ${m[2]}. الصفحات التي تُوقفها تبقى مخفية عن هذا المعرّف.`;
        }
        if ((m = text.match(/^Set by the owner for ID\s+(.+)$/i))) {
            return `محدّدة من المالك للمعرّف ${m[1]}`;
        }
        if ((m = text.match(/^The owner hasn't turned on\s+(.+?)\s+for\s+(.+?)\.?$/i))) {
            return `لم يفعّل المالك صفحة ${translate(m[1], "ar")} للمعرّف ${m[2]}.`;
        }
        if ((m = text.match(/^Delete\s+(.+?)\?$/i))) {
            return `حذف ${translate(m[1], "ar")}؟`;
        }
        if ((m = text.match(/^Freeze\s+(.+?)'s membership\?$/i))) {
            return `تجميد عضوية ${translate(m[1], "ar")}؟`;
        }
        if ((m = text.match(/^‹\s*Members\s*\/\s*(.+)$/i))) {
            return `‹ الأعضاء / ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^([A-Z]+-\d+)\s*·\s*changes apply to all branches$/i))) {
            return `${m[1]} · تسري التعديلات على جميع الفروع`;
        }
        if ((m = text.match(/^Memberships expiring soon or already expired\s*·\s*(.+)$/i))) {
            return `العضويات القريبة من الانتهاء أو المنتهية · ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^WEEKLY HOURS\s*·\s*(.+)$/i))) {
            return `ساعات العمل الأسبوعية · ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^(Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday)\s+open$/i))) {
            return `تفعيل يوم ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^(.+?)\s+enabled$/i))) {
            return `تفعيل ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^From\s+([A-Z]+-\d+)\s+(.+?)\s*·\s*(.+)$/i))) {
            return `من ${m[1]} ${translate(m[2], "ar")} · ${translate(m[3], "ar")}`;
        }
        if ((m = text.match(/^(\d+)\s+booked\s*·\s*Studio\s+(\d+)$/i))) {
            return `${m[1]} حجزًا · استوديو ${m[2]}`;
        }
        if ((m = text.match(/^Personal session\s*·\s*(.+)$/i))) {
            return `جلسة تدريب شخصي · ${translate(m[1], "ar")}`;
        }
        if ((m = text.match(/^(Strength|HIIT|Mobility)\s*·\s*(.+)$/i))) {
            const clsMap = { strength: "تمارين القوة", hiit: "HIIT", mobility: "تمارين المرونة" };
            return `${clsMap[m[1].toLowerCase()] || m[1]} · ${translate(m[2], "ar")}`;
        }
        if ((m = text.match(/^Showing\s+(\d+)\s+of\s+(\d+)\s+check-ins\s*·\s*(.+)$/i))) {
            return `عرض ${m[1]} من أصل ${m[2]} عملية حضور · ${translate(m[3], "ar")}`;
        }
        if ((m = text.match(/^Showing\s+(\d+)\s+of\s+(\d+)\s+payments\s*·\s*(.+)$/i))) {
            return `عرض ${m[1]} من أصل ${m[2]} دفعة · ${translate(m[3], "ar")}`;
        }
        if ((m = text.match(/^Showing\s+(\d+)\s+of\s+(\d+)\s+expenses\s*·\s*(.+)$/i))) {
            return `عرض ${m[1]} من أصل ${m[2]} مصروف · ${translate(m[3], "ar")}`;
        }
        if ((m = text.match(/^Showing\s+(\d+)\s+of\s+(\d+)\s+members\.\s*Open Members for the full list\.$/i))) {
            return `عرض ${m[1]} من أصل ${m[2]} عضو. افتح صفحة الأعضاء لعرض القائمة الكاملة.`;
        }
        if ((m = text.match(/^Showing\s+(\d+)\s+of\s+(\d+)\s+subscriptions\.\s*Tap a row to open the plan\.$/i))) {
            return `عرض ${m[1]} من أصل ${m[2]} اشتراك. اضغط على أي صف لفتح الباقة.`;
        }
        if ((m = text.match(/^Showing\s+(\d+)\s+of\s+(\d+)\s+gyms on this plan\.$/i))) {
            return `عرض ${m[1]} من أصل ${m[2]} صالة على هذه الباقة.`;
        }
        if ((m = text.match(/^Showing\s+(\d+)\s+of\s+(\d+)\s*·\s*(\d+)\s+gym members and\s+(\d+)\s+staff IDs\.\s*Tap a row to open the profile\.$/i))) {
            return `عرض ${m[1]} من أصل ${m[2]} · ${m[3]} عضوًا و${m[4]} معرّف موظف. اضغط على أي صف لفتح الملف.`;
        }
        if ((m = text.match(/^(\d+)\s+days left in this cycle\.$/i))) {
            return `متبقي ${m[1]} يومًا في هذه الدورة.`;
        }
        if ((m = text.match(/^(\d+)\s+(day|days|month|months|year|years|request|requests|payment|payments|member|members|staff|withdrawal|withdrawals)(?:\s+(left|ago))?$/i))) {
            const count = Number(m[1]);
            const unit = m[2].toLowerCase();
            const suffix = m[3] ? m[3].toLowerCase() : "";
            const unitAr = {
                day: "يوم", days: count >= 3 && count <= 10 ? "أيام" : "يومًا",
                month: "شهر", months: count >= 3 && count <= 10 ? "أشهر" : "شهرًا",
                year: "سنة", years: count >= 3 && count <= 10 ? "سنوات" : "سنة",
                request: "طلب", requests: count >= 3 && count <= 10 ? "طلبات" : "طلبًا",
                payment: "دفعة", payments: count >= 3 && count <= 10 ? "دفعات" : "دفعة",
                member: "عضو", members: count >= 3 && count <= 10 ? "أعضاء" : "عضوًا",
                staff: "موظف", withdrawal: "سحب", withdrawals: count >= 3 && count <= 10 ? "مسحوبات" : "سحبًا"
            }[unit] || unit;
            if (suffix === "ago") return `منذ ${count} ${unitAr}`;
            if (suffix === "left") return `متبقي ${count} ${unitAr}`;
            return `${count} ${unitAr}`;
        }
        if ((m = text.match(/^(Standard Plan|3-Month Plan|6-Month Plan|Premium Plan|Annual Plan)\s*·\s*(ends|ended)\s+(.+)$/i))) {
            const verb = m[2].toLowerCase() === "ended" ? "انتهت في" : "تنتهي في";
            return `${translate(m[1], "ar")} · ${verb} ${translate(m[3], "ar")}`;
        }
        if (text.includes(" · ")) {
            const parts = text.split(/\s*·\s*/).filter(Boolean);
            if (parts.length > 1) {
                return parts.map((part) => translate(part, "ar")).join(" · ");
            }
        }
        return null;
    }

    const COMPOUND_PATTERNS = [
        [/\blog\s+in\b/gi, "تسجيل الدخول"],
        [/\blog\s+out\b/gi, "تسجيل الخروج"],
        [/\bsign\s+in\b/gi, "تسجيل الدخول"],
        [/\bsign\s+out\b/gi, "تسجيل الخروج"],
        [/\bsign\s+up\b/gi, "إنشاء حساب"],
        [/\bcheck[-\s]+ins\b/gi, "تسجيلات الحضور"],
        [/\bcheck[-\s]+in\b/gi, "تسجيل الحضور"],
        [/\bfollow[-\s]+ups\b/gi, "المتابعات"],
        [/\bfollow[-\s]+up\b/gi, "متابعة"],
        [/\bfront\s+desk\b/gi, "الاستقبال"],
        [/\bturn\s+on\b/gi, "تفعيل"],
        [/\bturn\s+off\b/gi, "إيقاف"],
        [/\bwalk[-\s]+in\b/gi, "حضور مباشر"],
        [/\ball\s+rights\s+reserved\b/gi, "جميع الحقوق محفوظة"]
    ];
    const POSSESSIVE_WORDS = {
        owner: "المالك",
        member: "العضو",
        gym: "الصالة الرياضية",
        plan: "الباقة",
        subscription: "الاشتراك",
        profile: "الملف",
        name: "الاسم"
    };
    const translateCache = new Map();

    function translate(key, language) {
        const selectedLanguage = language || getLanguage();
        const rawKey = String(key ?? "");
        const normalized = rawKey.replace(/&amp;/gi, "&").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
        if (!normalized) return rawKey;
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) || /^(?:https?:\/\/|www\.)/i.test(normalized)) return rawKey;
        if (translations[selectedLanguage][rawKey]) return translations[selectedLanguage][rawKey];
        if (translations[selectedLanguage][normalized]) return translations[selectedLanguage][normalized];
        if (selectedLanguage === "en") return rawKey;

        const cacheKey = `${selectedLanguage}\0${normalized}`;
        const cached = translateCache.get(cacheKey);
        if (cached !== undefined) return cached;

        const phrase = phrases[rawKey] || phrases[normalized] || phrasesLower[normalized.toLowerCase()];
        if (phrase) {
            if (translateCache.size < 4000) translateCache.set(cacheKey, phrase);
            return phrase;
        }

        // If the string already contains Arabic text, never run literal word-by-word English replacement over it.
        if (/[\u0600-\u06FF]/.test(normalized)) {
            if (translateCache.size < 4000) translateCache.set(cacheKey, rawKey);
            return rawKey;
        }

        if (/^e\.g\.\s*/i.test(normalized)) {
            const egOut = `مثال: ${translate(normalized.replace(/^e\.g\.\s*/i, ""), selectedLanguage)}`;
            if (translateCache.size < 4000) translateCache.set(cacheKey, egOut);
            return egOut;
        }
        if (/^EN\s*\/\s*AR$/i.test(normalized)) return "الإنجليزية / العربية";

        const dynamicOut = translateDynamicPattern(normalized);
        if (dynamicOut) {
            if (translateCache.size < 4000) translateCache.set(cacheKey, dynamicOut);
            return dynamicOut;
        }

        const protectedCodes = [];
        let prepared = normalized.replace(/\b[A-Z]{1,5}-\d{1,6}\b/g, (code) => {
            const marker = `\u0000${protectedCodes.length}\u0000`;
            protectedCodes.push(code);
            return marker;
        });

        for (let i = 0; i < COMPOUND_PATTERNS.length; i += 1) {
            prepared = prepared.replace(COMPOUND_PATTERNS[i][0], COMPOUND_PATTERNS[i][1]);
        }

        const finalOut = prepared.replace(/[A-Za-z0-9]+(?:['’][A-Za-z]+)?/g, (token) => {
            if (/^\d+$/.test(token) || (/^[A-Za-z]+\d+$/.test(token) && !words[token.toLowerCase()])) {
                return token;
            }
            const possessive = token.match(/^([A-Za-z]+)['’]s$/i);
            if (possessive) {
                const root = possessive[1].toLowerCase();
                if (POSSESSIVE_WORDS[root]) return POSSESSIVE_WORDS[root];
                if (root === "it") return "إنه";
                if (Object.prototype.hasOwnProperty.call(words, root)) return words[root];
                return possessive[1];
            }
            const lower = token.toLowerCase().replace(/[’']/g, "");
            return Object.prototype.hasOwnProperty.call(words, lower) ? words[lower] : token;
        }).replace(/\u0000(\d+)\u0000/g, (_match, index) => protectedCodes[Number(index)]);

        if (translateCache.size < 4000) translateCache.set(cacheKey, finalOut);
        return finalOut;
    }

    const SKIP_TRANSLATION_SELECTOR = '[translate="no"], [data-no-translate], #gymos-demo-loader, #gymos-spa-host, #trainer-qr-reader, #qr-reader';
    const SKIP_WALKER_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "TEXTAREA"]);
    let isTranslating = false;
    let translationFlushScheduled = false;
    const pendingTranslationRoots = new Set();

    function shouldSkipTranslation(element) {
        return Boolean(element && element.closest && element.closest(SKIP_TRANSLATION_SELECTOR));
    }

    function translateRoot(root, language) {
        if (!root || (root !== document.body && shouldSkipTranslation(root))) return;
        if (root.nodeType === Node.TEXT_NODE) {
            const parent = root.parentElement;
            if (!parent || SKIP_WALKER_TAGS.has(parent.tagName) || shouldSkipTranslation(parent)) return;
            if (!root.nodeValue || !root.nodeValue.trim()) return;
            if (parent.closest('[data-i18n]:not([data-i18n^="auto-"])')) return;
            if (!originalText.has(root)) originalText.set(root, root.nodeValue);
            const source = originalText.get(root);
            const trimmed = source.trim();
            const leading = source.match(/^\s*/)[0];
            const trailing = source.match(/\s*$/)[0];
            if (!parent.hasAttribute("data-i18n")) {
                parent.setAttribute("data-i18n", `auto-${++runtimeKey}`);
            }
            const translated = language === "ar" ? translate(trimmed, language) : trimmed;
            const result = leading + translated + trailing;
            if (root.nodeValue !== result) root.nodeValue = result;
            return;
        }
        if (root.nodeType !== Node.ELEMENT_NODE) return;

        const applyAttr = (el) => {
            if (shouldSkipTranslation(el)) return;
            if (el.hasAttribute("data-i18n")) {
                const key = el.dataset.i18n;
                if (key && !key.startsWith("auto-")) {
                    const value = translate(key, language);
                    if (el.hasAttribute("data-i18n-html")) {
                        if (el.innerHTML !== value) el.innerHTML = value;
                    } else if (el.textContent !== value) {
                        el.textContent = value;
                    }
                }
            }
            if (el.hasAttribute("data-i18n-placeholder")) {
                const nextPh = translate(el.dataset.i18nPlaceholder, language);
                if (el.placeholder !== nextPh) el.placeholder = nextPh;
            } else if (el.hasAttribute("placeholder")) {
                el.dataset.i18nPlaceholder = el.getAttribute("placeholder");
                const nextPh = translate(el.dataset.i18nPlaceholder, language);
                if (el.placeholder !== nextPh) el.placeholder = nextPh;
            }
            if (el.hasAttribute("data-i18n-title")) {
                const nextTitle = translate(el.dataset.i18nTitle, language);
                if (el.title !== nextTitle) el.title = nextTitle;
            } else if (el.hasAttribute("title")) {
                el.dataset.i18nTitle = el.title;
                const nextTitle = translate(el.dataset.i18nTitle, language);
                if (el.title !== nextTitle) el.title = nextTitle;
            }
            if (el.hasAttribute("aria-label")) {
                if (!el.dataset.i18nAriaLabel) el.dataset.i18nAriaLabel = el.getAttribute("aria-label");
                const nextAria = translate(el.dataset.i18nAriaLabel, language);
                if (el.getAttribute("aria-label") !== nextAria) el.setAttribute("aria-label", nextAria);
            }
            if (el.hasAttribute("alt")) {
                if (!el.dataset.i18nAlt) el.dataset.i18nAlt = el.getAttribute("alt");
                const nextAlt = translate(el.dataset.i18nAlt, language);
                if (el.getAttribute("alt") !== nextAlt) el.setAttribute("alt", nextAlt);
            }
        };

        if (root !== document.body) applyAttr(root);
        root.querySelectorAll("[data-i18n], [data-i18n-placeholder], [data-i18n-title], [title], [aria-label], [alt], [placeholder]").forEach(applyAttr);

        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const parent = node.parentElement;
                const parentTag = parent && parent.tagName;
                if (!node.nodeValue || !node.nodeValue.trim() || SKIP_WALKER_TAGS.has(parentTag)) {
                    return NodeFilter.FILTER_REJECT;
                }
                if (shouldSkipTranslation(parent)) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        });
        let textNode;
        while ((textNode = walker.nextNode())) {
            const owner = textNode.parentElement;
            if (!owner || owner.closest('[data-i18n]:not([data-i18n^="auto-"])')) continue;
            if (!originalText.has(textNode)) originalText.set(textNode, textNode.nodeValue);
            const source = originalText.get(textNode);
            const trimmed = source.trim();
            const leading = source.match(/^\s*/)[0];
            const trailing = source.match(/\s*$/)[0];
            if (!owner.hasAttribute("data-i18n")) {
                owner.setAttribute("data-i18n", `auto-${++runtimeKey}`);
            }
            const translated = language === "ar" ? translate(trimmed, language) : trimmed;
            const result = leading + translated + trailing;
            if (textNode.nodeValue !== result) textNode.nodeValue = result;
        }
    }

    function translatePage(targetRoot) {
        if (!document.body && !targetRoot) return;
        const wasTranslating = isTranslating;
        isTranslating = true;
        try {
            const language = getLanguage();
            if (!targetRoot || targetRoot === document.body) {
                if (document.documentElement.lang !== language) document.documentElement.lang = language;
                const nextDir = language === "ar" ? "rtl" : "ltr";
                if (document.documentElement.dir !== nextDir) document.documentElement.dir = nextDir;
                if (sourceDocumentTitle === null && document.title) sourceDocumentTitle = document.title;
                if (sourceDocumentTitle) {
                    const nextDocTitle = translate(sourceDocumentTitle, language);
                    if (document.title !== nextDocTitle) document.title = nextDocTitle;
                }
            }
            translateRoot(targetRoot || document.body, language);
        } finally {
            if (!wasTranslating) {
                if (typeof translationObserver !== "undefined") translationObserver.takeRecords();
                isTranslating = false;
            }
        }
    }

    function flushPendingTranslations() {
        translationFlushScheduled = false;
        if (!document.body || pendingTranslationRoots.size === 0) return;
        const roots = Array.from(pendingTranslationRoots);
        pendingTranslationRoots.clear();

        if (roots.includes(document.body)) {
            translatePage(document.body);
            return;
        }

        const rootSet = new Set(roots);
        const topRoots = roots.filter((node) => {
            if (!node || !node.isConnected) return false;
            let p = node.parentNode;
            while (p) {
                if (rootSet.has(p)) return false;
                p = p.parentNode;
            }
            return true;
        });

        if (!topRoots.length) return;
        isTranslating = true;
        try {
            const language = getLanguage();
            for (let i = 0; i < topRoots.length; i += 1) {
                translateRoot(topRoots[i], language);
            }
        } finally {
            translationObserver.takeRecords();
            isTranslating = false;
        }
    }

    function scheduleTranslationFlush() {
        if (translationFlushScheduled) return;
        translationFlushScheduled = true;
        if (typeof window.requestAnimationFrame === "function" && !document.hidden) {
            window.requestAnimationFrame(flushPendingTranslations);
        } else {
            window.setTimeout(flushPendingTranslations, 16);
        }
    }

    function getInitials(name) {
        const selectedLanguage = getLanguage();
        return String(name).split(/\s+/).filter(Boolean).map((part) => {
            const localizedPart = translate(part, selectedLanguage);
            return selectedLanguage === "ar" ? localizedPart.charAt(0) : part.charAt(0).toUpperCase();
        }).join("");
    }

    function setLanguage(language) {
        const selectedLanguage = language === "ar" ? "ar" : "en";
        const rawKey = isPlatformAdminPage() ? "gym_admin_lang" : "gym_lang";
        const key = window.GYM_DEMO ? window.GYM_DEMO.storageKey(rawKey) : rawKey;
        localStorage.setItem(key, selectedLanguage);
        pendingTranslationRoots.clear();
        translatePage();
        document.dispatchEvent(new CustomEvent("gym:languagechange", { detail: { language: selectedLanguage } }));
    }

    window.GYM_I18N = { translations, getLanguage, translate, translatePage, getInitials, setLanguage };
    window.setGymLanguage = setLanguage;
    window.addEventListener("storage", (event) => {
        const rawKey = isPlatformAdminPage() ? "gym_admin_lang" : "gym_lang";
        const key = window.GYM_DEMO ? window.GYM_DEMO.storageKey(rawKey) : rawKey;
        if (event.storageArea !== localStorage || (event.key !== key && event.key !== null)) return;
        const language = getLanguage();
        if (document.body) translatePage();
        document.dispatchEvent(new CustomEvent("gym:languagechange", { detail: { language } }));
    });
    const translationObserver = new MutationObserver((mutations) => {
        if (isTranslating) return;
        let queued = false;
        for (let i = 0; i < mutations.length; i += 1) {
            const m = mutations[i];
            if (!m.addedNodes || m.addedNodes.length === 0) continue;
            const target = m.target;
            if (target && target.nodeType === Node.ELEMENT_NODE && shouldSkipTranslation(target)) continue;
            for (let j = 0; j < m.addedNodes.length; j += 1) {
                const node = m.addedNodes[j];
                if (node.nodeType === Node.ELEMENT_NODE) {
                    if (shouldSkipTranslation(node) || SKIP_WALKER_TAGS.has(node.tagName)) continue;
                    pendingTranslationRoots.add(node);
                    queued = true;
                } else if (node.nodeType === Node.TEXT_NODE && node.nodeValue && node.nodeValue.trim()) {
                    if (target && target.nodeType === Node.ELEMENT_NODE && !SKIP_WALKER_TAGS.has(target.tagName)) {
                        pendingTranslationRoots.add(node);
                        queued = true;
                    }
                }
                if (pendingTranslationRoots.size > 400) {
                    pendingTranslationRoots.clear();
                    if (document.body) pendingTranslationRoots.add(document.body);
                    queued = true;
                    break;
                }
            }
            if (pendingTranslationRoots.has(document.body)) break;
        }
        if (queued) scheduleTranslationFlush();
    });

    // اضبط الاتجاه فوراً في الرأس، ثم ترجم المحتوى بعد اكتمال بناء الصفحة.
    const initialLanguage = getLanguage();
    document.documentElement.lang = initialLanguage;
    document.documentElement.dir = initialLanguage === "ar" ? "rtl" : "ltr";
    const startTranslationRuntime = () => {
        translatePage();
        if (document.body) {
            translationObserver.observe(document.body, { childList: true, subtree: true });
        }
    };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", startTranslationRuntime, { once: true });
    } else {
        startTranslationRuntime();
    }
})();
