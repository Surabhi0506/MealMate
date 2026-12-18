
const jwt = require("jsonwebtoken");

// Verify user token
const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Please login."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

// Allow only customers
const verifyCustomer = (req, res, next) => {
    if (req.user.role !== "customer") {
        return res.status(403).json({
            success: false,
            message: "Access allowed only for customers"
        });
    }

    next();
};

module.exports = {
    verifyToken,
    verifyCustomer
};
