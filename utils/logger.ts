import { resolve } from 'node:path';
import winston from 'winston';

const logDirectory = resolve(process.cwd(), 'logs');
// Both log files use the same directory and rotation settings.
const fileOptions = {
  dirname: logDirectory,
  maxsize: 1024 * 1024, // Start a new log file at 1 MiB.
  maxFiles: 3,
  tailable: true,
};
const requestedLogLevel = process.env.LOG_LEVEL?.toLowerCase();
const supportedLogLevels = ['debug', 'info', 'warn', 'error'];
let consoleLevel = 'info';
if (requestedLogLevel && supportedLogLevels.includes(requestedLogLevel)) {
  consoleLevel = requestedLogLevel;
}

export const logger = winston.createLogger({
  level: 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(entry => {
      const level = entry.level.toUpperCase();
      return `${entry.timestamp} [${level}] ${entry.message}`;
    }),
  ),
  transports: [
    new winston.transports.Console({ level: consoleLevel }),
    new winston.transports.File({ ...fileOptions, filename: 'execution.log', level: 'debug' }),
    new winston.transports.File({ ...fileOptions, filename: 'error.log', level: 'error' }),
  ],
});
