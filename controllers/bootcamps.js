import path from "path";
import multer from "multer";
import asyncHandler from "../middleware/async.js";
import Bootcamp from "../models/Bootcamp.js";

// Multer configuration for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.FILE_UPLOAD_PATH); // Define the upload folder
  },
  filename: (req, file, cb) => {
    // Create a custom filename for the file
    cb(null, `photo_${req.params.id}${path.extname(file.originalname)}`);
  },
});

// File filter to ensure only image files are uploaded
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image")) {
    cb(null, true); // Accept the file
  } else {
    cb(new Error("Please upload an image file"), false); // Reject the file
  }
};

// Create the Multer upload middleware
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: process.env.MAX_FILE_UPLOAD }, // Limit the file size
});

// desc    all bootcamps
// route   GET /api/v1/bootcamps
// access  Public
const getBootcamps = asyncHandler(async (req, res) => {
  res.status(200).json(res.AdvancedResults);

  // res.status(200).json({ sucess: true, msg: "Show all bootcamps" });
});

// desc    single bootcamps
// route   GET /api/v1/bootcamps/:id
// access  Public
const getBootcamp = asyncHandler(async (req, res) => {
  const bootcamp = await Bootcamp.findById(req.params.id);

  if (bootcamp) {
    res.status(200).json({ sucess: true, data: bootcamp });
  } else {
    res.status(404);
    throw new Error("Bootcamp not found");
  }
  // res.status(200).json({ sucess: true, msg: `show bootcamp ${req.params.id}` });
});

// desc    create bootcamp
// route   POST /api/v1/bootcamps/:id
// access  Private
const createBootcamp = asyncHandler(async (req, res) => {
  req.body.user = req.user.id;

  const publishedBootcamp = await Bootcamp.findOne({ user: req.user.id });

  if (publishedBootcamp && req.user.role !== "admin") {
    res.status(400);
    throw new Error(
      `The user with Id ${req.user.id} has already published a bootcamp`
    );
  }

  const bootcamp = await Bootcamp.create(req.body);

  res.status(201).json({
    sucess: true,
    data: bootcamp,
  });

  // console.log(req.body);
  // res.status(200).json({ sucess: true, msg: "create new bootcamp" });
});

// desc    update bootcamp
// route   PUT /api/v1/bootcamps/:id
// access  Private
const updateBootcamp = asyncHandler(async (req, res) => {
  let bootcamp = await Bootcamp.findById(req.params.id);
  if (!bootcamp) {
    res.status(400);
    throw new Error("not updated");
  }

  // make sure user is bootcamp owner
  if (bootcamp.user.toString() !== req.user.id && req.user.role !== "admin") {
    res.status(401);
    throw new Error(
      `User ${req.params.id} is not authorized to update this bootcamp`
    );
  }

  bootcamp = await Bootcamp.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ sucess: true, data: bootcamp });

  // res
  //   .status(200)
  //   .json({ sucess: true, msg: `update bootcamp ${req.params.id}` });
});

// desc    remove bootcamp
// route   DELETE /api/v1/bootcamps/:id
// access  Pivate
const deleteBootcamp = asyncHandler(async (req, res) => {
  const bootcamp = await Bootcamp.findById(req.params.id);

  if (!bootcamp) {
    return res
      .status(404)
      .json({ success: false, message: "Bootcamp not found" });
  }

  // make sure user is bootcamp owner
  if (bootcamp.user.toString() !== req.user.id && req.user.role !== "admin") {
    res.status(401);
    throw new Error(
      `User ${req.params.id} is not authorized to delete this bootcamp`
    );
  }

  // Use deleteOne() instead of remove()
  bootcamp.deleteOne();

  res.status(200).json({ success: true, data: {} });
});

// @desc      Upload photo for bootcamp
// @route     PUT /api/v1/bootcamps/:id/photo
// @access    Private
const bootcampPhotoUpload = asyncHandler(async (req, res) => {
  const bootcamp = await Bootcamp.findById(req.params.id);

  if (!bootcamp) {
    res.status(404);
    throw new Error(`Bootcamp not found with id of ${req.params.id}`);
  }

  // make sure user is bootcamp owner
  if (bootcamp.user.toString() !== req.user.id && req.user.role !== "admin") {
    res.status(401);
    throw new Error(
      `User ${req.params.id} is not authorized to delete this bootcamp`
    );
  }

  // Ensure the file was uploaded
  if (!req.file) {
    res.status(400);
    throw new Error("Please upload a file");
  }

  // Update bootcamp with the new photo filename
  const fileName = req.file.filename;

  await Bootcamp.findByIdAndUpdate(req.params.id, { photo: fileName });

  res.status(200).json({
    success: true,
    data: fileName,
  });
});

export {
  getBootcamps,
  getBootcamp,
  createBootcamp,
  updateBootcamp,
  deleteBootcamp,
  upload,
  bootcampPhotoUpload,
};
