function format(level: string, message: string) {
  const time = new Date().toISOString();
  return `[${time}] [${level}] ${message}`;
}

export const logger = {
  info(message: string) {
    console.log(format("INFO", message));
  },
  warn(message: string) {
    console.warn(format("WARN", message));
  },
  error(message: string) {
    console.error(format("ERROR", message));
  },
  debug(message: string) {
    console.log(format("DEBUG", message));
  },
};
