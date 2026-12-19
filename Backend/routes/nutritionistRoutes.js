const express = require("express");
const router = express.Router();

const {
    verifyToken
} = require("../middleware/authMiddleware");

const {
    getNutritionistProfile,
    updateNutritionistProfile
} = require("../controllers/nutritionistController");

// Get Nutritionist Profile
router.get(
    "/profile",
    verifyToken,
    (req, res, next) => {
        if (req.user.role !== "nutritionist") {
            return res.status(403).json({
                message: "Access denied. Nutritionists only."
            });
        }
        next();
    },
    getNutritionistProfile
);
// Update Nutritionist Profile
router.put(
    "/profile",
    verifyToken,
    (req, res, next) => {
        if (req.user.role !== "nutritionist") {
            return res.status(403).json({
                message: "Access denied. Nutritionists only."
            });
        }
        next();
    },
    updateNutritionistProfile
);

module.exports = router;