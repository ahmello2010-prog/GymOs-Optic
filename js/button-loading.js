(() => {
    async function runWithButtonLoading(event, action) {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form || form.dataset.submitting === "true") return;

        const buttons = Array.from(form.querySelectorAll('button[type="submit"], input[type="submit"]'));
        const button = event.submitter || buttons[0];
        if (!button) return action();

        form.dataset.submitting = "true";
        buttons.forEach((item) => {
            item.dataset.previousDisabled = String(item.disabled);
            item.disabled = true;
        });

        const originalContent = button.innerHTML;
        const isArabic = window.GYM_I18N?.getLanguage() === "ar";
        const label = (isArabic ? button.dataset.loadingLabelAr : button.dataset.loadingLabelEn) || (isArabic ? "جارٍ التنفيذ..." : "Processing...");
        button.classList.add("is-loading");
        button.setAttribute("aria-busy", "true");
        button.innerHTML = `<span class="button-spinner" aria-hidden="true"></span><span>${label}</span>`;

        try {
            await new Promise((resolve) => requestAnimationFrame(resolve));
            return await action();
        } finally {
            button.classList.remove("is-loading");
            button.removeAttribute("aria-busy");
            if (form.dataset.keepSubmitLocked !== "true") {
                button.innerHTML = originalContent;
                buttons.forEach((item) => {
                    item.disabled = item.dataset.previousDisabled === "true";
                    delete item.dataset.previousDisabled;
                });
                delete form.dataset.submitting;
            } else {
                buttons.forEach((item) => delete item.dataset.previousDisabled);
            }
        }
    }

    async function runButtonActionWithLoading(button, action) {
        if (!button || button.dataset.submitting === "true") return;
        button.dataset.submitting = "true";
        button.dataset.previousDisabled = String(button.disabled);
        const originalContent = button.innerHTML;
        const isArabic = window.GYM_I18N?.getLanguage() === "ar";
        const label = (isArabic ? button.dataset.loadingLabelAr : button.dataset.loadingLabelEn) || (isArabic ? "جارٍ التنفيذ..." : "Processing...");
        button.disabled = true;
        button.classList.add("is-loading");
        button.setAttribute("aria-busy", "true");
        button.innerHTML = `<span class="button-spinner" aria-hidden="true"></span><span>${label}</span>`;
        try {
            await new Promise((resolve) => requestAnimationFrame(resolve));
            return await action();
        } finally {
            button.innerHTML = originalContent;
            button.classList.remove("is-loading");
            button.removeAttribute("aria-busy");
            button.disabled = button.dataset.previousDisabled === "true";
            delete button.dataset.previousDisabled;
            delete button.dataset.submitting;
        }
    }

    window.runWithButtonLoading = runWithButtonLoading;
    window.runButtonActionWithLoading = runButtonActionWithLoading;
})();
