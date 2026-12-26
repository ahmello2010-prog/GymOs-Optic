// Shared client-side checks for the workspace forms; database constraints remain authoritative.
(function initializeGymFormValidation() {
    const isArabic = () => document.documentElement.lang === "ar";

    function messageFor(field) {
        const ar = isArabic();
        const value = String(field.value ?? "");
        const trimmed = value.trim();
        const validity = field.validity;
        const missingRequiredValue = field.type === "checkbox" || field.type === "radio" ? !field.checked : !trimmed;
        if (field.required && (missingRequiredValue || validity?.valueMissing)) return ar ? "هذا الحقل مطلوب." : "This field is required.";
        if (!trimmed) return "";
        if (validity?.badInput) return ar ? "أدخل قيمة صحيحة." : "Enter a valid value.";
        if (field.type === "email" && validity?.typeMismatch) return ar ? "أدخل بريدًا إلكترونيًا صحيحًا." : "Enter a valid email address.";
        if (field.type === "number") {
            const number = Number(value);
            if (!Number.isFinite(number)) return ar ? "أدخل رقمًا صحيحًا." : "Enter a valid number.";
            if (field.min !== "" && number < Number(field.min)) return ar ? `القيمة يجب ألا تقل عن ${field.min}.` : `Value must be at least ${field.min}.`;
            if (field.max !== "" && number > Number(field.max)) return ar ? `القيمة يجب ألا تزيد عن ${field.max}.` : `Value must be no more than ${field.max}.`;
            if (field.step && field.step !== "any") {
                const step = Number(field.step);
                const base = field.min !== "" ? Number(field.min) : 0;
                if (step > 0 && Math.abs((number - base) / step - Math.round((number - base) / step)) > 1e-8) {
                    return ar ? "عدد المنازل العشرية غير صحيح." : "The number has an invalid number of decimal places.";
                }
            }
        }
        if (validity?.rangeUnderflow || validity?.rangeOverflow || validity?.stepMismatch || validity?.patternMismatch || validity?.typeMismatch) {
            return ar ? "القيمة المدخلة غير صالحة." : "The entered value is invalid.";
        }
        if (field.dataset.tripleName === "true") {
            const words = trimmed.split(/\s+/).filter(Boolean);
            if (words.length < 3 || words.some((w) => w.length < 2)) {
                return ar
                    ? "يرجى إدخال الاسم الثلاثي كاملًا (3 أسماء على الأقل)."
                    : "Please enter the full three-part name (at least 3 words).";
            }
        }
        if (field.maxLength >= 0 && value.length > field.maxLength) return ar ? `الحد الأقصى ${field.maxLength} حرفًا.` : `Use ${field.maxLength} characters or fewer.`;
        if (field.minLength > 0 && trimmed.length < field.minLength) return ar ? `أدخل ${field.minLength} أحرف على الأقل.` : `Enter at least ${field.minLength} characters.`;
        return "";
    }

    function showError(field, message) {
        field.dataset.gymValidationKey ||= `field-${Math.random().toString(36).slice(2)}`;
        let error = field.closest("form")?.querySelector(`.gym-field-error[data-for="${field.dataset.gymValidationKey}"]`);
        if (!error) {
            error = document.createElement("small");
            error.className = "gym-field-error";
            error.dataset.for = field.dataset.gymValidationKey;
            const host = field.closest(".form-group") || field.parentElement;
            host?.appendChild(error);
        }
        error.textContent = message;
        error.hidden = !message;
        field.setAttribute("aria-invalid", message ? "true" : "false");
        if (message) field.setAttribute("aria-describedby", error.id || (error.id = `gym-error-${Math.random().toString(36).slice(2)}`));
        else field.removeAttribute("aria-describedby");
    }

    function validateForm(form) {
        const fields = Array.from(form.elements).filter((field) => field && !field.disabled && /^(INPUT|SELECT|TEXTAREA)$/.test(field.tagName));
        const invalid = [];
        for (const field of fields) {
            if (["submit", "button", "reset", "hidden"].includes(field.type)) continue;
            const message = messageFor(field);
            showError(field, message);
            if (message) invalid.push(field);
        }
        return invalid;
    }

    document.addEventListener("submit", (event) => {
        const form = event.target;
        if (!(form instanceof HTMLFormElement)) return;
        const invalid = validateForm(form);
        if (invalid.length) {
            event.preventDefault();
            invalid[0].focus({ preventScroll: false });
        }
    }, true);

    document.addEventListener("invalid", (event) => {
        if (event.target instanceof HTMLElement) showError(event.target, messageFor(event.target));
    }, true);

    const clearIfValid = (event) => {
        const field = event.target;
        if (!(field instanceof HTMLElement) || !field.matches("input,select,textarea")) return;
        const message = messageFor(field);
        if (!message) showError(field, "");
    };
    document.addEventListener("input", clearIfValid, true);
    document.addEventListener("change", clearIfValid, true);

    const style = document.createElement("style");
    style.textContent = `.gym-field-error { display:block; margin-top:5px; color:var(--red-text,#b42318); font-size:12px; line-height:1.45; } [aria-invalid="true"] { border-color:var(--red-text,#b42318)!important; }`;
    document.head.appendChild(style);
})();
