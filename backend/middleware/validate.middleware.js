import { ZodError } from "zod";

// Build a readable field name from a zod issue path, e.g. "body.email".
const formatIssues = (issues, source) =>
  issues.map((issue) => ({
    field: [source, ...issue.path].join("."),
    message: issue.message,
  }));

// Validate req.body, req.params and/or req.query with zod schemas.
//
//   router.post("/", validate({ body: createSchema }), controller);
//   router.get("/:id", validate({ params: idParam("id", "Invalid ID") }), controller);
//
// On success the cleaned values (trimmed, converted, unknown fields removed)
// replace the originals, so controllers and services only see valid data.
// On failure the request stops with a 400 and a list of every problem.
export const validate =
  (schemas = {}) =>
  (req, res, next) => {
    const errors = [];

    for (const source of ["params", "body", "query"]) {
      const schema = schemas[source];

      if (!schema) continue;

      // A missing JSON body is treated as an empty object.
      const input = source === "body" ? (req.body ?? {}) : req[source];

      const result = schema.safeParse(input);

      if (!result.success) {
        errors.push(...formatIssues(result.error.issues, source));
        continue;
      }

      if (source === "query") {
        // In Express 5 req.query is read-only, so keep the cleaned copy here.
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

// Safety net: if a ZodError is ever thrown outside the middleware
// (for example inside a service), still answer with a 400, not a 500.
export const isZodError = (error) => error instanceof ZodError;
