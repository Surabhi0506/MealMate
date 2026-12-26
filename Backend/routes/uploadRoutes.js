const express = require("express");
const router = express.Router();

const { verifyToken, verifyNutritionist } = require("../middleware/authMiddleware");
const { uploadImage } = require("../controllers/uploadController");

router.post("/image", verifyToken, verifyNutritionist, uploadImage);

module.exports = router;
