import "../config/env.js";
import { randomUUID } from "crypto";
import { v2 as cloudinary } from "cloudinary";

export const useCloudinary = Boolean(process.env.CLOUDINARY_URL);

const FOLDER = "ecommerce-products";

if (useCloudinary) cloudinary.config({ secure: true });

export const uploadToCloudinary = async (filePath) => {
  const result = await cloudinary.uploader.upload(filePath, {
    public_id: `${FOLDER}/${randomUUID()}`,
  });

  return result.secure_url;
};

export const deleteFromCloudinary = async (imageUrl) => {
  if (!useCloudinary) return;

  const prefix = `https://res.cloudinary.com/${cloudinary.config().cloud_name}/image/upload/`;

  if (!imageUrl.startsWith(prefix)) return;

  const match = imageUrl.match(/\/(ecommerce-products\/[\w-]+)\.\w+$/);

  if (match) await cloudinary.uploader.destroy(match[1]);
};
