import { createPinoLogger } from "@bogeychan/elysia-logger";

export const pinoLogger = createPinoLogger({
  level: "debug",
  timestamp: true,
  transport: {
    target: "pino-pretty",
    options: {
      colorize: true,
    },
  },
});
