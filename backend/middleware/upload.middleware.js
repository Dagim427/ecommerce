import fs from "fs";
import path from "path";
import multer from "multer";
import { UPLOAD_DIR } from "../utils/uploadFiles.js";

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 40);
    cb(null, `${Date.now()}-${safeBase}${ext}`);
  },
});

// Allow only these file endings, and only when the file type matches.
const allowedTypes = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes[ext] === file.mimetype) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG or WEBP images are allowed."));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

// The file type sent by the browser can be faked. After saving, also check
// the first bytes of the file, which really show what kind of file it is.
const hasImageSignature = async (filePath) => {
  const handle = await fs.promises.open(filePath, "r");

  try {
    const bytes = Buffer.alloc(12);
    await handle.read(bytes, 0, 12, 0);

    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

    const isPng = bytes
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));

    const isWebp =
      bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
      bytes.subarray(8, 12).toString("ascii") === "WEBP";

    return isJpeg || isPng || isWebp;
  } finally {
    await handle.close();
  }
};

export const handleProductImageUpload = (req, res, next) => {
  upload.single("image")(req, res, async (error) => {
    if (error) {
      return res.status(400).json({
        message: error.message,
      });
    }

    if (!req.file) {
      return next();
    }

    try {
      if (!(await hasImageSignature(req.file.path))) {
        await fs.promises.unlink(req.file.path).catch(() => {});

        return res.status(400).json({
          message: "The file is not a real JPG, PNG or WEBP image.",
        });
      }
    } catch (checkError) {
      await fs.promises.unlink(req.file.path).catch(() => {});

      return next(checkError);
    }

    next();
  });
};
