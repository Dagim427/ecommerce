import "../config/env.js"; // loads .env before the settings are read
import { randomUUID } from "crypto";
import { v2 as cloudinary } from "cloudinary";

// Cloudinary is used when CLOUDINARY_URL is set. Without it (for example on
// your computer) images stay in the uploads folder.
export const useCloudinary = Boolean(process.env.CLOUDINARY_URL);

const FOLDER = "ecommerce-products";

if (useCloudinary) cloudinary.config({ secure: true });

export const uploadToCloudinary = async (filePath) => {
  const result = await cloudinary.uploader.upload(filePath, {
    public_id: `${FOLDER}/${randomUUID()}`,
  });

  return result.secure_url;
};

// Delete an image that this app uploaded. Other links are ignored.
export const deleteFromCloudinary = async (imageUrl) => {
  if (!useCloudinary) return;

  const prefix = `https://res.cloudinary.com/${cloudinary.config().cloud_name}/image/upload/`;

  if (!imageUrl.startsWith(prefix)) return;

  const match = imageUrl.match(/\/(ecommerce-products\/[\w-]+)\.\w+$/);

  if (match) await cloudinary.uploader.destroy(match[1]);
};
