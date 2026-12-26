require("dotenv").config();
const path = require("path");
const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const nutritionistRoutes = require("./routes/nutritionistRoutes");
const recipeRoutes = require("./routes/recipeRoutes");
const ingredientRoutes = require("./routes/ingredientRoutes");
const mealPlanRoutes = require("./routes/mealPlanRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "8mb" }));

// Serve uploaded recipe images statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/nutritionist", nutritionistRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/meal-plans", mealPlanRoutes);
app.use("/api/uploads", uploadRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("MealMate Backend is Running!");
});

// Test database connection
app.get("/test-db", async (req, res) => {
    try {
        const result = await db.query("SELECT NOW()");

        res.status(200).json({
            success: true,
            message: "Database connected successfully!",
            time: result.rows[0].now
        });

    } catch (error) {
        console.error("Database connection error: ", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
