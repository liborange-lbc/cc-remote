import type { Request, Response, NextFunction } from "express";
import { createLogger } from "../bridge/utils.js";

const log = createLogger("API");

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  log.error("Unhandled API error:", err.message);
  res.status(500).json({
    success: false,
    error: err.message || "Internal server error",
  });
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: "Not found",
  });
}

export function requestLogger(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  log.info(`${req.method} ${req.path}`);
  next();
}
