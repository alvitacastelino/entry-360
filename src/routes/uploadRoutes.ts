import express, { Request, Response } from "express";
import multer from "multer";
import Jimp from "jimp";
import path from "path";
import fs from "fs";

const storage = multer.memoryStorage();
const upload = multer({ storage });

interface MulterRequest extends Request {
  image?: Express.Multer.File;
}

const router = express.Router();

router.post(
  "/upload",
  upload.single("image"),
  async (req: MulterRequest, res: Response): Promise<void> => {
    try {
      if (!req.image) {
        res.status(400).json({ success: false, message: "No file uploaded" });
        return;
      }

      const folderPath = (req.query.folder as string) || "uploads";
      const uploadDir = path.join(__dirname, `../${folderPath}`);

      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const originalFileName = `${Date.now()}-${Math.round(
        Math.random() * 1e9
      )}-${req.file.originalname}`;
      const originalFilePath = path.join(uploadDir, originalFileName);

      // Check if the uploaded file is in WebP format
      if (req.file.mimetype === "image/webp") {
        // Directly save the WebP file without conversion
        fs.writeFileSync(originalFilePath, req.file.buffer);

        res.status(200).json({
          success: true,
          message: "WebP file uploaded successfully",
          filePath: `${folderPath}/${originalFileName}`,
        });
        return;
      }

      // Process other image types with Jimp and convert to WebP
      const webpFileName = `${Date.now()}-${Math.round(
        Math.random() * 1e9
      )}.webp`;
      const webpFilePath = path.join(uploadDir, webpFileName);

      // Use Jimp to process and save the file
      const image = await Jimp.read(req.file.buffer);
      await image.quality(96).writeAsync(webpFilePath);

      res.status(200).json({
        success: true,
        message: "File uploaded and converted to WebP successfully",
        filePath: `${folderPath}/${webpFileName}`,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

export default router;