
const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");
const { addRecipe, getRecipes, updateRecipe, deleteRecipe } = require("../controllers/recipeController");

// Add a new recipe (nutritionists only)
router.post("/", verifyToken, (req, res, next) => {
    if (req.user.role !== "nutritionist") {
        return res.status(403).json({
            message: "Access denied. Nutritionists only."
        });
    }

    next();
}, addRecipe);

// Get all recipes created by the nutritionist
router.get("/", verifyToken, (req, res, next) => {
    if (req.user.role !== "nutritionist") {
        return res.status(403).json({
            message: "Access denied. Nutritionists only."
        });
    }

    next();
}, getRecipes);

// Update an existing recipe
router.put("/:recipeId", verifyToken, (req, res, next) => {
    if (req.user.role !== "nutritionist") {
        return res.status(403).json({
            message: "Access denied. Nutritionists only."
        });
    }

    next();
}, updateRecipe);

// Delete a recipe
router.delete("/:recipeId", verifyToken, (req, res, next) => {
    if (req.user.role !== "nutritionist") {
        return res.status(403).json({
            message: "Access denied. Nutritionists only."
        });
    }

    next();
}, deleteRecipe);

module.exports = router;
