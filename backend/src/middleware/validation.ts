import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

export type ValidationSource = "body" | "query" | "params";

export function validate(
  schema: ZodSchema<any>,
  source: ValidationSource = "body",
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse(req[source]);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: "Request validation failed",
            details: err.errors.map((e) => ({
              path: e.path.join("."),
              message: e.message,
              code: e.code,
            })),
          },
        });
        return;
      }
      next(err);
    }
  };
}
