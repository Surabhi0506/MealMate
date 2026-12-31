const express = require("express");
const router = express.Router();

const { verifyToken, verifyNutritionist } = require("../middleware/authMiddleware");
const {
    addIngredients,
    getIngredients,
    updateIngredient,
    deleteIngredient
} = require("../controllers/ingredientController");

router.post("/:recipeId", verifyToken, verifyNutritionist, addIngredients);
router.get("/:recipeId", verifyToken, verifyNutritionist, getIngredients);
router.put("/:recipeId/:ingredientId", verifyToken, verifyNutritionist, updateIngredient);
router.delete("/:recipeId/:ingredientId", verifyToken, verifyNutritionist, deleteIngredient);

module.exports = router;
