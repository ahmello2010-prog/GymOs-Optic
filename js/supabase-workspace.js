/* Helpers for creating an owner's first GymOS workspace through the RLS-protected API. */
(function initializeGymOsWorkspaceHelpers() {
    function makeGymCode(gymName) {
        const normalized = String(gymName || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "");
        const prefix = (normalized.slice(0, 2) || "GY").padEnd(2, "Y");
        const random = new Uint8Array(2);
        if (window.crypto?.getRandomValues) window.crypto.getRandomValues(random);
        else {
            random[0] = Math.floor(Math.random() * 256);
            random[1] = Math.floor(Math.random() * 256);
        }
        return prefix + Array.from(random, (value) => String.fromCharCode(65 + (value % 26))).join("");
    }

    async function ensureOwnerWorkspace(user) {
        const client = window.GYMOS_SUPABASE_CLIENT;
        if (!client || !user?.id) return { ok: false, message: "Supabase session is not ready." };

        const { data: memberships, error: membershipError } = await client
            .from("gym_memberships")
            .select("gym_id, branch_id, role, staff_code")
            .eq("user_id", user.id)
            .limit(1);

        if (membershipError) return { ok: false, message: membershipError.message };
        if (memberships?.length) return { ok: true, membership: memberships[0] };

        const metadata = user.user_metadata || {};
        const gymName = String(metadata.gym_name || "").trim();
        if (!gymName) {
            return { ok: false, message: "No gym setup details were found for this account." };
        }

        const params = {
            p_name: gymName,
            p_manager_name: String(metadata.manager_name || "").trim(),
            p_phone: String(metadata.phone || "").trim(),
            p_contact_numbers: Array.isArray(metadata.contact_numbers) ? metadata.contact_numbers : [],
            p_branch_name: String(metadata.branch_name || "Main Branch"),
            p_branch_address: String(metadata.address || "").trim()
        };

        let lastError = null;
        for (let attempt = 0; attempt < 4; attempt += 1) {
            const { data, error } = await client.rpc("create_gym_workspace", {
                ...params,
                p_gym_code: makeGymCode(gymName)
            });
            if (!error) {
                return {
                    ok: true,
                    membership: {
                        gym_id: data.gym_id,
                        branch_id: data.branch_id,
                        role: "owner",
                        staff_code: null,
                        gym_code: data.gym_code
                    },
                    created: true
                };
            }
            lastError = error;
            if (error.code !== "23505") break;
        }

        return { ok: false, message: lastError?.message || "Could not create the gym workspace." };
    }

    window.GYMOS_WORKSPACE = Object.freeze({ ensureOwnerWorkspace });
})();
