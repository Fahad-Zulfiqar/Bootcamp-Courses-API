import path from "path";
import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
// import fileUpload from "express-fileupload";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import cookieParser from "cookie-parser";
import colors from "colors";
import cors from "cors";
import morgan from "morgan";

// Routes
import bootcamps from "./routes/bootcamps.js";
import courses from "./routes/courses.js";
import auth from "./routes/auth.js";
import reviews from "./routes/reviews.js";
import home from "./routes/home.js";
// import uploadFile from "./routes/upload.js";

// Load environment variables
dotenv.config({ path: "./config/.env" });

// Connect to database
connectDB();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(express.json()); // Body parser for JSON requests
app.use(cookieParser());
app.use(cors()); // Enable cross-origin requests
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev")); // Logging in development mode
}

// app.use(fileUpload());

// Mount routes
app.use(home);
app.use("/api/v1/bootcamps", bootcamps);
app.use("/api/v1/courses", courses);
app.use("/api/v1/reviews", reviews);
app.use("/api/v1/auth", auth);
// app.use("/api/v1/bootcamps", uploadFile);

// Set up static file serving for uploaded images
const __dirname = path.resolve();
// const uploadsPath = path.join(__dirname, "public");
app.use("/uploads", express.static(path.join(__dirname, "public", "uploads"))); // Serve static files from the 'Upload' folder

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start the server
app.listen(port, () => {
  console.log(
    `Server running in ${process.env.NODE_ENV} mode on port ${port}`.gray.bold
  );
});
