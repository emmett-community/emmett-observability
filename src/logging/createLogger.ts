import { context, isSpanContextValid, trace } from '@opentelemetry/api';
import pino, { type LevelWithSilent, type Logger } from 'pino';
import { LogAttributes, ResourceAttributes } from '../conventions/attributes';

export type LoggerOptions = {
  serviceName: string;
  environment?: string;
  logLevel?: LevelWithSilent;
};

const shouldUsePretty = (): boolean => {
  if (process.env.LOG_PRETTY === 'true') return true;

  const nodeEnv = process.env.NODE_ENV;

  return nodeEnv === 'development' || nodeEnv === 'test';
};

// Cloud Logging reads the `severity` field of a JSON line, and shows a record without it as DEFAULT.
// The numeric `level` of pino is kept next to it, since a consumer of the JSON may read it.
const SEVERITY_BY_LEVEL: Record<string, string> = {
  trace: 'DEBUG',
  debug: 'DEBUG',
  info: 'INFO',
  warn: 'WARNING',
  error: 'ERROR',
  fatal: 'CRITICAL',
};

const levelWithSeverity = (label: string, level: number) => ({
  level,
  severity: SEVERITY_BY_LEVEL[label] ?? 'DEFAULT',
});

const buildBaseBindings = (options: LoggerOptions): Record<string, string> => {
  const bindings: Record<string, string> = {
    [ResourceAttributes.serviceName]: options.serviceName,
  };

  if (options.environment)
    bindings[ResourceAttributes.deploymentEnvironment] = options.environment;

  return bindings;
};

const getTraceBindings = (): Record<string, string> | undefined => {
  const span = trace.getSpan(context.active());

  if (!span) return undefined;

  const spanContext = span.spanContext();

  if (!isSpanContextValid(spanContext)) return undefined;

  return {
    [LogAttributes.traceId]: spanContext.traceId,
    [LogAttributes.spanId]: spanContext.spanId,
  };
};

export const createLogger = (options: LoggerOptions): Logger => {
  const baseBindings = buildBaseBindings(options);
  const prettyEnabled = shouldUsePretty();
  const transport = prettyEnabled
    ? pino.transport({
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      })
    : undefined;

  const loggerOptions = {
    name: options.serviceName,
    level: options.logLevel ?? 'info',
    // The pretty transport prints the level by name, so it is left as it is
    ...(prettyEnabled ? {} : { formatters: { level: levelWithSeverity } }),
    mixin: () => {
      const traceBindings = getTraceBindings();

      if (!traceBindings) return { ...baseBindings };

      return { ...baseBindings, ...traceBindings };
    },
  };

  return transport ? pino(loggerOptions, transport) : pino(loggerOptions);
};
