import { Schema } from 'mongoose';

/** Expose `id` (same as `_id`) and drop Mongo internals in JSON. */
export function applyDocumentId(schema: Schema, hideFields: string[] = []) {
  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform(_doc, ret: Record<string, unknown>) {
      ret.id = String(ret._id);
      delete ret._id;
      for (const field of hideFields) {
        delete ret[field];
      }
      return ret;
    },
  });
  schema.set('toObject', {
    virtuals: true,
    versionKey: false,
    transform(_doc, ret: Record<string, unknown>) {
      ret.id = String(ret._id);
      delete ret._id;
      for (const field of hideFields) {
        delete ret[field];
      }
      return ret;
    },
  });
}

export function getDocId(doc: { id?: string; _id?: unknown }): string {
  if (doc.id) return String(doc.id);
  return String(doc._id);
}
