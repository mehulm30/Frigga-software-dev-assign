/**
 * Validates part of the request against a Zod schema.
 *
 * Body: the parsed (trimmed, coerced, stripped) value replaces req.body.
 * Query: Express 5 makes req.query read-only, so the parsed value goes on req.validatedQuery.
 *
 * Failures throw a ZodError, which the error middleware turns into a 400 response.
 */
export function validateBody(schema) {
  return (req, _res, next) => {
    req.body = schema.parse(req.body ?? {});
    next();
  };
}

export function validateQuery(schema) {
  return (req, _res, next) => {
    req.validatedQuery = schema.parse(req.query);
    next();
  };
}
