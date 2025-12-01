// utils/logger.js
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

// Patch Pino methods (info, warn, error)
["info", "warn", "error"].forEach((level) => {
  const original = logger[level].bind(logger);

  logger[level] = (arg1, arg2) => {
    let msg = "";
    let meta = {};

    // Case 1: logger.info("simple msg")
    if (typeof arg1 === "string") {
      msg = arg1;
      meta = arg2 || {};
    }

    // Case 2: logger.info({userId:1}, "message")
    else if (typeof arg1 === "object") {
      meta = arg1 || {};
      msg = arg2 || JSON.stringify(arg1);
    }

    original(arg1, arg2);
    saveLog(level, msg, meta);
  };
});

module.exports = logger;
