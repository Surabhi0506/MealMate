
require("dotenv").config();

const transporter = require("./config/email");

async function sendTestEmail() {
    try {
        // Check Gmail connection
        await transporter.verify();

        console.log("Gmail connection successful!");

        // Send a test email to yourself
        const info = await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER,
            subject: "MealMate Email Test",
            text: "Hello! Your MealMate email service is working successfully."
        });

        console.log("Test email sent successfully!");
        console.log("Message ID:", info.messageId);

    } catch (error) {
        console.log("Email error:", error.message);
    }
}

sendTestEmail();
