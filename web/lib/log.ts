/**
 * Structured logging — one JSON object per line.
 *
 * Google Cloud Logging (and most log aggregators) parse JSON lines and map
 * `severity` to their own log levels, so these entries are filterable and
 * alertable without any agent-side parsing. Never pass secrets or raw
 * personal data into `data`; the forms pipeline logs references and hashes only.
 */

export type LogLevel = "DEBUG" | "INFO" | "WARNING" | "ERROR";

type LogData = Record<string, string | number | boolean | null | undefined>;

function write(severity: LogLevel, message: string, data: LogData): void {
  const line = JSON.stringify({ severity, message, ...data });
  if (severity === "ERROR") console.error(line);
  else if (severity === "WARNING") console.warn(line);
  else console.info(line);
}

export const logger = {
  debug: (message: string, data: LogData = {}) => write("DEBUG", message, data),
  info: (message: string, data: LogData = {}) => write("INFO", message, data),
  warn: (message: string, data: LogData = {}) => write("WARNING", message, data),
  error: (message: string, data: LogData = {}) => write("ERROR", message, data),
};
