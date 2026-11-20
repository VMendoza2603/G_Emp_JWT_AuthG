import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";
import { BadRequestError } from "../../interfaces/errors";

type Source = "body" | "params" | "query";

// Valida y normaliza la entrada. El resultado limpio queda en res.locals[source]
// y, para body/params, también reemplaza el original.
export function validate(schema: ZodType, source: Source = "body") {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const message = result.error.issues.map((issue) => issue.message).join(". ");
      return next(new BadRequestError(message));
    }
    res.locals[source] = result.data;
    if (source !== "query") (req as unknown as Record<Source, unknown>)[source] = result.data;
    next();
  };
}
