import pino from 'pino';
import { config, isTest } from './config';

export const log = pino({
  level: isTest ? 'silent' : config.LOG_LEVEL,
  // Request bodies are never logged: they hold names, messages and phone numbers.
  redact: ['req.headers.cookie', 'req.headers.authorization', 'req.headers["x-manage-token"]', 'res.headers["set-cookie"]'],
});
