require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/database");

async function startServer() {
    try {
        await connectDB();

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (err) {
        console.error("❌ Database connection failed:");
        console.error(err.message);
        process.exit(1);
    }
}

startServer();