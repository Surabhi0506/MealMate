const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const UPLOADS_DIR = path.join(__dirname, "..", "uploads");
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif"
};

const uploadImage = async (req, res) => {
    try {
        const { dataUrl } = req.body;

        if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid JPEG, PNG, WebP, or GIF image."
            });
        }

        const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/);
        if (!match) {
            return res.status(400).json({
                success: false,
                message: "Invalid image data format."
            });
        }

        const mimeType = match[1].toLowerCase();
        const ext = ALLOWED_TYPES[mimeType];
        if (!ext) {
            return res.status(400).json({
                success: false,
                message: "Only JPEG, PNG, WebP, and GIF images are supported."
            });
        }

        const buffer = Buffer.from(match[2], "base64");
        if (buffer.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Uploaded image file is empty."
            });
        }

        if (buffer.length > MAX_IMAGE_BYTES) {
            return res.status(413).json({
                success: false,
                message: "Image must be 5 MB or smaller."
            });
        }

        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
        const filename = `recipe-${crypto.randomUUID()}${ext}`;
        const filePath = path.join(UPLOADS_DIR, filename);

        await fs.promises.writeFile(filePath, buffer);

        return res.status(201).json({
            success: true,
            message: "Image uploaded successfully",
            image_url: `/uploads/${filename}`
        });
    } catch (error) {
        console.error("Image upload error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while uploading image."
        });
    }
};

module.exports = {
    uploadImage
};
