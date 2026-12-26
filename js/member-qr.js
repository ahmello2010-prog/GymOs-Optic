/* ============================================================
   Optic GymOS — Member QR Code & Photo Artifacts Helper
   Uses server-side `qrcode` (/api/qr) with browser `qrcode.js` fallback.
   ============================================================ */
(function initializeMemberQrHelper() {
    "use strict";

    const LIVE_STORE_KEY = "gymos_member_qr_store_v1";
    const DEMO_STORE_KEY = "gymos_demo_member_qr_store_v1";
    const LOCAL_QRCODE_LIB_SRC = "../js/qrcode-browser.js";
    const QRCODE_JS_CDN = "https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js";

    let localQrCodePromise = null;
    let qrcodeJsPromise = null;

    function isDemo() {
        return Boolean(window.GYM_DEMO && window.GYM_DEMO.isDemoMode());
    }

    function getStoreKey() {
        return isDemo() ? DEMO_STORE_KEY : LIVE_STORE_KEY;
    }

    function readStore() {
        try {
            const raw = localStorage.getItem(getStoreKey());
            if (!raw) return {};
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === "object" ? parsed : {};
        } catch (_err) {
            return {};
        }
    }

    function writeStore(store) {
        try {
            localStorage.setItem(getStoreKey(), JSON.stringify(store));
        } catch (_err) {
            // Ignore storage quota errors
        }
    }

    function generateUuid() {
        if (window.crypto && typeof window.crypto.randomUUID === "function") {
            return window.crypto.randomUUID();
        }
        const bytes = new Uint8Array(16);
        if (window.crypto && typeof window.crypto.getRandomValues === "function") {
            window.crypto.getRandomValues(bytes);
        } else {
            for (let i = 0; i < 16; i += 1) bytes[i] = Math.floor(Math.random() * 256);
        }
        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }

    function compressPhotoFile(file, maxSize = 180) {
        return new Promise((resolve, reject) => {
            if (!file || !file.type || !file.type.startsWith("image/")) {
                reject(new Error("Invalid image file"));
                return;
            }
            const reader = new FileReader();
            reader.onerror = () => reject(new Error("Failed to read photo"));
            reader.onload = () => {
                const img = new Image();
                img.onerror = () => reject(new Error("Failed to decode photo"));
                img.onload = () => {
                    const canvas = document.createElement("canvas");
                    const scale = Math.min(1, maxSize / Math.max(img.width || 1, img.height || 1));
                    const w = Math.max(1, Math.round((img.width || maxSize) * scale));
                    const h = Math.max(1, Math.round((img.height || maxSize) * scale));
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext("2d");
                    if (!ctx) {
                        resolve(String(reader.result || ""));
                        return;
                    }
                    ctx.drawImage(img, 0, 0, w, h);
                    try {
                        resolve(canvas.toDataURL("image/jpeg", 0.82));
                    } catch (_err) {
                        resolve(String(reader.result || ""));
                    }
                };
                img.src = String(reader.result || "");
            };
            reader.readAsDataURL(file);
        });
    }

    function buildQrPayload(member) {
        const payload = {
            app: "GymOS",
            v: 1,
            qrToken: String(member?.qrToken || "").trim(),
            id: String(member?.id || "").trim() || undefined,
            name: String(member?.name || "").trim(),
            phone: String(member?.phone || "").trim(),
            branch: String(member?.branch || "").trim() || undefined,
            hasPhoto: Boolean(member?.hasPhoto || member?.photoDataUrl)
        };
        return JSON.stringify(payload);
    }

    function resolveLocalQrScriptSrc() {
        const current = document.querySelector('script[src*="member-qr.js"]');
        if (current && current.src) {
            try {
                return new URL("qrcode-browser.js", current.src).href;
            } catch (_err) {
                // Fall through
            }
        }
        return LOCAL_QRCODE_LIB_SRC;
    }

    function loadLocalQrCodeLib() {
        if (window.GYMOS_QRCODE_LIB && typeof window.GYMOS_QRCODE_LIB.toDataURL === "function") {
            return Promise.resolve(window.GYMOS_QRCODE_LIB);
        }
        if (localQrCodePromise) return localQrCodePromise;

        localQrCodePromise = new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = resolveLocalQrScriptSrc();
            script.async = true;
            script.onload = () => resolve(window.GYMOS_QRCODE_LIB || null);
            script.onerror = () => resolve(null);
            (document.head || document.documentElement).appendChild(script);
        });
        return localQrCodePromise;
    }

    async function generateWithLocalQrCodeLib(text) {
        const lib = await loadLocalQrCodeLib();
        if (!lib) throw new Error("Local QRCode library unavailable");
        const options = {
            width: 240,
            margin: 2,
            errorCorrectionLevel: "M",
            color: {
                dark: "#111318",
                light: "#ffffff"
            }
        };
        try {
            const dataUrl = await lib.toDataURL(text, options);
            if (dataUrl) return dataUrl;
        } catch (_canvasErr) {
            // Fall back to SVG string data URL from the same library
        }
        if (typeof lib.toString === "function") {
            const svg = await lib.toString(text, { ...options, type: "svg" });
            if (svg) {
                return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
            }
        }
        throw new Error("Local QRCode render failed");
    }

    function loadBrowserQrCodeJs() {
        if (typeof window.QRCode === "function") {
            return Promise.resolve(window.QRCode);
        }
        if (qrcodeJsPromise) return qrcodeJsPromise;

        qrcodeJsPromise = new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = QRCODE_JS_CDN;
            script.async = true;
            script.onload = () => resolve(typeof window.QRCode === "function" ? window.QRCode : null);
            script.onerror = () => resolve(null);
            (document.head || document.documentElement).appendChild(script);
        });
        return qrcodeJsPromise;
    }

    function encodeUtf8ForQrCodeJs(str) {
        try {
            return unescape(encodeURIComponent(String(str || "")));
        } catch (_err) {
            return String(str || "");
        }
    }

    async function generateWithBrowserQrCodeJs(text) {
        const QRCodeLib = await loadBrowserQrCodeJs();
        if (!QRCodeLib) throw new Error("QR generator unavailable");

        const host = document.createElement("div");
        host.style.cssText = "position:fixed;left:-9999px;top:-9999px;visibility:hidden;pointer-events:none;";
        document.body.appendChild(host);
        try {
            new QRCodeLib(host, {
                text: encodeUtf8ForQrCodeJs(text),
                width: 220,
                height: 220,
                colorDark: "#111318",
                colorLight: "#ffffff",
                correctLevel: QRCodeLib.CorrectLevel ? QRCodeLib.CorrectLevel.L : 1
            });
            const canvas = host.querySelector("canvas");
            if (canvas && typeof canvas.toDataURL === "function") {
                return canvas.toDataURL("image/png");
            }
            const img = host.querySelector("img");
            if (img && img.src) {
                return img.src;
            }
            throw new Error("Could not render QR canvas");
        } finally {
            host.remove();
        }
    }

    async function generateQrDataUrl(text) {
        const cleanText = String(text || "").trim();
        if (!cleanText) throw new Error("QR payload is empty");

        try {
            return await generateWithLocalQrCodeLib(cleanText);
        } catch (_localErr) {
            // Fall through to server endpoint / CDN
        }

        try {
            const resp = await fetch("/api/qr", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: cleanText })
            });
            if (resp.ok) {
                const json = await resp.json();
                if (json && json.dataUrl) {
                    return json.dataUrl;
                }
            }
        } catch (_err) {
            // Fall back to browser qrcode.js library
        }

        return generateWithBrowserQrCodeJs(cleanText);
    }

    function saveMemberArtifacts(keys, artifacts) {
        const store = readStore();
        const record = {
            qrToken: artifacts?.qrToken || "",
            qrDataUrl: artifacts?.qrDataUrl || "",
            qrPayload: artifacts?.qrPayload || "",
            photoDataUrl: artifacts?.photoDataUrl || "",
            updatedAt: new Date().toISOString()
        };
        const keyList = (Array.isArray(keys) ? keys : [keys])
            .map((k) => String(k || "").trim())
            .filter(Boolean);
        keyList.forEach((k) => {
            store[k] = record;
        });
        writeStore(store);
        return record;
    }

    function getMemberArtifacts(member) {
        if (!member) return null;
        const store = readStore();
        const lookupKeys = [member.qrToken, member.id, member.dbId]
            .map((k) => String(k || "").trim())
            .filter(Boolean);
        let found = null;
        for (let i = 0; i < lookupKeys.length; i += 1) {
            if (store[lookupKeys[i]]) {
                found = store[lookupKeys[i]];
                break;
            }
        }
        const photoDataUrl = member.photoDataUrl || found?.photoDataUrl || "";
        const qrDataUrl = member.qrDataUrl || found?.qrDataUrl || "";
        const qrToken = member.qrToken || found?.qrToken || "";
        const qrPayload = member.qrPayload || found?.qrPayload || "";
        if (!photoDataUrl && !qrDataUrl && !qrToken) return null;
        return { photoDataUrl, qrDataUrl, qrToken, qrPayload };
    }

    function applyAvatarPhoto(el, photoDataUrl, fallbackInitials) {
        if (!el) return;
        if (photoDataUrl) {
            el.innerHTML = "";
            const img = document.createElement("img");
            img.src = photoDataUrl;
            img.alt = "Member photo";
            img.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block;";
            el.appendChild(img);
            el.style.padding = "0";
            el.style.overflow = "hidden";
        } else {
            el.style.padding = "";
            el.style.overflow = "";
            el.textContent = fallbackInitials || "—";
        }
    }

    window.GYMOS_QR = Object.freeze({
        generateUuid,
        compressPhotoFile,
        buildQrPayload,
        generateQrDataUrl,
        saveMemberArtifacts,
        getMemberArtifacts,
        applyAvatarPhoto
    });
})();
