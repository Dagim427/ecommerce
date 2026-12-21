// Make text safe to use inside a LIKE pattern. Without this a customer who
// searches for "%" or "_" would match every product.
export const escapeLike = (text) => text.replace(/[\\%_]/g, "\\$&");
