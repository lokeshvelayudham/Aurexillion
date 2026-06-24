import type { NextFunction, Request, Response } from "express";
import type { ZodIssue } from "zod";

export interface ValidationDetail {
  field: string;
  message: string;
}

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly details?: ValidationDetail[]
  ) {
    super(message);
  }
}

export function asyncHandler(
  handler: (request: Request, response: Response, next: NextFunction) => Promise<void>
) {
  return (request: Request, response: Response, next: NextFunction) => {
    handler(request, response, next).catch(next);
  };
}

export function validationError(issues: ZodIssue[]) {
  return new AppError(
    422,
    "Validation failed",
    issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }))
  );
}
