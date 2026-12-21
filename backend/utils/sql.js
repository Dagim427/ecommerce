export const escapeLike = (text) => text.replace(/[\\%_]/g, "\\$&");
