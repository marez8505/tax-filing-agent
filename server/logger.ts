import type { NextFunction, Request, Response } from "express";
import { redactSensitive } from "./redact";

export function createRequestLogger(
  log: (message: string) => void = (message) => console.log(message),
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const start = Date.now();
    const path = req.path;
    let capturedJsonResponse: unknown;

    const originalResJson = res.json;
    res.json = function (bodyJson, ...args) {
      capturedJsonResponse = bodyJson;
      return originalResJson.apply(res, [bodyJson, ...args]);
    };

    res.on("finish", () => {
      const duration = Date.now() - start;
      if (path.startsWith("/api")) {
        let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
        if (capturedJsonResponse) {
          logLine += ` :: ${JSON.stringify(redactSensitive(capturedJsonResponse))}`;
        }
        log(logLine);
      }
    });

    next();
  };
}