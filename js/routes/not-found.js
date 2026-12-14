import { createError } from "../layouts/error.js";

export function createNotFound() {
  return createError({ error: { status: 404, statusText: "Not found" } });
}
