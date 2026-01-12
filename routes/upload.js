import path from "path";
import express from "express";
import multer from "multer";
import Bootcamp from "../models/Bootcamp.js";

// Router setup
const router = express.Router();

// Storage configuration for Multer
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, path.resolve("public", "uploads")); // specify upload folder
  },
  filename(req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`); // use current timestamp and original name
  },
});

// Check file type for image validation
const checkFileType = (file, cb) => {
  const fileTypes = /jpg|jpeg|png/;
  const extName = fileTypes.test(path.extname(file.originalname).toLowerCase());
  const mimeType = fileTypes.test(file.mimetype);

  if (extName && mimeType) {
    return cb(null, true); // valid file
  } else {
    cb(new Error("Images only!")); // invalid file
  }
};

// Initialize multer with the configuration
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // file size limit (10MB)
  fileFilter: checkFileType, // set file type filter
}).single("image"); // single image upload

// Route to upload image to bootcamp
router.put("/:id/photo", async (req, res, next) => {
  try {
    const bootcamp = await Bootcamp.findById(req.params.id);

    if (!bootcamp) {
      return res
        .status(404)
        .json({ message: `No bootcamp with the id of ${req.params.id}` });
    }

    // Upload the image
    upload(req, res, async function (err) {
      if (err) {
        // Enhanced error handling
        return res.status(400).json({
          message: err.message || "Error uploading file",
          errorDetails: err,
        });
      }

      // Update bootcamp with the new photo path
      await Bootcamp.findByIdAndUpdate(req.params.id, { photo: req.file.path });

      return res.status(200).json({
        message: "Image uploaded successfully",
        image: `/uploads/${req.file.filename}`,
      });
    });
  } catch (error) {
    console.error("Error in photo upload:", error);
    return res
      .status(500)
      .json({ message: "Server error, please try again later." });
  }
});

export default router;
