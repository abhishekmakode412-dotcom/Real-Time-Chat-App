import fs from "fs";
import path from "path";
import multer from "multer";

const uploadDir = path.resolve("uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const safeExt = path.extname(file.originalname).replace(/[^a-zA-Z0-9.]/g, "");
    cb(null, `${uniqueSuffix}${safeExt}`);
  },
});

const allowedMimePrefixes = ["image/", "application/pdf", "text/plain"];

const fileFilter = (_req, file, cb) => {
  const isAllowed = allowedMimePrefixes.some((prefix) =>
    file.mimetype.startsWith(prefix)
  );
  if (isAllowed) {
    cb(null, true);
  } else {
    cb(new Error("Unsupported file type. Allowed: images, PDF, or text files."));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
