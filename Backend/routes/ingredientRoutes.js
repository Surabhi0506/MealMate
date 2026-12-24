
const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");

const {
    addIngredients, getIngredients, updateIngredient, deleteIngredient } = require("../controllers/ingredientController");

// Nutritionist-only access
const verifyNutritionist = (req, res, next) => {
    if (req.user.role !== "nutritionist") {
        return res.status(403).json({
            message: "Access denied. Nutritionists only."
        });
    }

    next();
};

// Add ingredients
router.post(
    "/:recipeId",
    verifyToken,
    verifyNutritionist,
    addIngredients
);

// Get ingredients
router.get(
    "/:recipeId",
    verifyToken,
    verifyNutritionist,
    getIngredients
);

// Update ingredient
router.put(
    "/:recipeId/:ingredientId",
    verifyToken,
    verifyNutritionist,
    updateIngredient
);

// Delete ingredient
router.delete(
    "/:recipeId/:ingredientId",
    verifyToken,
    verifyNutritionist,
    deleteIngredient
);

module.exports = router;
