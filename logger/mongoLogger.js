const Log = require("../models/Log");
const mongoose = require("mongoose");

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("🟢 Mongo Connected for Logger"))
  .catch(err => console.error("🔴 Mongo Logger Error:", err));

module.exports = async function (source) {
  for await (const chunk of source) {
    try {
      const log = JSON.parse(chunk.toString());

      await Log.create({
        level: log.level,
        msg: log.msg,
        time: new Date(),
        endpoint: log.endpoint || null,
        method: log.method || null,
        ip: log.ip || null,
      });

    } catch (err) {
      console.error("Mongo Save Error:", err);
    }
  }
};
