const express = require("express");
const router = express.Router();

const {
    verifyToken,
    verifyCustomer,
    verifyNutritionist
} = require("../middleware/authMiddleware");

const {
    createMealPlan,
    getNutritionistMealPlans,
    getCustomerMealPlans,
    getMyMealPlan,
    getMealItemById,
    switchMealItem,
    updateMealPlan,
    deleteMealPlan
} = require("../controllers/mealPlanController");

// Customer routes (keep before parameterized /:mealPlanId)
router.get("/my-plan", verifyToken, verifyCustomer, getMyMealPlan);
router.get("/items/:mealItemId", verifyToken, verifyCustomer, getMealItemById);
router.put("/items/:mealItemId/switch", verifyToken, verifyCustomer, switchMealItem);

// Nutritionist routes
router.get("/customer/:customerId", verifyToken, verifyNutritionist, getCustomerMealPlans);
router.get("/", verifyToken, verifyNutritionist, getNutritionistMealPlans);
router.post("/", verifyToken, verifyNutritionist, createMealPlan);
router.put("/:mealPlanId", verifyToken, verifyNutritionist, updateMealPlan);
router.delete("/:mealPlanId", verifyToken, verifyNutritionist, deleteMealPlan);

module.exports = router;
