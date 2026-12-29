/* Live, gym-scoped data access for the non-demo workspace. */
(function initializeGymOsLiveData() {
    const client = () => window.GYMOS_SUPABASE_CLIENT;

    const STAFF_ACL_PLAN_NAME = "__gymos_staff_acl__";
    const DEFAULT_ROLE_PERMISSIONS = {
        owner: ["Everything"],
        manager: ["Members", "Leads", "Subscriptions", "Payments", "Check-in", "Attendance", "Renewals", "Reports", "Expenses", "Withdrawals", "Salaries", "Staff & access"],
        reception: ["Members", "Subscriptions", "Payments", "Check-in", "Renewals"],
        accountant: ["Payments", "Reports", "Expenses", "Withdrawals", "Salaries"],
        trainer: ["My classes", "Members", "Check-in"]
    };
    const DEFAULT_ROLE_SENSITIVE_ACTIONS = {
        owner: ["Delete a member", "Give a discount", "Refund a payment"],
        manager: ["Delete a member", "Give a discount", "Refund a payment"],
        reception: ["Delete a member"],
        accountant: [],
        trainer: []
    };

    let membershipPermColumnsSupported = null;
    let membershipShiftColumnSupported = null;
    let workingHoursColumnSupported = null;
    let staffAttendanceTableSupported = null;

    function normalizeShiftHoursValue(val) {
        const num = Number(val);
        if (!Number.isFinite(num) || num <= 0) return 8;
        return Math.min(24, Math.max(0.01, Math.round(num * 100) / 100));
    }

    function isMissingColumnError(error) {
        const msg = String(error?.message || "");
        return error?.code === "42703" || error?.code === "PGRST204" || /column .* does not exist|schema cache/i.test(msg);
    }

    function normalizePermArray(val) {
        if (!Array.isArray(val)) return [];
        return Array.from(new Set(val.map((item) => String(item || "").trim()).filter(Boolean)));
    }

    function formatDefaultJobTitle(role) {
        const clean = String(role || "").trim().toLowerCase();
        if (clean === "owner") return "Owner";
        if (clean === "manager") return "Manager";
        if (clean === "reception") return "Receptionist";
        if (clean === "accountant") return "Accountant";
        if (clean === "trainer") return "Trainer";
        return String(role || "Staff").trim() || "Staff";
    }

    function inferLegacyDbRole(jobTitle, permissions) {
        const title = String(jobTitle || "").trim().toLowerCase();
        const perms = normalizePermArray(permissions);
        const hasAny = (list) => list.some((p) => perms.includes(p));
        const hasFinance = hasAny(["Expenses", "Withdrawals", "Salaries"]);
        const hasOps = hasAny(["Members", "Leads", "Subscriptions", "Payments", "Check-in", "Renewals"]);
        const needsManagerRls =
            hasAny(["Staff & access", "Attendance", "Settings"]) ||
            (hasFinance && hasOps) ||
            title.includes("manager") ||
            title.includes("مدير");

        if (needsManagerRls) return "manager";
        if (hasFinance || title.includes("account") || title.includes("محاسب")) return "accountant";
        if (hasAny(["My classes", "Classes & trainers"]) && !hasAny(["Payments", "Subscriptions", "Renewals"])) return "trainer";
        if (title.includes("train") || title.includes("coach") || title.includes("مدرب")) {
            return hasAny(["Payments", "Subscriptions", "Renewals"]) ? "manager" : "trainer";
        }
        return "reception";
    }

    function resolveDesiredDbRole(jobTitle, permissions, allowCustomRole) {
        const title = String(jobTitle || "").trim().toLowerCase();
        if (title === "manager" || title === "مدير") return "manager";
        if (title === "receptionist" || title === "reception" || title === "موظف الاستقبال") return "reception";
        if (title === "accountant" || title === "محاسب" || title === "المحاسب") return "accountant";
        if (title === "trainer" || title === "مدرب" || title === "المدرب") return "trainer";
        if (allowCustomRole) return "custom";
        return inferLegacyDbRole(jobTitle, permissions);
    }

    function hasMembershipPermission(membership, requiredPerms) {
        if (!membership) return false;
        if (membership.role === "owner") return true;
        const required = Array.isArray(requiredPerms) ? requiredPerms : [requiredPerms];
        const perms = Array.isArray(membership.permissions)
            ? membership.permissions
            : (DEFAULT_ROLE_PERMISSIONS[membership.role] || []);
        if (perms.includes("Everything")) return true;
        return required.some((perm) => perms.includes(perm));
    }

    function hasMembershipSensitiveAction(membership, requiredAction) {
        if (!membership) return false;
        if (membership.role === "owner") return true;
        const actions = Array.isArray(membership.sensitive_actions)
            ? membership.sensitive_actions
            : (Array.isArray(membership.sensitiveActions)
                ? membership.sensitiveActions
                : (DEFAULT_ROLE_SENSITIVE_ACTIONS[membership.role] || []));
        return actions.includes(requiredAction);
    }

    async function loadFallbackStaffAclMap(supabase, gymId) {
        if (workingHoursColumnSupported !== false) {
            try {
                const { data, error } = await supabase
                    .from("gyms")
                    .select("working_hours")
                    .eq("id", gymId)
                    .maybeSingle();
                if (!error) {
                    workingHoursColumnSupported = true;
                    const wh = data?.working_hours;
                    if (wh && typeof wh === "object" && wh.__staffAclByMembershipId && typeof wh.__staffAclByMembershipId === "object") {
                        return { source: "gyms_wh", workingHours: wh, map: wh.__staffAclByMembershipId };
                    }
                } else if (isMissingColumnError(error)) {
                    workingHoursColumnSupported = false;
                }
            } catch (_ignored) {
                // Continue to gym_plans fallback
            }
        }

        try {
            const { data: planRow, error: planErr } = await supabase
                .from("gym_plans")
                .select("id, note")
                .eq("gym_id", gymId)
                .eq("name", STAFF_ACL_PLAN_NAME)
                .order("created_at", { ascending: true })
                .limit(1)
                .maybeSingle();
            if (!planErr && planRow) {
                let parsed = {};
                try {
                    parsed = JSON.parse(planRow.note || "{}");
                } catch (_ignored) {
                    parsed = {};
                }
                const map = parsed?.aclByMembershipId && typeof parsed.aclByMembershipId === "object"
                    ? parsed.aclByMembershipId
                    : {};
                return { source: "gym_plans", planId: planRow.id, workingHours: null, map };
            }
        } catch (_ignored) {
            // Ignore
        }
        return { source: "none", planId: null, workingHours: null, map: {} };
    }

    async function saveFallbackStaffAclEntry(context, membershipId, entry) {
        const current = await loadFallbackStaffAclMap(context.client, context.gym.id);
        const nextMap = { ...(current.map || {}) };
        if (entry === null) {
            delete nextMap[membershipId];
        } else {
            nextMap[membershipId] = entry;
        }

        if (workingHoursColumnSupported !== false && context.membership?.role === "owner") {
            const baseWh = current.workingHours && typeof current.workingHours === "object" ? { ...current.workingHours } : {};
            baseWh.__staffAclByMembershipId = nextMap;
            const { error: whErr } = await context.client
                .from("gyms")
                .update({ working_hours: baseWh })
                .eq("id", context.gym.id);
            if (!whErr) {
                workingHoursColumnSupported = true;
                return;
            }
            if (isMissingColumnError(whErr)) {
                workingHoursColumnSupported = false;
            }
        }

        const serialized = JSON.stringify({ aclByMembershipId: nextMap });
        if (current.planId) {
            await context.client
                .from("gym_plans")
                .update({ note: serialized, is_active: false })
                .eq("id", current.planId)
                .eq("gym_id", context.gym.id);
        } else {
            await context.client
                .from("gym_plans")
                .insert({
                    gym_id: context.gym.id,
                    name: STAFF_ACL_PLAN_NAME,
                    duration_days: 1,
                    price: 0,
                    freeze_days: 0,
                    note: serialized,
                    is_active: false
                });
        }
    }

    function applyFlexibleMembershipFields(row, aclMap) {
        const acl = aclMap && row?.id ? aclMap[row.id] : null;
        const hasNativePerms = row?.permissions_configured === true;
        const hasAcl = Boolean(acl && acl.permissionsConfigured);
        const permissionsConfigured = Boolean(hasNativePerms || hasAcl || row?.role === "owner");
        const permissions = row?.role === "owner"
            ? ["Everything"]
            : hasNativePerms
              ? normalizePermArray(row.permissions)
              : hasAcl
                ? normalizePermArray(acl.permissions)
                : (DEFAULT_ROLE_PERMISSIONS[row?.role] || []).slice();
        const sensitiveActions = row?.role === "owner"
            ? DEFAULT_ROLE_SENSITIVE_ACTIONS.owner.slice()
            : hasNativePerms
              ? normalizePermArray(row.sensitive_actions)
              : hasAcl
                ? normalizePermArray(acl.sensitiveActions)
                : (DEFAULT_ROLE_SENSITIVE_ACTIONS[row?.role] || []).slice();
        const jobTitle = String(
            row?.job_title ||
            acl?.jobTitle ||
            formatDefaultJobTitle(row?.role)
        ).trim();
        const staffName = String(row?.staff_name || acl?.staffName || "").trim();
        const shiftHours = normalizeShiftHoursValue(
            row?.shift_hours != null ? row.shift_hours : acl?.shiftHours
        );
        return {
            ...row,
            staff_name: staffName || row?.staff_name || null,
            job_title: jobTitle,
            shift_hours: shiftHours,
            shiftHours,
            permissions,
            sensitive_actions: sensitiveActions,
            permissions_configured: permissionsConfigured
        };
    }

    async function enrichMembershipPermissionRow(supabase, gymId, row) {
        if (!row) return row;
        let enriched = { ...row };
        if (membershipPermColumnsSupported !== false) {
            const { data: extRow, error: extErr } = await supabase
                .from("gym_memberships")
                .select("id, staff_name, job_title, permissions, sensitive_actions, permissions_configured")
                .eq("id", row.id)
                .maybeSingle();
            if (!extErr && extRow) {
                membershipPermColumnsSupported = true;
                enriched = { ...enriched, ...extRow };
            } else if (extErr && isMissingColumnError(extErr)) {
                membershipPermColumnsSupported = false;
            }
        }
        if (membershipShiftColumnSupported !== false) {
            try {
                const { data: shiftRow, error: shiftErr } = await supabase
                    .from("gym_memberships")
                    .select("id, shift_hours")
                    .eq("id", row.id)
                    .maybeSingle();
                if (!shiftErr && shiftRow) {
                    membershipShiftColumnSupported = true;
                    enriched = { ...enriched, ...shiftRow };
                } else if (shiftErr && isMissingColumnError(shiftErr)) {
                    membershipShiftColumnSupported = false;
                }
            } catch (_ignored) {
                // Optional 015 migration
            }
        }
        if (enriched.permissions_configured !== true || enriched.shift_hours == null) {
            const aclStore = await loadFallbackStaffAclMap(supabase, gymId);
            enriched = applyFlexibleMembershipFields(enriched, aclStore.map);
        } else {
            enriched = applyFlexibleMembershipFields(enriched, null);
        }
        return enriched;
    }

    async function getContext() {
        const supabase = client();
        if (!supabase) throw new Error("Supabase client is unavailable.");

        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData?.user) {
            const err = new Error("Please sign in to your gym workspace.");
            err.code = "UNAUTHENTICATED";
            throw err;
        }

        const { data: memberships, error: membershipError } = await supabase
            .from("gym_memberships")
            .select("id, gym_id, branch_id, role, staff_code")
            .eq("user_id", authData.user.id)
            .eq("status", "active")
            .limit(1);
        if (membershipError) throw membershipError;
        const rawMembership = memberships?.[0];
        if (!rawMembership) throw new Error("This account does not have an active gym workspace.");

        const gymId = rawMembership.gym_id;
        localStorage.setItem("gym_active_id", gymId);

        const [membership, { data: gym, error: gymError }, { data: branches, error: branchesError }] = await Promise.all([
            enrichMembershipPermissionRow(supabase, gymId, rawMembership),
            supabase.from("gyms").select("id, name, gym_code, created_by, manager_name, phone, contact_numbers").eq("id", gymId).single(),
            supabase.from("branches").select("id, name, address, is_active").eq("gym_id", gymId).eq("is_active", true).order("created_at")
        ]);
        if (gymError) throw gymError;
        if (branchesError) throw branchesError;

        const savedBranchId = localStorage.getItem("gym_active_branch_id");
        const branch =
            (branches || []).find((item) => item.id === savedBranchId) ||
            (branches || []).find((item) => item.id === membership.branch_id) ||
            (branches || [])[0] ||
            null;
        if (branch) localStorage.setItem("gym_active_branch_id", branch.id);

        return { client: supabase, user: authData.user, membership, gym, branches: branches || [], branch };
    }

    function formatDate(value) {
        if (!value) return "—";
        const date = new Date(`${value}T00:00:00`);
        if (Number.isNaN(date.getTime())) return value;
        const language = window.GYM_I18N?.getLanguage() === "en" ? "en-GB" : "ar-EG";
        return date.toLocaleDateString(language, { day: "numeric", month: "short", year: "numeric" });
    }

    function mapMember(row, branchNames) {
        const emergency = [row.emergency_contact_name, row.emergency_contact_phone].filter(Boolean).join(" · ");
        return {
            id: row.member_code,
            dbId: row.id,
            name: row.full_name,
            phone: row.phone,
            email: row.email || "",
            dob: row.date_of_birth || "",
            gender: row.gender || "",
            plan: "—",
            status: row.status === "active" ? "Active" : "Inactive",
            lastVisit: "—",
            joined: formatDate(String(row.created_at || "").slice(0, 10)),
            branch: branchNames[row.branch_id] || "—",
            branchId: row.branch_id,
            emergency,
            emergencyName: row.emergency_contact_name || "",
            emergencyPhone: row.emergency_contact_phone || "",
            notes: row.notes || "",
            qrToken: row.qr_token,
            qrPayload: row.qr_payload || "",
            qrDataUrl: row.qr_data_url || "",
            photoDataUrl: row.photo_url || "",
            subscriptions: []
        };
    }

    let memberQrColumnsSupported = null;
    function normalizeIsoDate(value) {
        const clean = String(value || "").trim();
        if (!clean) return null;
        if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
        const parsed = new Date(clean);
        if (Number.isNaN(parsed.getTime())) return null;
        return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
    }

    async function enrichMembersQrColumns(context, rows) {
        if (!rows.length || memberQrColumnsSupported === false) return rows;
        try {
            const { data, error } = await context.client
                .from("members")
                .select("id, qr_payload, qr_data_url, photo_url")
                .eq("gym_id", context.gym.id)
                .eq("branch_id", context.branch.id);
            if (error) {
                if (error.code === "42703" || error.code === "PGRST204" || /qr_payload|qr_data_url|photo_url/i.test(String(error.message || ""))) {
                    memberQrColumnsSupported = false;
                }
                return rows;
            }
            memberQrColumnsSupported = true;
            const byId = Object.fromEntries((data || []).map((item) => [item.id, item]));
            return rows.map((row) => (byId[row.id] ? { ...row, ...byId[row.id] } : row));
        } catch (_ignored) {
            return rows;
        }
    }

    async function saveOptionalMemberQrFields(context, memberId, values) {
        if (memberQrColumnsSupported === false) return {};
        const patch = {};
        if (values.qrPayload) patch.qr_payload = String(values.qrPayload);
        if (values.qrDataUrl) patch.qr_data_url = String(values.qrDataUrl);
        if (values.photoDataUrl !== undefined) patch.photo_url = values.photoDataUrl ? String(values.photoDataUrl) : null;
        if (!Object.keys(patch).length) return {};
        try {
            const { error } = await context.client
                .from("members")
                .update(patch)
                .eq("gym_id", context.gym.id)
                .eq("id", memberId);
            if (error) {
                if (error.code === "42703" || error.code === "PGRST204" || /qr_payload|qr_data_url|photo_url/i.test(String(error.message || ""))) {
                    memberQrColumnsSupported = false;
                }
                return {};
            }
            memberQrColumnsSupported = true;
            return patch;
        } catch (_ignored) {
            return {};
        }
    }

    const ARCHIVED_MEMBER_PREFIX = "[ARCHIVED_BY_STAFF]";
    const NOTIF_LEAD_SOURCE = "__gymos_notif__";

    function isArchivedMemberRow(row) {
        return row?.status === "inactive" && String(row?.notes || "").startsWith(ARCHIVED_MEMBER_PREFIX);
    }

    function getActorDisplay(context) {
        const role = context?.membership?.role || "staff";
        const actorName = role === "owner"
            ? (context?.gym?.manager_name || context?.user?.user_metadata?.manager_name || context?.user?.email || "Owner")
            : (context?.membership?.staff_name || context?.user?.user_metadata?.full_name || context?.user?.email || context?.membership?.staff_code || "Staff");
        const actorCode = role === "owner"
            ? "OWN-01"
            : (context?.membership?.staff_code || context?.user?.id?.slice(0, 8) || "STAFF");
        return { role, actorName, actorCode };
    }

    function isMissingNotificationsTableError(error) {
        const msg = String(error?.message || "");
        return error?.code === "42P01" || error?.code === "PGRST205" || /gym_notifications/i.test(msg);
    }

    function mapNotificationRow(row) {
        return {
            id: row.id,
            actorName: row.actor_name || "",
            actorCode: row.actor_code || "",
            actorRole: row.actor_role || "",
            actionType: row.action_type || "activity",
            targetName: row.target_name || "",
            titleAr: row.title_ar || "",
            titleEn: row.title_en || "",
            messageAr: row.message_ar || "",
            messageEn: row.message_en || "",
            isRead: Boolean(row.is_read),
            createdAt: row.created_at,
            _source: "table"
        };
    }

    function mapFallbackLeadNotification(row) {
        let meta = {};
        try {
            meta = JSON.parse(row.notes || "{}");
        } catch (_ignored) {
            meta = {};
        }
        return {
            id: row.id,
            actorName: meta.actor_name || "",
            actorCode: meta.actor_code || "",
            actorRole: meta.actor_role || "",
            actionType: meta.action_type || "activity",
            targetName: meta.target_name || "",
            titleAr: meta.title_ar || row.full_name || "إشعار موظف",
            titleEn: meta.title_en || row.full_name || "Staff Notification",
            messageAr: meta.message_ar || row.full_name || "",
            messageEn: meta.message_en || row.full_name || "",
            isRead: row.phone === "read",
            createdAt: row.created_at,
            _source: "leads_fallback"
        };
    }

    async function createStaffNotification(context, payload) {
        if (!context?.client || !context?.gym?.id) return;
        const { role, actorName, actorCode } = getActorDisplay(context);
        const branchId = context.branch?.id || context.membership?.branch_id || null;
        try {
            const { error } = await context.client
                .from("gym_notifications")
                .insert({
                    gym_id: context.gym.id,
                    branch_id: branchId,
                    actor_user_id: context.user.id,
                    actor_name: actorName,
                    actor_code: actorCode,
                    actor_role: role,
                    action_type: String(payload.actionType || "activity"),
                    target_name: String(payload.targetName || ""),
                    title_ar: String(payload.titleAr || ""),
                    title_en: String(payload.titleEn || ""),
                    message_ar: String(payload.messageAr || ""),
                    message_en: String(payload.messageEn || ""),
                    is_read: false
                });
            if (!error) return;
            if (!isMissingNotificationsTableError(error)) return;

            if (branchId) {
                const rawTitle = String(payload.titleAr || payload.titleEn || "إشعار نشاط").trim();
                const safeTitle = rawTitle.length >= 2 ? rawTitle.slice(0, 150) : "Staff activity";
                await context.client
                    .from("gym_leads")
                    .insert({
                        gym_id: context.gym.id,
                        branch_id: branchId,
                        full_name: safeTitle,
                        phone: "unread",
                        source: NOTIF_LEAD_SOURCE,
                        status: "closed",
                        notes: JSON.stringify({
                            actor_user_id: context.user.id,
                            actor_name: actorName,
                            actor_code: actorCode,
                            actor_role: role,
                            action_type: String(payload.actionType || "activity"),
                            target_name: String(payload.targetName || ""),
                            title_ar: String(payload.titleAr || ""),
                            title_en: String(payload.titleEn || ""),
                            message_ar: String(payload.messageAr || ""),
                            message_en: String(payload.messageEn || "")
                        })
                    });
            }
        } catch (_ignored) {
            // Best-effort logging so operational actions never break.
        }
    }

    function canManageNotifications(context) {
        const m = context?.membership;
        if (!m) return false;
        return m.role === "owner" || m.role === "manager" || hasMembershipPermission(m, ["Staff & access"]);
    }

    async function loadNotifications() {
        const context = await getContext();
        if (!canManageNotifications(context)) {
            return { context, notifications: [] };
        }
        const { data, error } = await context.client
            .from("gym_notifications")
            .select("*")
            .eq("gym_id", context.gym.id)
            .order("created_at", { ascending: false })
            .limit(50);

        if (!error) {
            return { context, notifications: (data || []).map(mapNotificationRow) };
        }

        if (isMissingNotificationsTableError(error)) {
            const { data: fallbackRows, error: fbErr } = await context.client
                .from("gym_leads")
                .select("id, full_name, phone, source, notes, created_at")
                .eq("gym_id", context.gym.id)
                .eq("source", NOTIF_LEAD_SOURCE)
                .order("created_at", { ascending: false })
                .limit(50);
            if (!fbErr) {
                return { context, notifications: (fallbackRows || []).map(mapFallbackLeadNotification) };
            }
        }
        return { context, notifications: [] };
    }

    async function markNotificationRead(notificationId, sourceHint) {
        const context = await getContext();
        if (!canManageNotifications(context) || !notificationId) return;
        if (sourceHint !== "leads_fallback") {
            const { error } = await context.client
                .from("gym_notifications")
                .update({ is_read: true })
                .eq("id", notificationId)
                .eq("gym_id", context.gym.id);
            if (!error || !isMissingNotificationsTableError(error)) {
                document.dispatchEvent(new CustomEvent("gym:notificationsupdated"));
                return;
            }
        }
        await context.client
            .from("gym_leads")
            .update({ phone: "read" })
            .eq("id", notificationId)
            .eq("gym_id", context.gym.id)
            .eq("source", NOTIF_LEAD_SOURCE);
        document.dispatchEvent(new CustomEvent("gym:notificationsupdated"));
    }

    async function markAllNotificationsRead() {
        const context = await getContext();
        if (!canManageNotifications(context)) return;
        const { error } = await context.client
            .from("gym_notifications")
            .update({ is_read: true })
            .eq("gym_id", context.gym.id)
            .eq("is_read", false);
        if (error && isMissingNotificationsTableError(error)) {
            await context.client
                .from("gym_leads")
                .update({ phone: "read" })
                .eq("gym_id", context.gym.id)
                .eq("source", NOTIF_LEAD_SOURCE)
                .eq("phone", "unread");
        }
        document.dispatchEvent(new CustomEvent("gym:notificationsupdated"));
    }

    async function loadMembers() {
        const context = await getContext();
        if (!context.branch) throw new Error("This gym does not have an active branch yet.");
        const { data, error } = await context.client
            .from("members")
            .select("id, gym_id, branch_id, member_code, qr_token, full_name, phone, email, date_of_birth, gender, emergency_contact_name, emergency_contact_phone, notes, status, created_at")
            .eq("gym_id", context.gym.id)
            .eq("branch_id", context.branch.id)
            .order("created_at", { ascending: false });
        if (error) throw error;

        const branchNames = Object.fromEntries(context.branches.map((branch) => [branch.id, branch.name]));
        const visibleRows = (data || []).filter((row) => !isArchivedMemberRow(row));
        const enrichedRows = await enrichMembersQrColumns(context, visibleRows);
        return { context, members: enrichedRows.map((row) => mapMember(row, branchNames)) };
    }

    async function loadGymMemberships() {
        const context = await getContext();
        const { data, error } = await context.client
            .from("gym_memberships")
            .select("id, gym_id, user_id, branch_id, staff_code, role, status, created_at")
            .eq("gym_id", context.gym.id)
            .order("created_at");
        if (error) throw error;

        let extById = {};
        if (membershipPermColumnsSupported !== false) {
            try {
                const { data: extRows, error: extErr } = await context.client
                    .from("gym_memberships")
                    .select("id, staff_name, job_title, permissions, sensitive_actions, permissions_configured")
                    .eq("gym_id", context.gym.id);
                if (!extErr && Array.isArray(extRows)) {
                    membershipPermColumnsSupported = true;
                    extById = Object.fromEntries(extRows.map((item) => [item.id, item]));
                } else if (extErr && isMissingColumnError(extErr)) {
                    membershipPermColumnsSupported = false;
                }
            } catch (_ignored) {
                // Optional migration 013 may not be applied yet
            }
        }

        let shiftById = {};
        if (membershipShiftColumnSupported !== false) {
            try {
                const { data: shiftRows, error: shiftErr } = await context.client
                    .from("gym_memberships")
                    .select("id, shift_hours")
                    .eq("gym_id", context.gym.id);
                if (!shiftErr && Array.isArray(shiftRows)) {
                    membershipShiftColumnSupported = true;
                    shiftById = Object.fromEntries(shiftRows.map((item) => [item.id, item]));
                } else if (shiftErr && isMissingColumnError(shiftErr)) {
                    membershipShiftColumnSupported = false;
                }
            } catch (_ignored) {
                // Optional migration 015
            }
        }

        const aclStore = await loadFallbackStaffAclMap(context.client, context.gym.id);

        let profileById = {};
        try {
            const { data: profiles, error: profErr } = await context.client.rpc("get_gym_staff_profiles", { p_gym_id: context.gym.id });
            if (!profErr && Array.isArray(profiles)) {
                profileById = Object.fromEntries(profiles.map((p) => [p.membership_id, p]));
            }
        } catch (_ignored) {
            // Optional RPC 008/013 may not be applied yet
        }

        const branchesById = Object.fromEntries(context.branches.map((branch) => [branch.id, branch.name]));
        return {
            context,
            memberships: (data || []).map((row) => {
                const merged = applyFlexibleMembershipFields({ ...row, ...(extById[row.id] || {}), ...(shiftById[row.id] || {}) }, aclStore.map);
                const prof = profileById[row.id];
                const isSelf = row.user_id === context.user.id;
                const selfName = row.role === "owner"
                    ? (context.gym.manager_name || context.user.user_metadata?.manager_name || context.user.email)
                    : (merged.staff_name || context.user.user_metadata?.full_name || context.user.email);
                const fallbackName = isSelf
                    ? (selfName || row.staff_code || row.user_id.slice(0, 8))
                    : (merged.staff_name || row.staff_code || row.user_id.slice(0, 8));
                return {
                    ...merged,
                    email: prof?.email || (isSelf ? context.user.email : ""),
                    name: merged.staff_name || prof?.full_name || fallbackName,
                    jobTitle: merged.job_title,
                    shiftHours: merged.shiftHours,
                    permissions: merged.permissions,
                    sensitiveActions: merged.sensitive_actions,
                    permissionsConfigured: merged.permissions_configured,
                    branch: row.branch_id ? (branchesById[row.branch_id] || "—") : "All branches"
                };
            })
        };
    }

    async function addStaffMember(values) {
        const context = await getContext();
        const config = window.GYMOS_SUPABASE_CONFIG;
        const sdk = window.supabase;
        if (!config?.url || !config?.publishableKey || !sdk?.createClient) {
            throw new Error("Supabase configuration is missing.");
        }

        const email = String(values.email || "").trim().toLowerCase();
        const password = String(values.password || "");
        const fullName = String(values.name || "").trim();
        const jobTitle = String(values.jobTitle || values.role || "Staff").trim() || "Staff";
        const permissions = normalizePermArray(values.permissions);
        const sensitiveActions = normalizePermArray(values.sensitiveActions);
        const branchId = values.branchId || context.branch?.id || null;
        const shiftHours = normalizeShiftHoursValue(values.shiftHours);

        if (!fullName || !email || password.length < 6) {
            throw new Error("Name, valid email, and password (6+ characters) are required.");
        }

        const legacyRole = resolveDesiredDbRole(jobTitle, permissions, false);
        const nativeRole = resolveDesiredDbRole(jobTitle, permissions, true);

        // Use an isolated non-persisting client so the owner's session is never overwritten.
        const tempClient = sdk.createClient(config.url, config.publishableKey, {
            auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
        });

        const { data: signUpData, error: signUpError } = await tempClient.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName, staff_role: jobTitle } }
        });

        if (signUpError) throw signUpError;
        if (!signUpData?.user?.id) {
            throw new Error("Could not create the staff authentication account.");
        }
        if (Array.isArray(signUpData.user.identities) && signUpData.user.identities.length === 0) {
            throw new Error("This email is already registered. Use a different email address.");
        }

        let membership = null;
        let savedNatively = false;

        if (membershipPermColumnsSupported !== false) {
            const fullPayload = {
                gym_id: context.gym.id,
                user_id: signUpData.user.id,
                branch_id: branchId || null,
                role: nativeRole,
                staff_name: fullName,
                job_title: jobTitle,
                permissions,
                sensitive_actions: sensitiveActions,
                permissions_configured: true,
                status: "active"
            };
            const { data: extCreated, error: extErr } = await context.client
                .from("gym_memberships")
                .insert(fullPayload)
                .select("id, gym_id, user_id, branch_id, staff_code, role, status, created_at, staff_name, job_title, permissions, sensitive_actions, permissions_configured")
                .single();
            if (!extErr && extCreated) {
                membershipPermColumnsSupported = true;
                membership = extCreated;
                savedNatively = true;
            } else if (extErr && !isMissingColumnError(extErr) && extErr.code !== "23514") {
                throw extErr;
            } else if (extErr && isMissingColumnError(extErr)) {
                membershipPermColumnsSupported = false;
            }
        }

        if (!membership) {
            const basePayload = {
                gym_id: context.gym.id,
                user_id: signUpData.user.id,
                branch_id: branchId || null,
                role: legacyRole,
                status: "active"
            };
            const { data: baseCreated, error: baseErr } = await context.client
                .from("gym_memberships")
                .insert(basePayload)
                .select("id, gym_id, user_id, branch_id, staff_code, role, status, created_at")
                .single();
            if (baseErr) throw baseErr;
            membership = baseCreated;

            // Best-effort save staff_name if migration 008 was applied
            try {
                await context.client.from("gym_memberships").update({ staff_name: fullName }).eq("id", membership.id);
            } catch (_ignored) {
                // Optional column
            }
        }

        let savedShiftNatively = false;
        if (membershipShiftColumnSupported !== false) {
            try {
                const { error: shiftErr } = await context.client
                    .from("gym_memberships")
                    .update({ shift_hours: shiftHours })
                    .eq("id", membership.id);
                if (!shiftErr) {
                    membershipShiftColumnSupported = true;
                    savedShiftNatively = true;
                } else if (isMissingColumnError(shiftErr)) {
                    membershipShiftColumnSupported = false;
                }
            } catch (_ignored) {
                // Optional migration 015
            }
        }

        if (!savedNatively || !savedShiftNatively) {
            await saveFallbackStaffAclEntry(context, membership.id, {
                staffName: fullName,
                jobTitle,
                shiftHours,
                permissions,
                sensitiveActions,
                permissionsConfigured: true
            });
        }

        return {
            ...membership,
            name: fullName,
            email,
            jobTitle,
            shiftHours,
            permissions,
            sensitiveActions,
            permissionsConfigured: true,
            needsEmailConfirmation: !signUpData.session
        };
    }

    async function updateStaffMembership(membershipId, values) {
        const context = await getContext();
        const hasPermsUpdate = Array.isArray(values.permissions);
        const hasSensitiveUpdate = Array.isArray(values.sensitiveActions);
        const nextPermissions = hasPermsUpdate ? normalizePermArray(values.permissions) : undefined;
        const nextSensitive = hasSensitiveUpdate ? normalizePermArray(values.sensitiveActions) : undefined;
        const nextJobTitle = values.jobTitle !== undefined ? String(values.jobTitle || "").trim() || "Staff" : undefined;
        const nextName = values.name !== undefined ? String(values.name || "").trim() : undefined;
        const nextShiftHours = values.shiftHours !== undefined ? normalizeShiftHoursValue(values.shiftHours) : undefined;

        const basePatch = {};
        if ("branchId" in values) basePatch.branch_id = values.branchId || null;
        if (values.status && ["invited", "active", "suspended"].includes(values.status)) basePatch.status = values.status;

        const effectiveRoleSource = nextJobTitle !== undefined ? nextJobTitle : values.role;
        const legacyRole = effectiveRoleSource
            ? resolveDesiredDbRole(effectiveRoleSource, nextPermissions || [], false)
            : (values.role && ["manager", "reception", "accountant", "trainer"].includes(values.role) ? values.role : undefined);
        const nativeRole = effectiveRoleSource
            ? resolveDesiredDbRole(effectiveRoleSource, nextPermissions || [], true)
            : legacyRole;

        let updatedRow = null;
        let savedNatively = false;

        if (membershipPermColumnsSupported !== false) {
            const extPatch = { ...basePatch };
            if (nativeRole) extPatch.role = nativeRole;
            if (nextName !== undefined && nextName) extPatch.staff_name = nextName;
            if (nextJobTitle !== undefined) extPatch.job_title = nextJobTitle;
            if (hasPermsUpdate) {
                extPatch.permissions = nextPermissions;
                extPatch.permissions_configured = true;
            }
            if (hasSensitiveUpdate) {
                extPatch.sensitive_actions = nextSensitive;
                extPatch.permissions_configured = true;
            }

            if (Object.keys(extPatch).length) {
                const { data: extData, error: extErr } = await context.client
                    .from("gym_memberships")
                    .update(extPatch)
                    .eq("id", membershipId)
                    .eq("gym_id", context.gym.id)
                    .select("id, gym_id, user_id, branch_id, staff_code, role, status, created_at, staff_name, job_title, permissions, sensitive_actions, permissions_configured")
                    .single();
                if (!extErr && extData) {
                    membershipPermColumnsSupported = true;
                    updatedRow = extData;
                    savedNatively = true;
                } else if (extErr && !isMissingColumnError(extErr) && extErr.code !== "23514") {
                    throw extErr;
                } else if (extErr && isMissingColumnError(extErr)) {
                    membershipPermColumnsSupported = false;
                }
            }
        }

        if (!updatedRow) {
            const fallbackPatch = { ...basePatch };
            if (legacyRole) fallbackPatch.role = legacyRole;
            if (Object.keys(fallbackPatch).length) {
                const { data: baseData, error: baseErr } = await context.client
                    .from("gym_memberships")
                    .update(fallbackPatch)
                    .eq("id", membershipId)
                    .eq("gym_id", context.gym.id)
                    .select("id, gym_id, user_id, branch_id, staff_code, role, status, created_at")
                    .single();
                if (baseErr) throw baseErr;
                updatedRow = baseData;
            } else {
                const { data: currentRow, error: readErr } = await context.client
                    .from("gym_memberships")
                    .select("id, gym_id, user_id, branch_id, staff_code, role, status, created_at")
                    .eq("id", membershipId)
                    .eq("gym_id", context.gym.id)
                    .single();
                if (readErr) throw readErr;
                updatedRow = currentRow;
            }

            if (nextName) {
                try {
                    await context.client.from("gym_memberships").update({ staff_name: nextName }).eq("id", membershipId).eq("gym_id", context.gym.id);
                } catch (_ignored) {
                    // Optional 008 column
                }
            }
        }

        let savedShiftNatively = nextShiftHours === undefined;
        if (nextShiftHours !== undefined && membershipShiftColumnSupported !== false) {
            try {
                const { error: shiftErr } = await context.client
                    .from("gym_memberships")
                    .update({ shift_hours: nextShiftHours })
                    .eq("id", membershipId)
                    .eq("gym_id", context.gym.id);
                if (!shiftErr) {
                    membershipShiftColumnSupported = true;
                    savedShiftNatively = true;
                } else if (isMissingColumnError(shiftErr)) {
                    membershipShiftColumnSupported = false;
                }
            } catch (_ignored) {
                // Optional migration 015
            }
        }

        if ((!savedNatively || !savedShiftNatively) && (nextJobTitle !== undefined || hasPermsUpdate || hasSensitiveUpdate || nextName || nextShiftHours !== undefined)) {
            const existingAcl = (await loadFallbackStaffAclMap(context.client, context.gym.id)).map[membershipId] || {};
            await saveFallbackStaffAclEntry(context, membershipId, {
                staffName: nextName || existingAcl.staffName || "",
                jobTitle: nextJobTitle !== undefined ? nextJobTitle : (existingAcl.jobTitle || formatDefaultJobTitle(updatedRow.role)),
                shiftHours: nextShiftHours !== undefined ? nextShiftHours : normalizeShiftHoursValue(existingAcl.shiftHours),
                permissions: hasPermsUpdate ? nextPermissions : normalizePermArray(existingAcl.permissions),
                sensitiveActions: hasSensitiveUpdate ? nextSensitive : normalizePermArray(existingAcl.sensitiveActions),
                permissionsConfigured: true
            });
        }

        return { ...updatedRow, shiftHours: nextShiftHours ?? updatedRow.shift_hours ?? 8 };
    }

    async function removeStaffMembership(membershipId) {
        const context = await getContext();
        const { error } = await context.client
            .from("gym_memberships")
            .delete()
            .eq("id", membershipId)
            .eq("gym_id", context.gym.id);
        if (error) throw error;
        try {
            await saveFallbackStaffAclEntry(context, membershipId, null);
        } catch (_ignored) {
            // Cleanup is best-effort
        }
    }

    async function createBranch(values) {
        const context = await getContext();
        const { data, error } = await context.client
            .from("branches")
            .insert({
                gym_id: context.gym.id,
                name: String(values.name || "").trim(),
                address: String(values.address || "").trim() || null,
                is_active: true
            })
            .select("id, name, address, is_active")
            .single();
        if (error) throw error;
        return data;
    }

    async function updateBranch(branchId, values) {
        const context = await getContext();
        const patch = {};
        if (values.name !== undefined) patch.name = String(values.name).trim();
        if (values.address !== undefined) patch.address = String(values.address).trim() || null;
        if (values.isActive !== undefined) patch.is_active = Boolean(values.isActive);
        const { data, error } = await context.client
            .from("branches")
            .update(patch)
            .eq("id", branchId)
            .eq("gym_id", context.gym.id)
            .select("id, name, address, is_active")
            .single();
        if (error) throw error;
        return data;
    }

    function isTrainerMembership(membership) {
        if (!membership) return false;
        const role = String(membership.role || "").trim().toLowerCase();
        const title = String(membership.job_title || membership.jobTitle || "").trim().toLowerCase();
        if (role === "trainer") return true;
        return ["trainer", "coach", "مدرب", "المدرب"].includes(title) && role !== "owner" && role !== "manager";
    }

    function assertNotTrainer(context, arMsg, enMsg) {
        if (isTrainerMembership(context?.membership)) {
            const isAr = !window.GYM_I18N || window.GYM_I18N.getLanguage() === "ar";
            throw new Error(isAr ? arMsg : enMsg);
        }
    }

    async function addMember(values) {
        const context = await getContext();
        assertNotTrainer(context, "صلاحية المدرب تقتصر على متابعة التدريب وباقات المدربين فقط.", "Trainers are restricted from adding gym members.");
        if (!context.branch) throw new Error("Add an active branch before adding members.");

        const insertPayload = {
            gym_id: context.gym.id,
            branch_id: context.branch.id,
            full_name: String(values.name || "").trim(),
            phone: String(values.phone || "").trim(),
            email: String(values.email || "").trim() || null,
            date_of_birth: normalizeIsoDate(values.dob),
            gender: values.gender || null,
            emergency_contact_name: String(values.emergencyName || "").trim() || null,
            emergency_contact_phone: String(values.emergencyPhone || "").trim() || null,
            notes: String(values.notes || "").trim(),
            status: "active"
        };
        if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(values.qrToken || ""))) {
            insertPayload.qr_token = String(values.qrToken).trim();
        } else if (window.GYMOS_QR && typeof window.GYMOS_QR.generateUuid === "function") {
            insertPayload.qr_token = window.GYMOS_QR.generateUuid();
        }

        const { data, error } = await context.client
            .from("members")
            .insert(insertPayload)
            .select("id, gym_id, branch_id, member_code, qr_token, full_name, phone, email, date_of_birth, gender, emergency_contact_name, emergency_contact_phone, notes, status, created_at")
            .single();
        if (error) throw error;

        const savedQrPatch = await saveOptionalMemberQrFields(context, data.id, {
            qrPayload: values.qrPayload || (window.GYMOS_QR ? window.GYMOS_QR.buildQrPayload({
                qrToken: data.qr_token,
                id: data.member_code,
                name: data.full_name,
                phone: data.phone,
                branch: context.branch?.name,
                hasPhoto: Boolean(values.photoDataUrl)
            }) : ""),
            qrDataUrl: values.qrDataUrl || "",
            photoDataUrl: values.photoDataUrl || ""
        });

        const { role, actorName, actorCode } = getActorDisplay(context);
        if (role !== "owner") {
            await createStaffNotification(context, {
                actionType: "member_added",
                targetName: `${data.full_name} (${data.member_code})`,
                titleAr: "إضافة عضو جديد",
                titleEn: "New member added",
                messageAr: `الموظف ${actorName} (${actorCode}) قام بإضافة العضو ${data.full_name} (${data.member_code})`,
                messageEn: `Staff ${actorName} (${actorCode}) added member ${data.full_name} (${data.member_code})`
            });
        }

        const branchNames = Object.fromEntries(context.branches.map((branch) => [branch.id, branch.name]));
        return mapMember({ ...data, ...savedQrPatch }, branchNames);
    }

    async function updateMember(memberId, values) {
        const context = await getContext();
        assertNotTrainer(context, "غير مصرح للمدرب بتعديل البيانات الشخصية للعضو.", "Trainers cannot edit member personal details.");
        const { data, error } = await context.client.from("members").update({ full_name: String(values.name || "").trim(), phone: String(values.phone || "").trim(), email: String(values.email || "").trim() || null, date_of_birth: normalizeIsoDate(values.dob), gender: values.gender || null, emergency_contact_name: String(values.emergencyName || "").trim() || null, emergency_contact_phone: String(values.emergencyPhone || "").trim() || null, notes: String(values.notes || "").trim() }).eq("gym_id", context.gym.id).eq("id", memberId).select("id, gym_id, branch_id, member_code, qr_token, full_name, phone, email, date_of_birth, gender, emergency_contact_name, emergency_contact_phone, notes, status, created_at").single();
        if (error) throw error;
        const savedQrPatch = await saveOptionalMemberQrFields(context, memberId, values);
        const branchNames = Object.fromEntries(context.branches.map((branch) => [branch.id, branch.name]));
        return mapMember({ ...data, ...savedQrPatch }, branchNames);
    }

    async function updateGym(values) {
        const context = await getContext();
        const { data, error } = await context.client.from("gyms").update({
            name: String(values.name || "").trim(),
            manager_name: String(values.managerName || "").trim() || null,
            phone: String(values.phone || "").trim() || null,
            contact_numbers: Array.isArray(values.contactNumbers) ? values.contactNumbers : []
        }).eq("id", context.gym.id).select("id, name, gym_code, manager_name, phone, contact_numbers").single();
        if (error) throw error;

        if (values.branchAddress !== undefined && context.branch?.id) {
            await context.client
                .from("branches")
                .update({ address: String(values.branchAddress || "").trim() || null })
                .eq("id", context.branch.id)
                .eq("gym_id", context.gym.id);
        }

        // Best-effort save extended single-gym settings if migration 008 was applied
        const extPatch = {};
        if (values.currency) extPatch.currency = String(values.currency);
        if (values.timezone) extPatch.timezone = String(values.timezone);
        if (values.receiptFooter !== undefined) extPatch.receipt_footer = String(values.receiptFooter || "");
        if (values.logoUrl !== undefined) extPatch.logo_url = values.logoUrl || null;
        if (values.workingHours) extPatch.working_hours = values.workingHours;
        if (Object.keys(extPatch).length) {
            try {
                await context.client.from("gyms").update(extPatch).eq("id", context.gym.id);
            } catch (_ignored) {
                // Optional 008 columns
            }
        }
        return data;
    }

    function localDateIso() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    async function deleteMember(memberId) {
        const context = await getContext();
        assertNotTrainer(context, "غير مصرح للمدرب بحذف الأعضاء.", "Trainers cannot delete members.");
        const isAr = !window.GYM_I18N || window.GYM_I18N.getLanguage() === "ar";
        const { role, actorName, actorCode } = getActorDisplay(context);
        const allowedToDelete = role === "owner" || (hasMembershipPermission(context.membership, ["Members"]) && hasMembershipSensitiveAction(context.membership, "Delete a member"));
        if (!allowedToDelete) {
            throw new Error(isAr ? "ليس لديك صلاحية حذف الأعضاء." : "You do not have permission to delete members.");
        }

        const { data: targetMember } = await context.client
            .from("members")
            .select("id, full_name, member_code, notes")
            .eq("gym_id", context.gym.id)
            .eq("id", memberId)
            .maybeSingle();

        const memberName = targetMember?.full_name || (isAr ? "عضو" : "Member");
        const memberCode = targetMember?.member_code || "";
        const targetLabel = memberCode ? `${memberName} (${memberCode})` : memberName;

        // Detach historical payments first because gym_payments uses ON DELETE RESTRICT
        // on member_id and subscription_id, while preserving financial revenue records.
        const { data: subs, error: subsQueryError } = await context.client
            .from("member_subscriptions")
            .select("id")
            .eq("gym_id", context.gym.id)
            .eq("member_id", memberId);
        if (subsQueryError) throw subsQueryError;

        const subIds = (subs || []).map((sub) => sub.id).filter(Boolean);

        const { error: detachMemberPayErr } = await context.client
            .from("gym_payments")
            .update({ member_id: null, subscription_id: null })
            .eq("gym_id", context.gym.id)
            .eq("member_id", memberId);
        if (detachMemberPayErr) throw detachMemberPayErr;

        if (subIds.length) {
            const { error: detachSubPayErr } = await context.client
                .from("gym_payments")
                .update({ member_id: null, subscription_id: null })
                .eq("gym_id", context.gym.id)
                .in("subscription_id", subIds);
            if (detachSubPayErr) throw detachSubPayErr;
        }

        const { error: attendanceDelErr } = await context.client
            .from("gym_attendance")
            .delete()
            .eq("gym_id", context.gym.id)
            .eq("member_id", memberId);
        if (attendanceDelErr) throw attendanceDelErr;

        const { error: subsDelErr } = await context.client
            .from("member_subscriptions")
            .delete()
            .eq("gym_id", context.gym.id)
            .eq("member_id", memberId);
        if (subsDelErr) throw subsDelErr;

        let deletedOk = false;
        const { data: deletedRows, error } = await context.client
            .from("members")
            .delete()
            .eq("gym_id", context.gym.id)
            .eq("id", memberId)
            .select("id");

        if (!error && deletedRows && deletedRows.length) {
            deletedOk = true;
        } else if (role === "reception") {
            // Pre-migration fallback when 010_reception_delete_and_notifications.sql hasn't been applied yet
            const prevNotes = String(targetMember?.notes || "").replace(ARCHIVED_MEMBER_PREFIX, "").trim();
            const archivedNotes = prevNotes ? `${ARCHIVED_MEMBER_PREFIX} ${prevNotes}` : ARCHIVED_MEMBER_PREFIX;
            const { data: archivedRows, error: archiveErr } = await context.client
                .from("members")
                .update({ status: "inactive", notes: archivedNotes })
                .eq("gym_id", context.gym.id)
                .eq("id", memberId)
                .select("id");
            if (archiveErr) throw archiveErr;
            if (archivedRows && archivedRows.length) deletedOk = true;
        } else if (error) {
            throw error;
        }

        if (!deletedOk) {
            throw new Error(isAr ? "لم يتم العثور على العضو أو لا تملك صلاحية حذفه." : "Member was not found or you do not have permission to delete them.");
        }

        if (role !== "owner") {
            await createStaffNotification(context, {
                actionType: "member_deleted",
                targetName: targetLabel,
                titleAr: "حذف عضو",
                titleEn: "Member deleted",
                messageAr: `الموظف ${actorName} (${actorCode}) قام بحذف العضو ${targetLabel}`,
                messageEn: `Staff ${actorName} (${actorCode}) deleted member ${targetLabel}`
            });
        }
    }

    async function loadOperationalData() {
        const context = await getContext();
        const gymId = context.gym.id;
        const tables = ["gym_plans", "member_subscriptions", "gym_payments", "gym_attendance", "gym_expenses", "gym_leads", "gym_withdrawals"];
        const tableRequiredPerms = {
            gym_plans: null,
            member_subscriptions: ["Members", "Subscriptions", "Payments", "Check-in", "Attendance", "Renewals", "Reports", "My classes", "Classes & trainers"],
            gym_payments: ["Payments", "Subscriptions", "Renewals", "Reports", "Members"],
            gym_attendance: ["Check-in", "Attendance", "Members", "My classes", "Classes & trainers", "Reports"],
            gym_expenses: ["Expenses", "Salaries", "Reports"],
            gym_leads: ["Leads", "Members", "Reports"],
            gym_withdrawals: ["Withdrawals", "Reports"]
        };
        const results = await Promise.all(tables.map((table) => {
            const reqPerms = tableRequiredPerms[table];
            if (reqPerms && !hasMembershipPermission(context.membership, reqPerms)) {
                return Promise.resolve({ data: [], error: null });
            }
            let query = context.client.from(table).select("*").eq("gym_id", gymId);
            if (table !== "gym_plans" && context.branch) query = query.eq("branch_id", context.branch.id);
            return query.order("created_at", { ascending: false }).then((res) => {
                if (res.error && (res.error.code === "42501" || /permission denied|row-level security/i.test(String(res.error.message || "")))) {
                    return { data: [], error: null };
                }
                return res;
            });
        }));
        const failed = results.find((result) => result.error);
        if (failed) throw failed.error;
        const cleanPlans = (results[0].data || []).filter((plan) => plan.name !== STAFF_ACL_PLAN_NAME);
        const cleanLeads = (results[5].data || []).filter((lead) => lead.source !== NOTIF_LEAD_SOURCE);
        return { context, plans: cleanPlans, subscriptions: results[1].data || [], payments: results[2].data || [], attendance: results[3].data || [], expenses: results[4].data || [], leads: cleanLeads, withdrawals: results[6].data || [] };
    }

    const LOCAL_CHECKOUT_STORAGE_KEY = "gymos_checked_out_attendance_ids_v1";
    let checkedOutColumnSupported = null;

    function getLocalCheckoutMap() {
        try {
            const raw = JSON.parse(localStorage.getItem(LOCAL_CHECKOUT_STORAGE_KEY) || "{}");
            return raw && typeof raw === "object" ? raw : {};
        } catch (_err) {
            return {};
        }
    }

    function rememberLocalCheckout(attendanceId, isoTs) {
        if (!attendanceId) return;
        try {
            const map = getLocalCheckoutMap();
            map[attendanceId] = isoTs || new Date().toISOString();
            const entries = Object.entries(map);
            if (entries.length > 400) {
                const trimmed = Object.fromEntries(entries.slice(-300));
                localStorage.setItem(LOCAL_CHECKOUT_STORAGE_KEY, JSON.stringify(trimmed));
            } else {
                localStorage.setItem(LOCAL_CHECKOUT_STORAGE_KEY, JSON.stringify(map));
            }
        } catch (_err) {
            // Ignore storage quota errors
        }
    }

    function getSessionDurationMs() {
        return Number(window.GYMOS_SESSION_CONFIG?.durationMs) || 120 * 60 * 1000;
    }

    function isAttendanceActive(row, nowMs = Date.now()) {
        if (!row) return false;
        if (row.checked_out_at) return false;
        const localMap = getLocalCheckoutMap();
        if (row.id && localMap[row.id]) return false;
        const startMs = new Date(row.checked_in_at || 0).getTime();
        if (Number.isNaN(startMs) || startMs <= 0) return false;
        return nowMs < startMs + getSessionDurationMs();
    }

    async function checkIn(memberId, options = {}) {
        const context = await getContext();
        if (!context.branch) throw new Error("Add an active branch before recording attendance.");
        const { data, error } = await context.client.from("gym_attendance").insert({ gym_id: context.gym.id, branch_id: context.branch.id, member_id: memberId, method: options.method === "QR" ? "qr" : "manual", is_exception: Boolean(options.isException), exception_reason: options.reason || "", exception_note: options.note || "" }).select().single();
        if (error) throw error;
        const { role, actorName, actorCode } = getActorDisplay(context);
        if (role !== "owner" && options.isException) {
            const { data: targetMember } = await context.client
                .from("members")
                .select("full_name, member_code")
                .eq("gym_id", context.gym.id)
                .eq("id", memberId)
                .maybeSingle();
            const targetLabel = targetMember ? `${targetMember.full_name} (${targetMember.member_code})` : String(memberId);
            await createStaffNotification(context, {
                actionType: "exception_checkin",
                targetName: targetLabel,
                titleAr: "تسجيل حضور استثنائي",
                titleEn: "Exception check-in",
                messageAr: `الموظف ${actorName} (${actorCode}) سجّل دخولًا استثنائيًا للعضو ${targetLabel}`,
                messageEn: `Staff ${actorName} (${actorCode}) logged an exception check-in for ${targetLabel}`
            });
        }
        return data;
    }

    async function checkOut(attendanceId, options = {}) {
        if (!attendanceId) return false;
        const nowIso = new Date().toISOString();
        rememberLocalCheckout(attendanceId, nowIso);
        const context = await getContext();
        if (checkedOutColumnSupported !== false) {
            const { error } = await context.client
                .from("gym_attendance")
                .update({ checked_out_at: nowIso })
                .eq("id", attendanceId)
                .eq("gym_id", context.gym.id);
            if (!error) {
                checkedOutColumnSupported = true;
                return true;
            }
            if (error.code === "42703" || error.code === "PGRST204" || /checked_out_at/i.test(String(error.message || ""))) {
                checkedOutColumnSupported = false;
            } else {
                throw error;
            }
        }
        if (!options.preserveHistory) {
            const { error: delError } = await context.client
                .from("gym_attendance")
                .delete()
                .eq("id", attendanceId)
                .eq("gym_id", context.gym.id);
            if (delError) throw delError;
        }
        return true;
    }

    async function addPayment(values) {
        const context = await getContext();
        if (!context.branch) throw new Error("Add an active branch before recording payments.");
        const { data, error } = await context.client.from("gym_payments").insert({ gym_id: context.gym.id, branch_id: context.branch.id, member_id: values.memberId || null, subscription_id: values.subscriptionId || null, amount: Number(values.amount), method: values.method || "cash", status: values.status || "paid", note: values.note || "" }).select().single();
        if (error) throw error;
        return data;
    }

    async function addExpense(values) {
        const context = await getContext();
        if (!context.branch) throw new Error("Add an active branch before recording expenses.");
        const { data, error } = await context.client.from("gym_expenses").insert({ gym_id: context.gym.id, branch_id: context.branch.id, category: values.category, description: values.description || "", paid_by: values.paidBy || context.gym.manager_name || context.user.email || "", staff_name: values.staffName || "", staff_role: values.staffRole || "", period_label: values.periodLabel || "", amount: Number(values.amount), spent_on: values.spentOn || localDateIso(), method: values.method || "cash" }).select().single();
        if (error) throw error;
        return data;
    }

    async function addWithdrawal(values) {
        const context = await getContext();
        if (!context.branch) throw new Error("Add an active branch before recording withdrawals.");
        const { data, error } = await context.client.from("gym_withdrawals").insert({ gym_id: context.gym.id, branch_id: context.branch.id, withdrawn_by: values.by, reason: values.reason || "", approved_by: values.approvedBy || "", amount: Number(values.amount), withdrawn_on: values.withdrawnOn || localDateIso() }).select().single();
        if (error) throw error;
        return data;
    }

    async function addLead(values) {
        const context = await getContext();
        if (!context.branch) throw new Error("Add an active branch before saving leads.");
        const { data, error } = await context.client.from("gym_leads").insert({ gym_id: context.gym.id, branch_id: context.branch.id, full_name: String(values.name || "").trim(), phone: String(values.phone || "").trim(), source: values.source || "", status: "new", notes: [values.note, values.plan ? `Plan interest: ${values.plan}` : "", values.followup ? `Follow up: ${values.followup}` : ""].filter(Boolean).join("\n") }).select().single();
        if (error) throw error;
        return data;
    }

    function durationInDays(label) {
        const match = String(label || "1 month").match(/(\d+)/);
        const count = Number(match?.[1] || 1);
        const unit = String(label || "").toLowerCase();
        return count * (unit.includes("year") ? 365 : unit.includes("week") ? 7 : 30);
    }

    async function savePlan(values) {
        const context = await getContext();
        assertNotTrainer(context, "غير مصرح للمدرب بإدارة باقات اشتراك الجيم.", "Trainers cannot manage core gym plans.");
        const payload = { gym_id: context.gym.id, name: String(values.name || "").trim(), duration_days: durationInDays(values.duration), price: Number(values.price), freeze_days: Number(values.freezeDays || 0), note: values.note || "", is_active: values.status !== "Hidden" };
        const query = values.id && !String(values.id).startsWith("PL-")
            ? context.client.from("gym_plans").update(payload).eq("id", values.id).eq("gym_id", context.gym.id)
            : context.client.from("gym_plans").insert(payload);
        const { data, error } = await query.select().single();
        if (error) throw error;
        const months = Math.max(1, Math.round(data.duration_days / 30));
        return { id: data.id, name: data.name, duration: months === 1 ? "1 month" : `${months} months`, price: Number(data.price), freezeDays: Number(data.freeze_days || 0), note: data.note || "", activeMembers: 0, status: data.is_active ? "Active" : "Hidden" };
    }

    async function sellSubscription(values) {
        const context = await getContext();
        assertNotTrainer(context, "غير مصرح للمدرب بإضافة أو بيع باقات اشتراك الجيم الأساسية.", "Trainers cannot sell core gym subscriptions.");
        const input = String(values.member || "").split("·")[0].trim();
        const { data: exactMember, error: memberError } = await context.client.from("members").select("id, full_name, member_code").eq("gym_id", context.gym.id).eq("member_code", input).limit(1);
        if (memberError) throw memberError;
        let member = exactMember?.[0];
        if (!member) {
            const { data: byName, error } = await context.client.from("members").select("id, full_name, member_code").eq("gym_id", context.gym.id).eq("full_name", input).limit(2);
            if (error) throw error;
            if ((byName || []).length > 1) throw new Error("More than one member has that name. Enter the member ID instead.");
            member = byName?.[0];
        }
        if (!member) throw new Error("Member not found. Enter the exact member name or member ID.");
        const { data: plans, error: planError } = await context.client.from("gym_plans").select("id").eq("gym_id", context.gym.id).eq("name", values.plan).eq("is_active", true).limit(1);
        if (planError) throw planError;
        if (!plans?.[0]) throw new Error("The selected plan is no longer available.");
        const { data, error } = await context.client.rpc("record_gym_subscription_sale", { p_member_id: member.id, p_plan_id: plans[0].id, p_amount: Number(values.amount), p_method: values.method || "cash" });
        if (error) throw error;
        return data;
    }

    async function recordExistingSubscriptionPayment(values) {
        const context = await getContext();
        assertNotTrainer(context, "غير مصرح للمدرب بتحصيل دفعات اشتراكات الجيم الأساسية.", "Trainers cannot collect core gym subscription payments.");
        const { data, error } = await context.client.rpc("record_existing_subscription_payment", {
            p_subscription_id: values.subscriptionId,
            p_amount: Number(values.amount),
            p_method: values.method || "cash",
            p_note: String(values.note || "").trim()
        });
        if (error) throw error;
        return data;
    }

    async function deleteCurrentGymAccount() {
        const context = await getContext();
        if (context.membership.role !== "owner" || context.gym.created_by !== context.user.id) {
            throw new Error("Only the gym owner can permanently delete this account.");
        }
        const { data, error } = await context.client.rpc("delete_current_gym_account");
        if (error) throw error;
        return data;
    }

    async function updateSubscriptionStatus(subscriptionId, status) {
        const context = await getContext();
        assertNotTrainer(context, "غير مصرح للمدرب بتجميد أو إلغاء أو تعديل الاشتراك الأساسي.", "Trainers cannot freeze, cancel, or modify core gym subscriptions.");
        if (!["active", "frozen", "cancelled"].includes(status)) throw new Error("Unsupported subscription status.");
        const { data, error } = await context.client.from("member_subscriptions").update({ status }).eq("id", subscriptionId).eq("gym_id", context.gym.id).select().single();
        if (error) throw error;
        const { role, actorName, actorCode } = getActorDisplay(context);
        if (role !== "owner" && data?.member_id) {
            const { data: targetMember } = await context.client
                .from("members")
                .select("full_name, member_code")
                .eq("gym_id", context.gym.id)
                .eq("id", data.member_id)
                .maybeSingle();
            const targetLabel = targetMember ? `${targetMember.full_name} (${targetMember.member_code})` : String(data.member_id);
            const actionLabelMapAr = { frozen: "تجميد اشتراك", active: "فك تجميد اشتراك", cancelled: "إلغاء اشتراك" };
            const actionLabelMapEn = { frozen: "froze subscription for", active: "unfroze subscription for", cancelled: "cancelled subscription for" };
            await createStaffNotification(context, {
                actionType: `subscription_${status}`,
                targetName: targetLabel,
                titleAr: actionLabelMapAr[status] || "تحديث اشتراك",
                titleEn: status === "frozen" ? "Subscription frozen" : status === "cancelled" ? "Subscription cancelled" : "Subscription reactivated",
                messageAr: `الموظف ${actorName} (${actorCode}) قام بـ${actionLabelMapAr[status] || "تحديث اشتراك"} العضو ${targetLabel}`,
                messageEn: `Staff ${actorName} (${actorCode}) ${actionLabelMapEn[status] || "updated subscription for"} ${targetLabel}`
            });
        }
        return data;
    }

    function isMissingPtTableError(error) {
        const msg = String(error?.message || "");
        return error?.code === "42P01" || error?.code === "PGRST205" || error?.code === "42883" || error?.code === "PGRST202" || /pt_packages|member_pt_packages|pt_sessions|buy_member_pt_package|complete_pt_session|schema cache|does not exist/i.test(msg);
    }

    function mapPtPackageRow(row) {
        return {
            id: row.id,
            name: row.name,
            sessions: Number(row.sessions_count || 1),
            price: Number(row.price || 0),
            commissionType: row.commission_type || "percent",
            commissionValue: Number(row.commission_value || 0),
            note: row.note || "",
            status: row.is_active === false ? "Hidden" : "Active"
        };
    }

    function mapMemberPtPackageRow(row) {
        return {
            id: row.id,
            memberId: row.member_id,
            ptPlanId: row.pt_package_id,
            planName: row.plan_name || "PT Package",
            trainerId: row.trainer_membership_id || row.trainer_staff_code || "",
            trainerStaffCode: row.trainer_staff_code || "",
            trainerName: row.trainer_name || "Trainer",
            sessionsTotal: Number(row.sessions_total || 0),
            sessionsRemaining: Number(row.sessions_remaining || 0),
            price: Number(row.price || 0),
            paidAmount: Number(row.paid_amount ?? row.price ?? 0),
            commissionType: row.commission_type || "percent",
            commissionValue: Number(row.commission_value || 0),
            paymentMethod: row.payment_method || "cash",
            status: row.status || "active",
            purchasedAt: row.created_at || new Date().toISOString()
        };
    }

    function mapPtSessionRow(row) {
        const startedMs = new Date(row.started_at || row.created_at || Date.now()).getTime();
        const expiresMs = new Date(row.expires_at || (startedMs + 120 * 60 * 1000)).getTime();
        const memberObj = row.members || row.member || null;
        return {
            id: row.id,
            memberId: row.member_id,
            memberDbId: row.member_id,
            memberCode: row.member_code || memberObj?.member_code || "",
            memberName: row.member_name || memberObj?.full_name || "Member",
            ptPackageRecordId: row.member_pt_package_id,
            planName: row.plan_name || "PT Package",
            trainerId: row.trainer_membership_id || row.trainer_staff_code || "",
            trainerName: row.trainer_name || "Trainer",
            sessionsRemainingAtStart: Number(row.sessions_remaining_at_start || 0),
            commissionAmount: Number(row.commission_amount || 0),
            startedAtMs: startedMs,
            expiresAtMs: expiresMs,
            startedAt: row.started_at,
            expiresAt: row.expires_at,
            completedAt: row.completed_at,
            month: String(row.completed_at || row.started_at || "").slice(0, 7),
            mode: row.completion_mode || "manual",
            status: row.status || "active"
        };
    }

    async function loadPtPackages() {
        const context = await getContext();
        const { data, error } = await context.client
            .from("pt_packages")
            .select("*")
            .eq("gym_id", context.gym.id)
            .order("created_at", { ascending: true });
        if (error) {
            if (isMissingPtTableError(error)) {
                return window.GYM_PT_STORE ? window.GYM_PT_STORE.getPtPlans() : [];
            }
            throw error;
        }
        const mapped = (data || []).map(mapPtPackageRow);
        if (window.GYM_PT_STORE && mapped.length) {
            window.GYM_PT_STORE.savePtPlans(mapped);
        }
        return mapped;
    }

    async function savePtPackage(values) {
        const context = await getContext();
        assertNotTrainer(context, "غير مصرح للمدرب بإنشاء أو تعديل باقات التدريب الشخصي.", "Trainers cannot create or modify PT packages.");
        const payload = {
            gym_id: context.gym.id,
            name: String(values.name || "").trim(),
            sessions_count: Math.max(1, Math.round(Number(values.sessions || 1))),
            price: Math.max(0, Number(values.price || 0)),
            commission_type: ["percent", "fixed_session", "fixed_package"].includes(values.commissionType) ? values.commissionType : "percent",
            commission_value: Math.max(0, Number(values.commissionValue || 0)),
            note: String(values.note || "").trim(),
            is_active: values.status !== "Hidden",
            updated_at: new Date().toISOString()
        };
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(values.id || ""));
        const query = isUuid
            ? context.client.from("pt_packages").update(payload).eq("id", values.id).eq("gym_id", context.gym.id)
            : context.client.from("pt_packages").insert(payload);
        const { data, error } = await query.select().single();
        if (error) {
            if (isMissingPtTableError(error)) {
                return {
                    id: values.id || ("PT-" + Date.now().toString(36).toUpperCase()),
                    name: payload.name,
                    sessions: payload.sessions_count,
                    price: payload.price,
                    commissionType: payload.commission_type,
                    commissionValue: payload.commission_value,
                    note: payload.note,
                    status: payload.is_active ? "Active" : "Hidden"
                };
            }
            throw error;
        }
        return mapPtPackageRow(data);
    }

    async function loadMemberPtPackages(optionsOrId = {}) {
        const options = typeof optionsOrId === "string"
            ? { memberDbId: optionsOrId, memberCode: optionsOrId }
            : (optionsOrId || {});
        const context = await getContext();
        let query = context.client
            .from("member_pt_packages")
            .select("*")
            .eq("gym_id", context.gym.id)
            .order("created_at", { ascending: false });
        if (context.branch?.id) query = query.eq("branch_id", context.branch.id);
        if (options.memberDbId) query = query.eq("member_id", options.memberDbId);
        if (isTrainerMembership(context.membership)) {
            query = query.eq("trainer_membership_id", context.membership.id);
        }
        const { data, error } = await query;
        if (error) {
            if (isMissingPtTableError(error)) {
                return window.GYM_PT_STORE && (options.memberCode || options.memberDbId)
                    ? window.GYM_PT_STORE.getMemberPtPackages(options.memberCode || options.memberDbId)
                    : [];
            }
            throw error;
        }
        return (data || []).map(mapMemberPtPackageRow);
    }

    async function buyMemberPtPackage(values) {
        const context = await getContext();
        const memberDbId = values.memberDbId || values.memberId;
        const ptPackageId = values.ptPackageId || values.ptPlanId || values.ptPlan?.id;
        const trainerMembershipId = isTrainerMembership(context.membership)
            ? context.membership.id
            : (values.trainerMembershipId || values.trainerId || context.membership.id);
        const amount = values.amount !== undefined ? Number(values.amount) : (values.amountPaid !== undefined ? Number(values.amountPaid) : null);
        const method = values.method || values.paymentMethod || "cash";

        const { data, error } = await context.client.rpc("buy_member_pt_package", {
            p_member_id: memberDbId,
            p_pt_package_id: ptPackageId,
            p_trainer_membership_id: trainerMembershipId,
            p_amount: amount,
            p_method: method
        });
        if (error) {
            if (isMissingPtTableError(error) && window.GYM_PT_STORE) {
                return window.GYM_PT_STORE.buyPtPackage({
                    memberId: memberDbId,
                    ptPlanId: ptPackageId,
                    trainerId: values.trainerId || trainerMembershipId,
                    trainerName: values.trainerName,
                    amountPaid: amount ?? values.ptPlan?.price ?? 0,
                    paymentMethod: method
                });
            }
            throw error;
        }
        return { ok: true, record: data };
    }

    async function loadActivePtSessions(options = {}) {
        const context = await getContext();
        let query = context.client
            .from("pt_sessions")
            .select("*, members(member_code, full_name)")
            .eq("gym_id", context.gym.id)
            .eq("status", "active")
            .order("started_at", { ascending: false });
        if (context.branch?.id) query = query.eq("branch_id", context.branch.id);
        if (options.trainerMembershipId) {
            query = query.eq("trainer_membership_id", options.trainerMembershipId);
        } else if (isTrainerMembership(context.membership)) {
            query = query.eq("trainer_membership_id", context.membership.id);
        }
        const { data, error } = await query;
        if (error) {
            if (isMissingPtTableError(error)) {
                return window.GYM_PT_STORE ? window.GYM_PT_STORE.getActiveSessions() : [];
            }
            throw error;
        }
        return (data || []).map(mapPtSessionRow);
    }

    async function startMemberPtSession(values) {
        const context = await getContext();
        if (!context.branch) throw new Error("Add an active branch before starting a PT session.");
        const memberObj = values.member || null;
        const pkgObj = values.ptPackage || null;
        const memberDbId = values.memberDbId || memberObj?.dbId || values.memberId;
        const memberCode = values.memberCode || memberObj?.id || "";
        const memberName = values.memberName || memberObj?.name || "Member";
        const ptPackageRecordId = values.ptPackageRecordId || pkgObj?.id;
        const planName = values.planName || pkgObj?.planName || "PT Package";
        const sessionsRemaining = Number(values.sessionsRemaining ?? pkgObj?.sessionsRemaining ?? 0);

        const startedAt = new Date();
        const expiresAt = new Date(startedAt.getTime() + 120 * 60 * 1000);
        const trainerMembershipId = isTrainerMembership(context.membership)
            ? context.membership.id
            : (values.trainerMembershipId || context.membership.id);
        const trainerName = isTrainerMembership(context.membership)
            ? (context.membership.staff_name || context.user?.email || "Trainer")
            : (values.trainerName || context.membership.staff_name || "Trainer");

        const { data: existingActive, error: existingErr } = await context.client
            .from("pt_sessions")
            .select("id")
            .eq("gym_id", context.gym.id)
            .eq("member_id", memberDbId)
            .eq("trainer_membership_id", trainerMembershipId)
            .eq("status", "active")
            .limit(1);
        if (!existingErr && existingActive && existingActive.length) {
            return { ok: false, errorCode: "already_active" };
        }

        const { data, error } = await context.client
            .from("pt_sessions")
            .insert({
                gym_id: context.gym.id,
                branch_id: context.branch.id,
                member_id: memberDbId,
                member_pt_package_id: ptPackageRecordId,
                trainer_membership_id: trainerMembershipId,
                trainer_staff_code: values.trainerStaffCode || context.membership.staff_code || "",
                trainer_name: trainerName,
                plan_name: planName,
                sessions_remaining_at_start: sessionsRemaining,
                started_at: startedAt.toISOString(),
                expires_at: expiresAt.toISOString(),
                status: "active"
            })
            .select("*, members(member_code, full_name)")
            .single();
        if (error) {
            if (isMissingPtTableError(error) && window.GYM_PT_STORE) {
                return window.GYM_PT_STORE.startSession({
                    member: memberObj,
                    memberId: memberCode || memberDbId,
                    trainerId: values.trainerId,
                    trainerName
                });
            }
            throw error;
        }
        const mapped = mapPtSessionRow(data);
        if (!mapped.memberCode) mapped.memberCode = memberCode;
        if (!mapped.memberName || mapped.memberName === "Member") mapped.memberName = memberName;
        return { ok: true, session: mapped };
    }

    async function completeMemberPtSession(sessionId, mode = "manual") {
        const context = await getContext();
        const { data, error } = await context.client.rpc("complete_pt_session", {
            p_session_id: sessionId,
            p_mode: mode === "auto_timeout" ? "auto_timeout" : "manual"
        });
        if (error) {
            if (isMissingPtTableError(error) && window.GYM_PT_STORE) {
                return window.GYM_PT_STORE.completeSession(sessionId, mode);
            }
            throw error;
        }
        return {
            ok: true,
            ptRemaining: Number(data?.sessions_remaining ?? 0),
            entry: {
                id: data?.id || sessionId,
                commissionAmount: Number(data?.commission_amount ?? 0),
                mode: data?.completion_mode || mode,
                memberName: ""
            }
        };
    }

    async function loadPtSessionsLog() {
        const context = await getContext();
        let query = context.client
            .from("pt_sessions")
            .select("*, members(member_code, full_name)")
            .eq("gym_id", context.gym.id)
            .eq("status", "completed")
            .order("completed_at", { ascending: false });
        if (context.branch?.id) query = query.eq("branch_id", context.branch.id);
        if (isTrainerMembership(context.membership)) {
            query = query.eq("trainer_membership_id", context.membership.id);
        }
        const { data, error } = await query;
        if (error) {
            if (isMissingPtTableError(error)) {
                return window.GYM_PT_STORE ? window.GYM_PT_STORE.getSessionsLog() : [];
            }
            throw error;
        }
        return (data || []).map(mapPtSessionRow);
    }

    function isMissingStaffAttendanceTableError(error) {
        const msg = String(error?.message || "");
        return error?.code === "42P01" || error?.code === "PGRST205" || /staff_attendance/i.test(msg);
    }

    function mapStaffShiftRow(row) {
        const startedAtMs = row.started_at ? new Date(row.started_at).getTime() : Date.now();
        const endsAtMs = row.expected_end_at ? new Date(row.expected_end_at).getTime() : startedAtMs + normalizeShiftHoursValue(row.shift_hours) * 3600 * 1000;
        return {
            id: row.id,
            dbId: row.id,
            staffId: row.staff_code || row.membership_id || row.user_id,
            staffName: row.staff_name || row.staff_code || "Staff",
            jobTitle: row.job_title || "Staff",
            shiftHours: normalizeShiftHoursValue(row.shift_hours),
            startedAt: row.started_at,
            startedAtMs,
            endsAt: row.expected_end_at,
            endsAtMs,
            endedAt: row.ended_at || null,
            endedAtMs: row.ended_at ? new Date(row.ended_at).getTime() : null,
            status: row.status === "completed" ? "completed" : "active"
        };
    }

    async function loadStaffAttendance() {
        const context = await getContext();
        if (staffAttendanceTableSupported === false) {
            return { context, shifts: window.GYM_STAFF_SHIFT_STORE ? window.GYM_STAFF_SHIFT_STORE.getAllShiftsCombined() : [] };
        }
        const { data, error } = await context.client
            .from("staff_attendance")
            .select("*")
            .eq("gym_id", context.gym.id)
            .order("started_at", { ascending: false })
            .limit(150);
        if (error) {
            if (isMissingStaffAttendanceTableError(error)) {
                staffAttendanceTableSupported = false;
                return { context, shifts: window.GYM_STAFF_SHIFT_STORE ? window.GYM_STAFF_SHIFT_STORE.getAllShiftsCombined() : [] };
            }
            throw error;
        }
        staffAttendanceTableSupported = true;
        return { context, shifts: (data || []).map(mapStaffShiftRow) };
    }

    async function startStaffShift(shift) {
        const context = await getContext();
        const { actorName, actorCode, role } = getActorDisplay(context);
        const shiftHours = normalizeShiftHoursValue(shift?.shiftHours ?? context.membership?.shiftHours);
        const startedIso = shift?.startedAt || new Date().toISOString();
        const expectedEndIso = shift?.endsAt || new Date(Date.now() + Math.round(shiftHours * 3600 * 1000)).toISOString();

        if (role !== "owner") {
            const hrsTextAr = window.GYM_STAFF_SHIFT_STORE ? window.GYM_STAFF_SHIFT_STORE.formatHoursLabel(shiftHours, true) : `${shiftHours} ساعة`;
            const hrsTextEn = window.GYM_STAFF_SHIFT_STORE ? window.GYM_STAFF_SHIFT_STORE.formatHoursLabel(shiftHours, false) : `${shiftHours} hrs`;
            await createStaffNotification(context, {
                actionType: "staff_shift_start",
                targetName: actorName,
                titleAr: "بدء وردية عمل موظف",
                titleEn: "Staff shift started",
                messageAr: `بدأ الموظف ${actorName} (${actorCode}) العمل · ${hrsTextAr}.`,
                messageEn: `Staff ${actorName} (${actorCode}) started work (${hrsTextEn}).`
            });
        }

        if (staffAttendanceTableSupported === false) return null;
        try {
            const { data, error } = await context.client
                .from("staff_attendance")
                .insert({
                    gym_id: context.gym.id,
                    branch_id: context.branch?.id || context.membership?.branch_id || null,
                    membership_id: context.membership?.id || null,
                    user_id: context.user.id,
                    staff_code: actorCode,
                    staff_name: actorName,
                    job_title: context.membership?.job_title || role,
                    shift_hours: shiftHours,
                    started_at: startedIso,
                    expected_end_at: expectedEndIso,
                    status: "active"
                })
                .select("*")
                .single();
            if (!error && data) {
                staffAttendanceTableSupported = true;
                return mapStaffShiftRow(data);
            }
            if (error && isMissingStaffAttendanceTableError(error)) {
                staffAttendanceTableSupported = false;
            }
        } catch (_ignored) {
            // Optional migration 015
        }
        return null;
    }

    async function endStaffShift(shift) {
        const context = await getContext();
        const { actorName, actorCode, role } = getActorDisplay(context);
        const shiftHours = normalizeShiftHoursValue(shift?.shiftHours ?? context.membership?.shiftHours);

        if (role !== "owner") {
            const hrsTextAr = window.GYM_STAFF_SHIFT_STORE ? window.GYM_STAFF_SHIFT_STORE.formatHoursLabel(shiftHours, true) : `${shiftHours} ساعة`;
            const hrsTextEn = window.GYM_STAFF_SHIFT_STORE ? window.GYM_STAFF_SHIFT_STORE.formatHoursLabel(shiftHours, false) : `${shiftHours} hrs`;
            await createStaffNotification(context, {
                actionType: "staff_shift_end",
                targetName: actorName,
                titleAr: "إنهاء وردية عمل موظف",
                titleEn: "Staff shift completed",
                messageAr: `أنهى الموظف ${actorName} (${actorCode}) وردية العمل بنجاح (${hrsTextAr}).`,
                messageEn: `Staff ${actorName} (${actorCode}) completed their work shift (${hrsTextEn}).`
            });
        }

        if (staffAttendanceTableSupported === false) return null;
        try {
            const endedIso = shift?.endedAt || new Date().toISOString();
            let query = context.client
                .from("staff_attendance")
                .update({ status: "completed", ended_at: endedIso })
                .eq("gym_id", context.gym.id)
                .eq("user_id", context.user.id)
                .eq("status", "active");
            if (shift?.dbId) {
                query = query.eq("id", shift.dbId);
            }
            const { data, error } = await query.select("*");
            if (!error) {
                staffAttendanceTableSupported = true;
                return Array.isArray(data) && data[0] ? mapStaffShiftRow(data[0]) : null;
            }
            if (isMissingStaffAttendanceTableError(error)) {
                staffAttendanceTableSupported = false;
            }
        } catch (_ignored) {
            // Optional migration 015
        }
        return null;
    }

    const methods = { getContext, loadMembers, loadGymMemberships, addStaffMember, updateStaffMembership, removeStaffMembership, createBranch, updateBranch, addMember, addLead, updateGym, updateMember, deleteMember, loadOperationalData, loadNotifications, markNotificationRead, markAllNotificationsRead, checkIn, checkOut, isAttendanceActive, addPayment, addExpense, addWithdrawal, savePlan, sellSubscription, recordExistingSubscriptionPayment, deleteCurrentGymAccount, updateSubscriptionStatus, loadPtPackages, savePtPackage, loadMemberPtPackages, buyMemberPtPackage, loadActivePtSessions, startMemberPtSession, completeMemberPtSession, loadPtSessionsLog, loadStaffAttendance, startStaffShift, endStaffShift, formatDate };
    const trackedMethods = {};
    Object.entries(methods).forEach(([name, method]) => {
        if (name === "formatDate" || name === "isAttendanceActive") {
            trackedMethods[name] = method;
            return;
        }
        trackedMethods[name] = (...args) => {
            document.dispatchEvent(new CustomEvent("gym:live-load-start"));
            return Promise.resolve().then(() => method(...args)).then(
                (result) => {
                    document.dispatchEvent(new CustomEvent("gym:live-load-end"));
                    return result;
                },
                (error) => {
                    document.dispatchEvent(new CustomEvent("gym:live-load-end", { detail: { error: true } }));
                    throw error;
                }
            );
        };
    });
    window.GYMOS_LIVE_DATA = Object.freeze(trackedMethods);
})();
