const express = require("express");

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

app.use(
  express.static(__dirname, {
    extensions: ["html"],
    index: "index.html"
  })
);

app.listen(PORT, HOST, () => {
  console.log(`Optic GymOS running on http://${HOST}:${PORT}`);
});
