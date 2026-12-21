import fs from "fs";
import path from "path";

export const UPLOAD_DIR = path.resolve("uploads/products");

const URL_PREFIX = "/uploads/products/";

// Delete an image that this server saved. Anything else is ignored, so a
// product with an outside image link (https://...) never touches the disk.
export const deleteUploadedImage = async (imageUrl) => {
  if (typeof imageUrl !== "string" || !imageUrl.startsWith(URL_PREFIX)) {
    return;
  }

  const fileName = imageUrl.slice(URL_PREFIX.length);

  // Only a plain file name is allowed: no folders and no "..".
  if (!fileName || fileName !== path.basename(fileName)) {
    return;
  }

  try {
    await fs.promises.unlink(path.join(UPLOAD_DIR, fileName));
  } catch {
    // The file is already gone. Nothing to do.
  }
};
