const pino = require("pino");
const { saveLog } = require("./mongoLogger");

const logger = pino({
  transport: {
    target: "pino-pretty",
    options: {
      colorize: true,
      translateTime: "yyyy-mm-dd HH:MM:ss",
      ignore: "pid,hostname",
    },
  },
});

// Also save logs to MongoDB
["info", "warn", "error"].forEach((level) => {
  const original = logger[level].bind(logger);

  logger[level] = (msg, meta = {}) => {
    original(msg, meta);
    saveLog(level, msg, meta);
  };
});

module.exports = logger;
