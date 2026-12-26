
const express = require("express");
const router = express.Router();

const {
    updateProfile,
    getProfile
} = require("../controllers/profileController");

const {
    verifyToken,
    verifyCustomer
} = require("../middleware/authMiddleware");

// Save or update customer profile
router.put("/", verifyToken, verifyCustomer, updateProfile);

// Get customer profile
router.get("/", verifyToken, verifyCustomer, getProfile);

module.exports = router;
