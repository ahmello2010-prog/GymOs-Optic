/* Loads the public count of completed gym workspaces for the landing page. */
(function initializePlatformGymCount() {
    const countElement = document.getElementById("platformCountNumber");
    if (!countElement) return;

    // Keep the isolated demo's local count; it must never query production data.
    if (window.GYM_DEMO?.isDemoMode?.()) {
        countElement.setAttribute("aria-busy", "false");
        return;
    }

    let requestInProgress = false;

    async function refreshGymCount() {
        const client = window.GYMOS_SUPABASE_CLIENT;
        if (!client) {
            countElement.textContent = "—";
            countElement.setAttribute("aria-busy", "false");
            return;
        }
        if (requestInProgress || document.visibilityState === "hidden") return;

        requestInProgress = true;
        try {
            const { data, error } = await client.rpc("get_public_gym_count");
            if (error) throw error;

            const count = Number(data);
            if (!Number.isSafeInteger(count) || count < 0) {
                throw new Error("The public gym count returned an invalid value.");
            }

            countElement.textContent = new Intl.NumberFormat().format(count);
            countElement.setAttribute("aria-busy", "false");
        } catch (error) {
            // Do not present a fabricated zero when the live count cannot be read.
            countElement.textContent = "—";
            countElement.setAttribute("aria-busy", "false");
            console.warn("Could not load the live GymOS workspace count.", error);
        } finally {
            requestInProgress = false;
        }
    }

    refreshGymCount();
    window.addEventListener("focus", refreshGymCount);
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") refreshGymCount();
    });
    window.setInterval(refreshGymCount, 60_000);
})();
