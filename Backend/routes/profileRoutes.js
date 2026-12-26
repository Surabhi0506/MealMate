const express = require("express");
const router = express.Router();

const {
    updateProfile,
    getProfile,
    getAssignedNutritionist
} = require("../controllers/profileController");

const {
    verifyToken,
    verifyCustomer
} = require("../middleware/authMiddleware");

// Get customer's assigned nutritionist
router.get("/nutritionist", verifyToken, verifyCustomer, getAssignedNutritionist);

// Save or update customer profile
router.put("/", verifyToken, verifyCustomer, updateProfile);

// Get customer profile
router.get("/", verifyToken, verifyCustomer, getProfile);

module.exports = router;
