import fs from "fs";
import path from "path";
import { deleteFromCloudinary } from "./cloudinary.js";

export const UPLOAD_DIR = path.resolve("uploads/products");

const URL_PREFIX = "/uploads/products/";

export const deleteUploadedImage = async (imageUrl) => {
  if (typeof imageUrl !== "string") return;

  if (imageUrl.startsWith("https://")) {
    await deleteFromCloudinary(imageUrl).catch((error) =>
      console.error("Could not delete image:", error.message),
    );
    return;
  }

  if (!imageUrl.startsWith(URL_PREFIX)) {
    return;
  }

  const fileName = imageUrl.slice(URL_PREFIX.length);

  if (!fileName || fileName !== path.basename(fileName)) {
    return;
  }

  try {
    await fs.promises.unlink(path.join(UPLOAD_DIR, fileName));
  } catch {
  }
};
