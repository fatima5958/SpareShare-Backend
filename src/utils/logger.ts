import winston from "winston";
import path from "path";
import { ENV } from "../config/env";

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

const transports: winston.transport[] = [];

if (process.env.VERCEL) {
  // On Vercel, only log to console as local filesystem is read-only
  transports.push(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        winston.format.errors({ stack: true }),
        winston.format.splat(),
        winston.format.printf(({ level, message, timestamp, stack }) => {
          if (stack) {
            return `[${timestamp}] ${level}: ${message}\n${stack}`;
          }
          return `[${timestamp}] ${level}: ${message}`;
        })
      )
    })
  );
} else {
  // Traditional/local environments
  transports.push(
    new winston.transports.File({ 
      filename: path.join(__dirname, "../../../logs/error.log"), 
      level: "error" 
    }),
    new winston.transports.File({ 
      filename: path.join(__dirname, "../../../logs/combined.log") 
    })
  );

  if (ENV.NODE_ENV === "development") {
    transports.push(
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.colorize(),
          winston.format.printf(({ level, message, timestamp, stack }) => {
            if (stack) {
              return `[${timestamp}] ${level}: ${message}\n${stack}`;
            }
            return `[${timestamp}] ${level}: ${message}`;
          })
        ),
      })
    );
  } else {
    transports.push(
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
          winston.format.errors({ stack: true }),
          winston.format.splat(),
          winston.format.json()
        )
      })
    );
  }
}

export const logger = winston.createLogger({
  level: ENV.NODE_ENV === "development" ? "debug" : "info",
  format: logFormat,
  transports,
});

