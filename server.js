const path = require("path");
const express = require("express");
const QRCode = require("qrcode");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const BLOCKED_PATHS = [
  "/node_modules",
  "/server.js",
  "/package.json",
  "/package-lock.json",
  "/metadata.json",
  "/jsconfig.json",
  "/vercel.json"
];

app.use(express.json({ limit: "64kb" }));

app.use((req, res, next) => {
  const reqPath = req.path.toLowerCase();
  if (
    reqPath.includes("/.") ||
    BLOCKED_PATHS.some((blocked) => reqPath === blocked || reqPath.startsWith(`${blocked}/`))
  ) {
    return res.status(404).send("Not Found");
  }
  next();
});

app.get("/vendor/lottie.min.js", (_req, res) => {
  res.sendFile(path.join(__dirname, "node_modules", "lottie-web", "build", "player", "lottie_light.min.js"));
});

app.get("/vendor/html5-qrcode.min.js", (_req, res) => {
  res.sendFile(path.join(__dirname, "node_modules", "html5-qrcode", "html5-qrcode.min.js"));
});

app.get("/vendor/jsqr.js", (_req, res) => {
  res.sendFile(path.join(__dirname, "node_modules", "jsqr", "dist", "jsQR.js"));
});

app.post("/api/qr", async (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text || text.length > 2048) {
    return res.status(400).json({ error: "Valid QR text is required." });
  }
  try {
    const dataUrl = await QRCode.toDataURL(text, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#111318",
        light: "#ffffff"
      }
    });
    return res.json({ dataUrl });
  } catch (err) {
    return res.status(500).json({ error: "Could not generate QR code." });
  }
});

app.use(
  express.static(__dirname, {
    extensions: ["html"],
    index: "index.html"
  })
);

app.listen(PORT, HOST, () => {
  console.log(`Optic GymOS running on http://${HOST}:${PORT}`);
});
