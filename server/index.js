import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "127.0.0.1";

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, HOST, () => {
      console.log(
        `CloudPulse API running at http://${HOST}:${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "Failed to start CloudPulse:",
      error.message
    );

    process.exit(1);
  }
};

startServer();