const now = () => new Date().toISOString();

export const logger = {
  info: (message, ...args) => console.log(`[${now()}] INFO  ${message}`, ...args),
  warn: (message, ...args) => console.warn(`[${now()}] WARN  ${message}`, ...args),
  error: (message, ...args) => console.error(`[${now()}] ERROR ${message}`, ...args)
};
