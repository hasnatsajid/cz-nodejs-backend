import os from "node:os";

// Concurrency control
const MAX_CONCURRENT_JOBS = os.cpus().length; // Number of concurrent jobs
let currentJobs = 0;
const jobQueue = [];

export const processQueue = async () => {
  if (jobQueue.length > 0 && currentJobs < MAX_CONCURRENT_JOBS) {
    const job = jobQueue.shift();
    currentJobs++;
    try {
      await job();
    } finally {
      currentJobs--;
      processQueue();
    }
  }
};

export const addToQueue = async (job) => {
  jobQueue.push(job);
  await processQueue();
};

export const logger = (req, statusCode, logMessage) => {
  const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
  statusCode = statusCode.toString();
  let httpCode;

  if (statusCode.charAt(0) === "2") {
    httpCode = `\x1b[32m${statusCode}\x1b[0m`;
  } else if (statusCode.charAt(0) === "4" || statusCode.charAt(0) === "5") {
    httpCode = `\x1b[31m${statusCode}\x1b[0m`;
  } else {
    httpCode = `\x1b[33m${statusCode}\x1b[0m`;
  }

  console.log(
    `\x1b[35m${new Date().toLocaleString("en-US", {
      timeZone: "UTC",
    })}\x1b[0m --- ${
      ip.startsWith("::ffff:") ? ip.split("::ffff:")[1] : ip
    } \x1b[34m${req.method}\x1b[0m \x1b[36m${req.url}\x1b[0m ${httpCode} | ${
      logMessage || ""
    }`
  );
};
