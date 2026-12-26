const express = require("express");
const router = express.Router();

const { verifyToken, verifyNutritionist } = require("../middleware/authMiddleware");
const {
    addRecipe,
    getRecipes,
    getAlternativeRecipes,
    getRecipeById,
    updateRecipe,
    deleteRecipe
} = require("../controllers/recipeController");

// Customer & nutritionist: browse alternative recipes (must be before /:recipeId)
router.get("/alternatives", verifyToken, getAlternativeRecipes);

// Nutritionist: add a new recipe
router.post("/", verifyToken, verifyNutritionist, addRecipe);

// Nutritionist: get all recipes created by the nutritionist
router.get("/", verifyToken, verifyNutritionist, getRecipes);

// Customer (assigned/in-plan) & nutritionist (owner): view single recipe + ingredients
router.get("/:recipeId", verifyToken, getRecipeById);

// Nutritionist: update an existing recipe
router.put("/:recipeId", verifyToken, verifyNutritionist, updateRecipe);

// Nutritionist: delete a recipe
router.delete("/:recipeId", verifyToken, verifyNutritionist, deleteRecipe);

module.exports = router;
