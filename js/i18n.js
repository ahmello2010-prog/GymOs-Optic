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
        return window.location.pathname.toLowerCase().endsWith("/super-admin.html");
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
        "Gym Website": "الموقع الإلكتروني الخاص بصالتك الرياضية",
        "Platform-wide settings for GymOS.": "إعدادات عامة لمنصة جيم أو إس.",
        "Email me when a gym is suspended": "أرسل إليّ إشعارًا عند إيقاف صالة رياضية.",
        "Email me on failed payments": "أرسل إليّ إشعارًا عند فشل عملية دفع.",
        "Email me when a new gym signs up": "أرسل إليّ إشعارًا عند تسجيل صالة رياضية جديدة.",
        "Weekly summary every Monday": "ملخص أسبوعي يُرسل كل يوم اثنين.",
        "Alerts email": "البريد الإلكتروني لاستقبال التنبيهات",
        "Alerts go to this address only.": "تُرسل التنبيهات إلى هذا العنوان فقط.",
        "Daily check-in log across your gym. Only IDs with attendance access see this page.": "سجل الحضور اليومي في صالتك الرياضية. لا يمكن رؤية هذه الصفحة إلا للمعرّفات المصرّح لها بالاطلاع على الحضور.",
        "Export today": "تصدير بيانات اليوم",
        "Export": "تصدير",
        "All": "الكل",
        "Today": "اليوم",
        "This week": "هذا الأسبوع",
        "This month": "هذا الشهر",
        "REVENUE VS EXPENSES · LAST 6 MONTHS": "الإيرادات والمصروفات · آخر 6 أشهر",
        "Gym logo": "شعار الصالة",
        "Present": "حاضر",
        "Late": "متأخر",
        "Absent": "غائب",
        "Invited": "مدعوّ",
        "Converted": "تم تحويله",
        "Joined": "انضمّ",
        "Granted": "ممنوح",
        "Lost": "مفقود",
        "Cold": "غير مهتم",
        "Follow up": "متابعة",
        "Expiring soon": "قارب على الانتهاء",
        "Ending soon": "قارب على الانتهاء",
        "PRESENT TODAY": "الحضور اليوم",
        "LATE CHECK-INS": "حالات التأخر في تسجيل الحضور",
        "ABSENT TODAY": "الغياب اليوم",
        "Welcome back": "مرحبًا بعودتك",
        "Welcome back, Omar": "مرحبًا بعودتك يا عمر",
        "Sign in to your gym workspace": "سجّل الدخول إلى مساحة عمل صالتك الرياضية",
        "Sign in": "تسجيل الدخول",
        "sign in": "تسجيل الدخول",
        "Sign out": "تسجيل الخروج",
        "Check-in": "تسجيل الحضور",
        "Check-ins": "تسجيلات الحضور",
        "check-in": "تسجيل الحضور",
        "check-ins": "تسجيلات الحضور",
        "Sign in with your staff ID": "تسجيل الدخول باستخدام معرّف الموظف",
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
        "Gym plans on the platform. Renew, change or open a plan to see its details.": "باقات الصالات على المنصة. جدّد باقة أو غيّرها أو افتح تفاصيلها.",
        "There are no fixed roles. Add any staff member and choose exactly what their ID can see and do.": "لا توجد أدوار ثابتة. أضف أي موظف وحدد بدقة ما يمكن لمعرّفه رؤيته وتنفيذه.",
        "The owner adds a staff member (receptionist, trainer, accountant, cleaner, anyone) and gets a new ID.": "يضيف المالك موظفًا (للاستقبال أو التدريب أو المحاسبة أو النظافة أو غير ذلك) ويحصل الموظف على معرّف جديد.",
        "The owner picks the pages and actions that this ID can use. Two receptionists can have different access.": "يحدد المالك الصفحات والإجراءات المتاحة لهذا المعرّف. ويمكن منح موظفي الاستقبال صلاحيات مختلفة.",
        "Choose exactly what this ID can open and do. Same screen for any staff member.": "حدد بدقة ما يمكن لهذا المعرّف فتحه وتنفيذه. الواجهة واحدة لجميع الموظفين.",
        "The owner hasn't turned on this page for your ID.": "لم يفعّل المالك هذه الصفحة لمعرّفك.",
        "Ask the owner if you need access.": "اطلب من المالك منحك الصلاحية إذا احتجت إليها.",
        "Only the actions your ID allows.": "الإجراءات التي يسمح بها معرّفك فقط.",
        "After saving, add a subscription so the member can check in from day one. You can also do it later from their profile.": "بعد الحفظ، أضف اشتراكًا ليتمكن العضو من تسجيل الحضور فورًا. ويمكنك إضافته لاحقًا من ملف العضو.",
        "Create a member profile, then add their subscription": "أنشئ ملفًا للعضو، ثم أضف اشتراكه.",
        "Check the number, or add them as a new member.": "تحقق من الرقم، أو أضفه كعضو جديد.",
        "No member matches your search.": "لا يوجد عضو يطابق بحثك.",
        "2 failed attempts today · repeated failures are logged": "محاولتان فاشلتان اليوم · تُسجّل المحاولات الفاشلة المتكررة",
        "Point the camera at the member's QR code": "وجّه الكاميرا نحو رمز الاستجابة السريعة الخاص بالعضو.",
        "Frozen members can't check in until unfrozen": "لا يمكن للأعضاء المجمّدين تسجيل الحضور حتى إلغاء التجميد.",
        "Freeze keeps the remaining days and pauses check-ins until it ends.": "يحافظ التجميد على الأيام المتبقية ويوقف تسجيل الحضور حتى انتهائه.",
        "Check-ins pause while frozen. The remaining days on subscription are kept.": "يتوقف تسجيل الحضور أثناء التجميد، مع الاحتفاظ بأيام الاشتراك المتبقية.",
        "The Standard Plan pauses and keeps its 30 remaining days. Omar can't check in while it's frozen.": "تتوقف الباقة القياسية مع الاحتفاظ بأيامها الثلاثين المتبقية. لن يتمكن عمر من تسجيل الحضور أثناء التجميد.",
        "Freezing pauses check-ins without ending the subscription.": "يوقف التجميد تسجيل الحضور دون إنهاء الاشتراك.",
        "Freezes and cancellations are logged here and in Payments.": "تُسجّل عمليات التجميد والإلغاء هنا وفي صفحة المدفوعات.",
        "Changing a price does not change subscriptions that are already running.": "لا يؤدي تغيير السعر إلى تعديل الاشتراكات السارية حاليًا.",
        "Activates immediately and appears in Payments.": "يُفعّل فورًا ويظهر في صفحة المدفوعات.",
        "Turn off to hide this plan from new subscriptions": "أوقفه لإخفاء هذه الباقة عن الاشتراكات الجديدة.",
        "This action can't be undone.": "لا يمكن التراجع عن هذا الإجراء.",
        "This removes profile, subscriptions and check-in history. Payments stay in your records.": "سيؤدي ذلك إلى حذف الملف والاشتراكات وسجل الحضور. ستبقى المدفوعات في سجلاتك.",
        "Reception and owner accounts use the same sign in.": "تستخدم حسابات الاستقبال والمالك طريقة تسجيل الدخول نفسها.",
        "Staff sign in with their ID and only see what the owner turned on.": "يسجل الموظفون الدخول بمعرّفاتهم ولا يرون إلا ما أتاحه المالك.",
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
        "Sign in with Email": "تسجيل الدخول بالبريد الإلكتروني",
        "Sign in with your staff ID →": "تسجيل الدخول بمعرّف الموظف →",
        "← Back to main page": "→ العودة إلى الصفحة الرئيسية",
        "← Back to profile": "العودة إلى الملف →",
        "← Gyms": "الصالات →",
        "← Members": "الأعضاء →",
        "← Payments": "المدفوعات →",
        "← Staff & access": "الموظفون والصلاحيات →",
        "← Subscriptions": "الاشتراكات →",
        "Name, phone or member ID... (Type Omar, Nour, Salma & press Enter)": "الاسم أو الهاتف أو معرّف العضو... (اكتب Omar أو Nour أو Salma ثم اضغط Enter)",
        "Search name, phone or ID...": "ابحث بالاسم أو الهاتف أو المعرّف...",
        "e.g. Ahmed Samy": "مثال: أحمد سامي",
        "e.g. Mona Tarek · 0111 222 3344": "مثال: منى طارق · 0111 222 3344",
        "Anything the team should know...": "أي معلومات ينبغي للفريق معرفتها...",
        "Moving abroad, asked about refunds.": "ينتقل إلى الخارج، واستفسر عن استرداد المبلغ.",
        "e.g. November rent, main hall": "مثال: إيجار نوفمبر، القاعة الرئيسية",
        "e.g. Owner draw, personal": "مثال: مسحوبات المالك، شخصية",
        "e.g. Summer 2-Month": "مثال: باقة صيفية لشهرين",
        "e.g. Titans Fitness": "مثال: تايتنز فتنس",
        "e.g. Tarek Mahmoud": "مثال: طارق محمود",
        "Follow up before the subscription runs out.": "تابع قبل انتهاء الاشتراك.",
        "Friday, 27 November 2026 · All branches": "الجمعة، 27 نوفمبر 2026 · كل الفروع",
        "Friday, 27 November 2026 · Branch 1": "الجمعة، 27 نوفمبر 2026 · الفرع 1",
        "Last visit: 3 days ago · 9 visits this month": "آخر زيارة: قبل 3 أيام · 9 زيارات هذا الشهر",
        "Ended 21 days ago · 3 Nov 2026": "انتهى قبل 21 يومًا · 3 نوفمبر 2026",
        "Frozen until 15 Jan 2027 · 19 days left": "مجمّد حتى 15 يناير 2027 · متبقي 19 يومًا",
        "Standard Plan · expired 21 days ago": "الباقة القياسية · انتهت قبل 21 يومًا",
        "Standard Plan · monthly": "الباقة القياسية · شهري",
        "Standard Plan ended 3 Nov": "انتهت الباقة القياسية في 3 نوفمبر",
        "Ended 3 Nov 2026 · grace period used on 10 Nov": "انتهى في 3 نوفمبر 2026 · استُخدمت فترة السماح في 10 نوفمبر",
        "M-0412 · Joined 14 Mar 2025 · Branch 1": "M-0412 · تاريخ الانضمام 14 مارس 2025 · الفرع 1",
        "+12% vs yesterday": "+12% مقارنة بالأمس",
        "+6 this month": "+6 هذا الشهر",
        "Peak 6–9 PM": "ذروة الحضور من 6 إلى 9 مساءً",
        "Peak 7–9 PM": "ذروة الحضور من 7 إلى 9 مساءً",
        "Next: 6:00 PM Strength": "التالي: تمارين القوة، 6:00 مساءً",
        "Members (registration)": "الأعضاء (التسجيل)",
        "Plans members can buy, and who is about to renew.": "الباقات التي يمكن للأعضاء شراؤها، ومن اقترب موعد تجديدهم.",
        "What this ID will see": "ما سيراه هذا المعرّف",
        "PAGES THIS ID CAN OPEN": "الصفحات التي يمكن لهذا المعرّف فتحها",
        "SENSITIVE ACTIONS": "الإجراءات الحساسة",
        "CURRENT SUBSCRIPTION": "الاشتراك الحالي",
        "PAYMENT HISTORY": "سجل المدفوعات",
        "TODAY'S CHECK-INS": "تسجيلات الحضور اليوم",
        "QUICK ACTIONS": "إجراءات سريعة",
        "NEEDS YOUR APPROVAL": "بانتظار موافقتك",
        "MONTH BY MONTH": "حسب الشهر",
        "NEXT STEP": "الخطوة التالية",
        "DANGER ZONE": "منطقة الخطر",
        "HOW IT WORKS": "طريقة العمل",
        "PLATFORM SETTINGS": "إعدادات المنصة",
        "WHAT THIS ID WILL SEE": "ما سيراه هذا المعرّف",
        "← Back to dashboard": "العودة إلى لوحة التحكم →",
        "Standard Plan · 450 EGP / month": "الباقة القياسية · 450 جنيهًا / شهر",
        "No payment yet": "لا توجد مدفوعات بعد",
        "No notes yet.": "لا توجد ملاحظات بعد.",
        "Not provided": "غير مذكور",
        "Access granted": "تم السماح بالدخول",
        "Outstanding balance: 450 EGP": "الرصيد المستحق: 450 جنيهًا",
        "Your ID can't open this page": "لا يمكن لمعرّفك فتح هذه الصفحة",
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
        "Vodafone Cash": "فودافون كاش",
        "Active Members": "الأعضاء النشطون",
        "Active, can be sold": "نشطة ومتاحة للبيع",
        "Attendance this month": "الحضور هذا الشهر",
        "Best week: 5 visits": "أفضل أسبوع: 5 زيارات",
        "Current plan": "الباقة الحالية",
        "Outstanding Balances": "الأرصدة المستحقة",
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
        "Renewal Date": "موعد التجديد",
        "Recent check-ins": "تسجيلات الحضور الأخيرة",
        "Recent Check-ins": "تسجيلات الحضور الأخيرة",
        "Subscription expired": "انتهى الاشتراك",
        "Membership frozen": "العضوية مجمّدة",
        "Exception approval": "الموافقة على الاستثناء",
        "Member not found": "لم يتم العثور على العضو",
        "Gym Members": "أعضاء الصالة",
        "Gym information": "معلومات الصالة",
        "New check-in": "تسجيل حضور جديد",
        "Mark attendance": "تسجيل الحضور",
        "Record payment": "تسجيل دفعة",
        "Add expense": "إضافة مصروف",
        "Add withdrawal": "إضافة مسحوبات",
        "Pay salary": "دفع راتب",
        "Record a payment": "تسجيل دفعة",
        "Save changes": "حفظ التغييرات",
        "Edit member": "تعديل بيانات العضو",
        "Edit plan": "تعديل الباقة",
        "Add plan": "إضافة باقة",
        "Add staff": "إضافة موظف",
        "Edit access": "تعديل الصلاحيات",
        "Save access": "حفظ الصلاحيات",
        "Save payment": "حفظ الدفعة",
        "Save expense": "حفظ المصروف",
        "Save withdrawal": "حفظ المسحوبات",
        "Save salary": "حفظ الراتب",
        "Save plan": "حفظ الباقة",
        "Save gym": "حفظ الصالة",
        "Save lead": "حفظ العميل المحتمل",
        "Open profile": "فتح الملف",
        "View details": "عرض التفاصيل",
        "View all members": "عرض جميع الأعضاء",
        "View balances": "عرض الأرصدة",
        "Renew now": "جدّد الآن",
        "Add new member": "إضافة عضو جديد",
        "Add subscription": "إضافة اشتراك",
        "Freeze membership": "تجميد العضوية",
        "Freeze subscription": "تجميد الاشتراك",
        "Cancel subscription": "إلغاء الاشتراك",
        "Delete member": "حذف العضو",
        "Scan member QR": "مسح رمز الاستجابة السريعة للعضو",
        "Test Access Denied": "اختبار رفض الوصول",
        "Sign out all": "تسجيل الخروج من جميع الأجهزة",
        "No ID yet? The owner creates one for you in Staff & access.": "ليس لديك معرّف بعد؟ سينشئه لك المالك من قسم الموظفين والصلاحيات."
    };
    const extraWords = {
        may:"مايو", jun:"يونيو", jul:"يوليو", friday:"الجمعة", any:"أي", anything:"أي شيء", coach:"المدرب", electricity:"الكهرباء", fit:"لياقة", fitness:"لياقة", hasnt:"ليس", cant:"لا يمكن", cannot:"لا يمكن", isnt:"ليس", it:"ذلك", job:"الوظيفة", joined:"انضم", materials:"مواد", medical:"طبي", optional:"اختياري", so:"لذا", top:"أعلى", ups:"متابعات", pro:"احترافي", activate:"تفعيل", everything:"كل الصلاحيات", team:"الفريق", between:"بين", continue:"متابعة", should:"ينبغي", were:"كانت", never:"أبدًا", partial:"جزئي", refunded:"مسترد", student:"طالب", mahmoud:"محمود", kareem:"كريم", cairo:"القاهرة", facebook:"فيسبوك", instagram:"إنستغرام", vodafone:"فودافون", ahmed:"أحمد", adel:"عادل", ali:"علي", ashraf:"أشرف", dina:"دينا", fares:"فارس", fathy:"فتحي", hala:"هالة", hana:"هناء", hany:"هاني", hassan:"حسن", huda:"هدى", ibrahim:"إبراهيم", kamal:"كمال", karim:"كريم", khaled:"خالد", mariam:"مريم", medhat:"مدحت", menna:"منة", mona:"منى", nabil:"نبيل", nour:"نور", omar:"عمر", rana:"رنا", salah:"صلاح", salma:"سلمى", samir:"سمير", samy:"سامي", sara:"سارة", tarek:"طارق", yara:"يارا", yasser:"ياسر", youssef:"يوسف", atlas:"أطلس", delta:"دلتا", house:"هاوس", iron:"آيرون", nile:"نايل", core:"كور", strength:"سترينث", club:"نادي", studio:"استوديو", optic:"أوبتيك", gem:"جيم", gymos:"جيم أو إس", qr:"رمز الاستجابة السريعة", pt:"تدريب شخصي"
    };

    const words = {
        a:"", about:"حول", above:"أعلى من", access:"الصلاحية", accountant:"المحاسب", accounts:"الحسابات", across:"ضمن", action:"إجراء", actions:"إجراءات", activates:"يُفعّل", active:"نشط", add:"إضافة", added:"أُضيف", adds:"يضيف", admin:"المدير", administration:"الإدارة", ads:"إعلانات", after:"بعد", again:"مجددا", ago:"مضت", all:"كل", allowed:"مسموح", allows:"يسمح", already:"بالفعل", also:"أيضًا", am:"صباحًا", amount:"المبلغ", amounts:"المبالغ", and:"و", anyone:"أي شخص", app:"التطبيق", appear:"يظهر", appears:"يظهر", apply:"تُطبّق", approval:"الموافقة", approve:"موافقة", approved:"تمت الموافقة", are:"هي", as:"بصفة", ask:"اطلب", asked:"استفسر", assigned:"مُسند", at:"في", attempts:"محاولات", attendance:"الحضور", auto:"تلقائي", away:"بعيدًا", back:"عودة", balance:"الرصيد", balances:"الأرصدة", bank:"بنكي", base:"أساسي", basic:"أساسي", be:"يكون", becomes:"يصبح", before:"قبل", belt:"سير", best:"أفضل", biggest:"الأكبر", bill:"فاتورة", birth:"الميلاد", bonus:"مكافأة", branch:"فرع", branches:"الفروع", but:"لكن", buy:"شراء", by:"بواسطة", camera:"الكاميرا", can:"يمكن", cancel:"إلغاء", cancellations:"الإلغاءات", card:"بطاقة", cash:"نقدًا", category:"الفئة", change:"تغيير", changed:"تم تغييره", changes:"التغييرات", changing:"تغيير", check:"تحقق", checked:"تم تسجيل", choose:"اختر", city:"المدينة", classes:"الحصص", cleaner:"عامل النظافة", cleaning:"تنظيف", click:"انقر", club:"نادي", code:"رمز", collect:"تحصيل", collected:"المحصّل", completed:"مكتمل", contact:"جهة الاتصال", convert:"تحويل", create:"إنشاء", creates:"ينشئ", currency:"العملة", current:"الحالي", cycle:"الدورة", danger:"خطر", dashboard:"لوحة التحكم", date:"التاريخ", day:"يوم", days:"أيام", decides:"يحدد", deduction:"خصم", delete:"حذف", denied:"مرفوض", deny:"رفض", description:"الوصف", desk:"الاستقبال", details:"التفاصيل", different:"مختلفة", discount:"خصم", do:"تنفيذ", does:"يقوم", done:"تم", draw:"مسحوبات", draws:"مسحوبات", due:"مستحق", duration:"المدة", edit:"تعديل", email:"البريد الإلكتروني", emergency:"الطوارئ", ended:"انتهى", ending:"ينتهي", ends:"ينتهي", enter:"أدخل", entries:"قيود", evening:"المساء", every:"كل", everyone:"الجميع", exactly:"بدقة", exception:"استثناء", exceptions:"استثناءات", expense:"مصروف", expenses:"المصروفات", expired:"منتهي", expiring:"قارب على الانتهاء", failed:"فاشل", failures:"الإخفاقات", female:"أنثى", finance:"الشؤون المالية", financial:"مالي", fitness:"لياقة", fixed:"ثابتة", flagged:"معلّمة", follow:"متابعة", followups:"المتابعات", for:"لـ", forgot:"نسيت", found:"عُثر", frame:"إطار", freeze:"تجميد", freezes:"عمليات التجميد", freezing:"التجميد", friend:"صديق", from:"من", frozen:"مجمّد", full:"كامل", gender:"النوع", gets:"يحصل", give:"منح", good:"مساء الخير", grace:"سماح", granted:"مسموح", gym:"صالة رياضية", gyms:"الصالات الرياضية", hall:"قاعة", has:"لديه", have:"لديك", here:"هنا", hidden:"مخفي", hide:"إخفاء", history:"السجل", how:"كيف", if:"إذا", immediately:"فورًا", in:"في", incl:"بما فيها", instead:"بدلًا من", interested:"مهتم", is:"هو", items:"عناصر", its:"ـه", joining:"الانضمام", keep:"احتفظ", keeps:"يحافظ على", kept:"متبقية", language:"اللغة", languages:"اللغات", last:"آخر", later:"لاحقًا", lead:"عميل محتمل", leads:"عملاء محتملون", left:"متبقي", logged:"مُسجّل", main:"رئيسية", maintenance:"الصيانة", male:"ذكر", manual:"يدوي", mark:"تسجيل", marketing:"التسويق", matches:"يطابق", member:"عضو", members:"الأعضاء", membership:"العضوية", memberships:"العضويات", method:"الطريقة", methods:"الطرق", modals:"النوافذ", mode:"الوضع", money:"المال", month:"شهر", monthly:"شهري", months:"أشهر", moving:"انتقال", my:"خاصتي", name:"الاسم", need:"تحتاج", needs:"يحتاج", net:"صافي", new:"جديد", next:"التالي", no:"لا يوجد", none:"لا شيء", not:"ليس", note:"ملاحظة", notes:"ملاحظات", now:"الآن", number:"الرقم", of:"من", off:"متوقف", on:"مفعّل", one:"واحد", online:"عبر الإنترنت", only:"فقط", open:"فتح", or:"أو", other:"أخرى", out:"خارج", outstanding:"مستحق", overdue:"متأخر", overview:"نظرة عامة", owe:"يدين", owner:"المالك", page:"صفحة", pages:"صفحات", paid:"مدفوع", password:"كلمة المرور", pause:"إيقاف مؤقت", paused:"متوقف مؤقتًا", pauses:"يوقف مؤقتًا", pay:"دفع", payment:"دفعة", payments:"المدفوعات", peak:"ذروة", pending:"معلّق", people:"الأشخاص", period:"الفترة", personal:"شخصي", petty:"نثريات", phone:"الهاتف", picks:"يختار", plan:"باقة", plans:"الباقات", platform:"المنصة", point:"وجّه", portal:"بوابة", prefers:"يفضّل", premium:"مميزة", preview:"معاينة", price:"السعر", profile:"الملف", profit:"الربح", profits:"الأرباح", quick:"سريع", rate:"معدل", reason:"السبب", receipt:"إيصال", recent:"الأخيرة", reception:"الاستقبال", receptionist:"موظف الاستقبال", receptionists:"موظفو الاستقبال", record:"تسجيل", recorded:"مسجّل", records:"السجلات", refund:"استرداد", registration:"التسجيل", reject:"رفض", remaining:"المتبقية", removes:"يحذف", renew:"تجديد", renewal:"التجديد", renewals:"التجديدات", renewed:"مجدّد", renews:"يتجدد", rent:"الإيجار", repair:"إصلاح", repeated:"متكررة", reports:"التقارير", requested:"طلب", requests:"طلبات", reset:"إعادة تعيين", revenue:"الإيرادات", review:"مراجعة", role:"الدور", roles:"الأدوار", running:"سارية", runs:"تعمل", salaries:"الرواتب", salary:"راتب", same:"نفس", save:"حفظ", saving:"الحفظ", scan:"مسح", scope:"النطاق", screen:"واجهة", screens:"الشاشات", search:"بحث", see:"يرى", sensitive:"حساسة", set:"تحديد", setting:"إعداد", settings:"الإعدادات", shown:"ظاهر", sign:"تسجيل", simulate:"محاكاة", sold:"مُباعة", someone:"شخص", soon:"قريبًا", source:"المصدر", staff:"الموظفون", standard:"قياسية", start:"البدء", started:"بدأ", status:"الحالة", statuses:"الحالات", stay:"تبقى", stays:"تظل", step:"الخطوة", still:"ما زال", strength:"القوة", studio:"استوديو", subscribed:"اشترك", subscription:"اشتراك", subscriptions:"الاشتراكات", super:"فائق", supplier:"مورد", supplies:"مستلزمات", suspend:"إيقاف", suspended:"موقوف", switch:"تبديل", test:"اختبار", that:"ذلك", the:"الـ", their:"الخاصة بهم", them:"هم", then:"ثم", there:"هناك", this:"هذا", time:"الوقت", title:"المسمى", to:"إلى", today:"اليوم", total:"الإجمالي", trainer:"المدرب", training:"التدريب", trains:"يتدرب", transfer:"تحويل", treadmill:"جهاز المشي", try:"حاول", turn:"أوقف", turned:"تم تفعيله", twice:"مرتين", two:"اثنان", undone:"التراجع", unfrozen:"إلغاء التجميد", until:"حتى", up:"أعلى", updated:"تم التحديث", use:"استخدم", used:"استُخدمت", utilities:"مرافق", valid:"صالح", value:"القيمة", view:"عرض", visit:"زيارة", visits:"زيارات", vs:"مقارنة بـ", walk:"دخول مباشر", wallet:"محفظة", week:"أسبوع", welcome:"مرحبًا", what:"ما", when:"متى", which:"الذي", while:"أثناء", who:"مَن", wide:"شامل", will:"سوف", with:"مع", withdrawal:"مسحوبات", withdrawals:"المسحوبات", withdrawn:"مسحوب", within:"خلال", without:"دون", works:"تعمل", workspace:"مساحة العمل", yearly:"سنوي", yesterday:"الأمس", yet:"بعد", you:"أنت", your:"ـك", zone:"المنطقة", jan:"يناير", feb:"فبراير", mar:"مارس", aug:"أغسطس", sep:"سبتمبر", oct:"أكتوبر", nov:"نوفمبر", dec:"ديسمبر", january:"يناير", february:"فبراير", march:"مارس", april:"أبريل", june:"يونيو", july:"يوليو", august:"أغسطس", september:"سبتمبر", october:"أكتوبر", november:"نوفمبر", december:"ديسمبر", january:"يناير", "qr":"QR", "egp":"جنيه", "id":"المعرّف", "ids":"المعرّفات", "pm":"مساءً", "am":"صباحًا", "gmt":"توقيت غرينتش"
    };
    Object.assign(words, extraWords);
    Object.assign(words, {
        present: "حاضر", late: "متأخر", absent: "غائب", invited: "مدعوّ", converted: "تم تحويله", joined: "انضمّ",
        granted: "ممنوح", lost: "مفقود", cold: "غير مهتم", "follow up": "متابعة", "ending soon": "قارب على الانتهاء",
        daily: "يومي", export: "تصدير", log: "سجل", alerts: "التنبيهات", alert: "تنبيه", address: "العنوان",
        administrative: "إدارية", appearance: "المظهر", archive: "أرشفة", archiving: "الأرشفة", attach: "إرفاق",
        authentication: "المصادقة", available: "متاح", blank: "فارغ", booked: "محجوز", bright: "فاتح",
        cashier: "أمين الصندوق", cards: "البطاقات", charged: "تم تحصيله", class: "حصة", closed: "مغلق",
        codes: "الرموز", comfortable: "مريح", confirm: "تأكيد", contacted: "تم التواصل معه", copy: "نسخ",
        created: "أُنشئ", custom: "مخصص", cutoff: "الموعد النهائي", dark: "داكن", default: "افتراضي",
        deleted: "محذوف", deletes: "يحذف", demo: "تجريبي", deposit: "إيداع", device: "جهاز", did: "تم",
        direction: "الاتجاه", disable: "تعطيل", drawer: "درج النقود", dumbbell: "دمبل", each: "كل",
        edited: "معدّل", editing: "تحرير", edits: "يعدّل", egyptian: "مصري", end: "نهاية", entry: "إدخال",
        equipment: "المعدات", expires: "ينتهي", factor: "عامل", first: "الأول", footer: "تذييل", form: "نموذج",
        front: "أمامي", general: "عام", get: "احصل على", gold: "ذهبي", hours: "ساعات", information: "معلومات",
        interface: "الواجهة", internet: "الإنترنت", least: "على الأقل", light: "فاتح", limited: "محدود",
        link: "رابط", list: "قائمة", live: "مباشر", longer: "أطول", look: "مظهر", machine: "جهاز",
        manager: "مدير", minutes: "دقائق", mobile: "الهاتف المحمول", monday: "الاثنين", most: "الأكثر",
        nothing: "لا شيء", notice: "إشعار", notifications: "الإشعارات", older: "أقدم", oldest: "الأقدم",
        opens: "يفتح", own: "خاص", part: "جزء", passwords: "كلمات المرور", photo: "صورة", pound: "جنيه",
        preferences: "التفضيلات", prefilled: "معبأ مسبقًا", promised: "وعد", protect: "حماية", purchases: "المشتريات",
        quarterly: "ربع سنوي", range: "نطاق", reading: "القراءة", ready: "جاهز", real: "حقيقي", receipts: "الإيصالات",
        receives: "يتلقى", recurring: "متكرر", refunds: "المبالغ المستردة", request: "طلب", require: "يتطلب",
        required: "مطلوب", rest: "المتبقي", restricted: "مقيّد", resume: "استئناف", retries: "إعادات المحاولة",
        revoke: "إلغاء", right: "يمين", row: "صف", run: "تشغيل", saved: "تم الحفظ", security: "الأمان",
        select: "اختر", send: "إرسال", sent: "أُرسل", session: "جلسة", sessions: "الجلسات", short: "قصير",
        show: "عرض", showing: "عرض", signs: "يسجّل", simulation: "محاكاة", single: "واحد", spends: "ينفق",
        spent: "أُنفق", stops: "يوقف", strong: "قوي", successfully: "بنجاح", summary: "ملخص", suspending: "إيقاف",
        system: "النظام", tab: "تبويب", take: "خذ", taken: "مسحوب", tap: "اضغط", than: "من", theme: "السمة",
        they: "هم", tomorrow: "غدًا", tools: "أدوات", towels: "مناشف", track: "تابع", trainers: "المدربون",
        trial: "تجريبي", type: "نوع", under: "ضمن", unfreeze: "إلغاء التجميد", unpaid: "غير مدفوع",
        upcoming: "قادم", update: "تحديث", updates: "تحديثات", upgrades: "ترقيات", upload: "رفع",
        visible: "ظاهر", wallets: "المحافظ الإلكترونية", warm: "دافئ", water: "مياه", way: "طريقة",
        website: "الموقع الإلكتروني", weekly: "أسبوعي", working: "العمل", "check-ins": "تسجيلات الحضور",
        "check-in": "تسجيل الحضور", accent: "لمسة لونية", accepted: "مقبول", account: "الحساب", activity: "النشاط",
        adding: "إضافة", allow: "السماح", approves: "يوافق", apr: "أبريل", arabic: "العربية", bills: "الفواتير",
        called: "تم الاتصال به", characters: "أحرف", line: "خط", me: "لي", mid: "منتصف", more: "المزيد",
        proration: "احتساب نسبي", requires: "يتطلب", saturday: "السبت", sunday: "الأحد", thu: "الخميس",
        thursday: "الخميس", tuesday: "الثلاثاء", wednesday: "الأربعاء", we: "نحن", his: "ـه", too: "أيضًا",
        english: "الإنجليزية", fri: "الجمعة", sat: "السبت", ins: "تسجيلات", large: "كبير",
        africa: "أفريقيا", al: "الـ", banque: "بنك", chrome: "كروم", el: "الـ", fawry: "فوري", galaxy: "جالاكسي",
        gmail: "جيميل", gomhoria: "الجمهورية", iphone: "آيفون", mansoura: "المنصورة", mansurah: "المنصورة",
        mashaya: "المشاية", misr: "مصر", mostafa: "مصطفى", samsung: "سامسونج", windows: "ويندوز",
        wahba: "وهبة", zaki: "زكي", instapay: "إنستاباي", colors: "الألوان", go: "اذهب",
        landing: "الترحيبية", logo: "الشعار", mobility: "تمارين المرونة", once: "مرة واحدة", px: "بكسل",
        st: "شارع", surfaces: "الأسطح"
    });

    const originalText = new WeakMap();
    const originalInputValues = new WeakMap();
    let runtimeKey = 0;
    let sourceDocumentTitle = null;

    function translate(key, language) {
        const selectedLanguage = language || getLanguage();
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key) || /^(?:https?:\/\/|www\.)/i.test(key)) return key;
        if (translations[selectedLanguage][key]) return translations[selectedLanguage][key];
        if (selectedLanguage === "en") return key;
        const phrase = phrases[key];
        if (phrase) return phrase;
        if (/^e\.g\.\s*/i.test(key)) return `مثال: ${translate(key.replace(/^e\.g\.\s*/i, ""), selectedLanguage)}`;
        if (/^EN\s*\/\s*AR$/i.test(key)) return "الإنجليزية / العربية";
        const protectedCodes = [];
        const textWithProtectedCodes = key.replace(/\b[A-Z]{1,5}-\d{1,6}\b/g, (code) => {
            const marker = `\u0000${protectedCodes.length}\u0000`;
            protectedCodes.push(code);
            return marker;
        });
        return textWithProtectedCodes.replace(/[A-Za-z]+(?:['’][A-Za-z]+)?/g, (word) => {
            const possessive = word.match(/^([A-Za-z]+)['’]s$/i);
            if (possessive) {
                const root = possessive[1].toLowerCase();
                const possessiveWords = { owner: "المالك", member: "العضو", gym: "الصالة الرياضية", plan: "الباقة", subscription: "الاشتراك", profile: "الملف", name: "الاسم" };
                if (possessiveWords[root]) return possessiveWords[root];
                if (root === "it") return "إنه";
                if (Object.prototype.hasOwnProperty.call(words, root)) return words[root];
                return possessive[1];
            }
            const lower = word.toLowerCase().replace(/[’']/g, "");
            return Object.prototype.hasOwnProperty.call(words, lower) ? words[lower] : word;
        }).replace(/\u0000(\d+)\u0000/g, (_match, index) => protectedCodes[Number(index)]);
    }

    function translatePage() {
        const language = getLanguage();
        document.documentElement.lang = language;
        document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
        if (sourceDocumentTitle === null && document.title) sourceDocumentTitle = document.title;
        if (sourceDocumentTitle) document.title = translate(sourceDocumentTitle, language);

        document.querySelectorAll("[data-i18n]").forEach((element) => {
            if (element.dataset.i18n.startsWith("auto-")) return;
            const value = translate(element.dataset.i18n, language);
            if (element.hasAttribute("data-i18n-html")) {
                if (element.innerHTML !== value) element.innerHTML = value;
            } else if (element.textContent !== value) {
                element.textContent = value;
            }
        });

        document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
            element.placeholder = translate(element.dataset.i18nPlaceholder, language);
        });

        document.querySelectorAll("[data-i18n-title]").forEach((element) => {
            element.title = translate(element.dataset.i18nTitle, language);
        });

        document.querySelectorAll("[title]:not([data-i18n-title])").forEach((element) => {
            if (!element.dataset.i18nTitle) element.dataset.i18nTitle = element.title;
            element.title = translate(element.dataset.i18nTitle, language);
        });

        document.querySelectorAll("[aria-label]").forEach((element) => {
            if (!element.dataset.i18nAriaLabel) element.dataset.i18nAriaLabel = element.getAttribute("aria-label");
            element.setAttribute("aria-label", translate(element.dataset.i18nAriaLabel, language));
        });

        document.querySelectorAll("[alt]").forEach((element) => {
            if (!element.dataset.i18nAlt) element.dataset.i18nAlt = element.getAttribute("alt");
            element.setAttribute("alt", translate(element.dataset.i18nAlt, language));
        });

        document.querySelectorAll("[data-i18n-value]").forEach((element) => {
            if (!element.dataset.i18nValue.startsWith("auto-value-")) {
                element.value = translate(element.dataset.i18nValue, language);
            }
        });

        document.querySelectorAll('input:not([type="password"]):not([type="email"]):not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"])').forEach((element) => {
            if (element.closest("[data-no-translate]")) return;
            if (element.hasAttribute("data-i18n-value") && !element.dataset.i18nValue.startsWith("auto-value-")) return;
            if (!/[A-Za-z]/.test(element.value) || document.activeElement === element) return;
            if (!originalInputValues.has(element)) originalInputValues.set(element, element.value);
            const source = originalInputValues.get(element);
            if (!element.hasAttribute("data-i18n-value")) {
                element.dataset.i18nValue = `auto-value-${++runtimeKey}`;
            }
            element.value = language === "ar" ? translate(source, language) : source;
        });

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const parentTag = node.parentElement && node.parentElement.tagName;
                if (!node.nodeValue.trim() || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(parentTag)) {
                    return NodeFilter.FILTER_REJECT;
                }
                if (node.parentElement && node.parentElement.closest("[data-no-translate]")) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        });
        let textNode;
        while ((textNode = walker.nextNode())) {
            if (textNode.parentElement.closest('[data-i18n]:not([data-i18n^="auto-"])')) continue;
            if (!originalText.has(textNode)) originalText.set(textNode, textNode.nodeValue);
            const source = originalText.get(textNode);
            const trimmed = source.trim();
            const leading = source.match(/^\s*/)[0];
            const trailing = source.match(/\s*$/)[0];
            const owner = textNode.parentElement;
            if (owner && !owner.hasAttribute("data-i18n")) {
                owner.setAttribute("data-i18n", `auto-${++runtimeKey}`);
            }
            const translated = language === "ar" ? translate(trimmed, language) : trimmed;
            const result = leading + translated + trailing;
            if (textNode.nodeValue !== result) textNode.nodeValue = result;
        }

        document.querySelectorAll("[placeholder]").forEach((element) => {
            if (!element.hasAttribute("data-i18n-placeholder")) {
                element.dataset.i18nPlaceholder = element.getAttribute("placeholder");
            }
            element.placeholder = translate(element.dataset.i18nPlaceholder, language);
        });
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
        document.querySelectorAll('input:not([type="password"]):not([type="email"]):not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"])').forEach((element) => {
            if (originalInputValues.has(element)) {
                const expectedValue = translate(originalInputValues.get(element), getLanguage());
                if (element.value !== expectedValue) originalInputValues.set(element, element.value);
            }
        });
        const rawKey = isPlatformAdminPage() ? "gym_admin_lang" : "gym_lang";
        const key = window.GYM_DEMO ? window.GYM_DEMO.storageKey(rawKey) : rawKey;
        localStorage.setItem(key, selectedLanguage);
        translatePage();
        document.dispatchEvent(new CustomEvent("gym:languagechange", { detail: { language: selectedLanguage } }));
    }

    window.GYM_I18N = { translations, getLanguage, translate, translatePage, getInitials, setLanguage };
    window.setGymLanguage = setLanguage;
    document.addEventListener("input", (event) => {
        if (event.target instanceof HTMLInputElement && originalInputValues.has(event.target)) {
            originalInputValues.set(event.target, event.target.value);
        }
    });

    // اضبط الاتجاه فوراً في الرأس، ثم ترجم المحتوى بعد اكتمال بناء الصفحة.
    const initialLanguage = getLanguage();
    document.documentElement.lang = initialLanguage;
    document.documentElement.dir = initialLanguage === "ar" ? "rtl" : "ltr";
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", translatePage, { once: true });
    } else {
        translatePage();
    }
    const translationObserver = new MutationObserver(() => translatePage());
    document.addEventListener("DOMContentLoaded", () => {
        translationObserver.observe(document.body, { childList: true, subtree: true });
    }, { once: true });
})();
