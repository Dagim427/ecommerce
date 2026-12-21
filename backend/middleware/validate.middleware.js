import { ZodError } from "zod";

const formatIssues = (issues, source) =>
  issues.map((issue) => ({
    field: [source, ...issue.path].join("."),
    message: issue.message,
  }));

export const validate =
  (schemas = {}) =>
  (req, res, next) => {
    const errors = [];

    for (const source of ["params", "body", "query"]) {
      const schema = schemas[source];

      if (!schema) continue;

      const input = source === "body" ? (req.body ?? {}) : req[source];

      const result = schema.safeParse(input);

      if (!result.success) {
        errors.push(...formatIssues(result.error.issues, source));
        continue;
      }

      if (source === "query") {
        req.validatedQuery = result.data;
      } else {
        req[source] = result.data;
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        message: errors[0].message,
        errors,
      });
    }

    next();
  };

export const isZodError = (error) => error instanceof ZodError;
