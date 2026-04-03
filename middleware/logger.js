const fs = require("fs");
const path = require("path");

// ===== CONFIG =====
const LOG_DIR = path.join(__dirname, "../logs");
const MAX_FILE_SIZE = 1024 * 1024 * 2; // 2MB

// create logs folder if not exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR);
}

// ===== COLORS =====
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  cyan: "\x1b[36m",
  magenta: "\x1b[35m"
};

// ===== GET LOG FILE (AUTO ROTATE) =====
const getLogFile = () => {
  let fileIndex = 1;

  while (true) {
    const filePath = path.join(LOG_DIR, `log-${fileIndex}.txt`);

    if (!fs.existsSync(filePath)) {
      return filePath;
    }

    const stats = fs.statSync(filePath);

    if (stats.size < MAX_FILE_SIZE) {
      return filePath;
    }

    fileIndex++;
  }
};

// ===== METHOD COLOR =====
const getMethodColor = (method) => {
  switch (method) {
    case "GET": return colors.cyan;
    case "POST": return colors.green;
    case "PUT": return colors.yellow;
    case "DELETE": return colors.red;
    default: return colors.magenta;
  }
};

// ===== STATUS COLOR =====
const getStatusColor = (status) => {
  if (status >= 500) return colors.red;
  if (status >= 400) return colors.yellow;
  if (status >= 200) return colors.green;
  return colors.cyan;
};

// ===== LOGGER MIDDLEWARE =====
const logger = (req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;

    const log = {
      time: new Date().toLocaleTimeString(),
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip
    };

    const statusColor = getStatusColor(log.status);
    const methodColor = getMethodColor(log.method);

    // ===== TABLE DESIGN =====
    const line = `${colors.cyan}${"═".repeat(70)}${colors.reset}`;

    console.log(line);

    console.log(
      `${colors.cyan}METHOD   URL                     STATUS   TIME     IP${colors.reset}`
    );

    console.log(
      `${methodColor}${log.method.padEnd(8)}${colors.reset}` +
      `${log.url.padEnd(24)}` +
      `${statusColor}${String(log.status).padEnd(9)}${colors.reset}` +
      `${colors.yellow}${log.duration.padEnd(9)}${colors.reset}` +
      `${log.ip}${colors.reset}`
    );

    console.log(line);

    // ===== FILE LOG =====
    const fileLog =
      `[${log.time}] ${log.method} ${log.url} ${log.status} ${log.duration} IP:${log.ip}\n`;

    const filePath = getLogFile();
    fs.appendFileSync(filePath, fileLog);
  });

  next();
};

module.exports = logger;