/**
 * Shared toJSON transform for Mongoose schemas:
 * exposes `id` instead of `_id` and removes internal fields.
 */
export function cleanJSON(hiddenFields = []) {
  return {
    transform(_doc, ret) {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      for (const field of hiddenFields) delete ret[field];
      return ret;
    },
  };
}
