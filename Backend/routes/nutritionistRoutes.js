const express = require("express");
const router = express.Router();

const { verifyToken, verifyNutritionist } = require("../middleware/authMiddleware");
const {
    getNutritionistProfile,
    updateNutritionistProfile,
    getAssignedCustomers,
    getCustomerDetails,
    assignCustomer,
    unassignCustomer
} = require("../controllers/nutritionistController");

router.get("/profile", verifyToken, verifyNutritionist, getNutritionistProfile);
router.put("/profile", verifyToken, verifyNutritionist, updateNutritionistProfile);
router.get("/customers", verifyToken, verifyNutritionist, getAssignedCustomers);
router.post("/customers/assign", verifyToken, verifyNutritionist, assignCustomer);
router.get("/customers/:customerId", verifyToken, verifyNutritionist, getCustomerDetails);
router.delete("/customers/:customerId", verifyToken, verifyNutritionist, unassignCustomer);

module.exports = router;
