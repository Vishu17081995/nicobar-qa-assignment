import { resolve } from 'node:path';
import winston from 'winston';

const logDirectory = resolve(process.cwd(), 'logs');
const fileOptions = { dirname: logDirectory, maxsize: 1024 * 1024, maxFiles: 3, tailable: true };
const consoleLevel = process.env.LOG_LEVEL?.toLowerCase();

export const logger = winston.createLogger({
  level: 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message }) =>
      `${timestamp} [${level.toUpperCase()}] ${message}`,
    ),
  ),
  transports: [
    new winston.transports.Console({
      level: consoleLevel && ['debug', 'info', 'warn', 'error'].includes(consoleLevel) ? consoleLevel : 'info',
    }),
    new winston.transports.File({ ...fileOptions, filename: 'execution.log', level: 'debug' }),
    new winston.transports.File({ ...fileOptions, filename: 'error.log', level: 'error' }),
  ],
});
