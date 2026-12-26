require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/database");

async function startServer() {
    try {
        await connectDB();
        app.listen(3000, () => {
            console.log("Server is running on port 3000");
        });
    } catch (err) {
        console.error("❌ Database connection failed:");
        console.error(err.message);
        process.exit(1);
    }
}

startServer();
