import pino from "pino";

const isProduction = process.env.ENVIRONMENT === "production";

export const logger = pino({
  level: process.env.LOG_LEVEL || (isProduction ? "info" : "debug"),
  transport: isProduction
    ? undefined
    : {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "HH:MM:ss.l",
          ignore: "pid,hostname",
        },
      },
  timestamp: !isProduction ? pino.stdTimeFunctions.isoTime : false,
});

export type Logger = pino.Logger;
