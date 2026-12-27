/*
 * Creates the browser-side Supabase client for pages that opt into Supabase.
 * The only key used here must be the project's publishable key.
 */
(function initializeGymOsSupabase() {
    if (window.GYM_DEMO && window.GYM_DEMO.isDemoMode()) {
        window.GYMOS_SUPABASE_CLIENT = null;
        return;
    }

    const config = window.GYMOS_SUPABASE_CONFIG;
    const sdk = window.supabase;

    if (!config?.url || !config?.publishableKey) {
        console.error("GymOS Supabase config is missing its project URL or publishable key.");
        return;
    }

    if (!sdk || typeof sdk.createClient !== "function") {
        console.error("Supabase JS did not load. Check the internet connection and try again.");
        return;
    }

    window.GYMOS_SUPABASE_CLIENT = sdk.createClient(config.url, config.publishableKey);
})();
