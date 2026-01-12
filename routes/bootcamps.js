import { Router } from "express";
import {
  getBootcamps,
  getBootcamp,
  createBootcamp,
  updateBootcamp,
  deleteBootcamp,
  upload,
  bootcampPhotoUpload,
} from "../controllers/bootcamps.js";
//includes other resource routers
import coursesRouter from "./courses.js";
import reviewsRouter from "./reviews.js";

//model & middleware
import Bootcamp from "../models/Bootcamp.js";
import advancedResults from "../middleware/advancedResults.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

//Re-route into other resource router
router.use("/:bootcampId/courses", coursesRouter);
router.use("/:bootcampId/reviews", reviewsRouter);

router
  .route("/")
  .get(advancedResults(Bootcamp, "courses"), getBootcamps)
  .post(protect, authorize("publisher", "admin"), createBootcamp);
router
  .route("/:id")
  .get(getBootcamp)
  .put(protect, updateBootcamp)
  .delete(protect, deleteBootcamp);

router
  .route("/:id/photo")
  .put(protect, upload.single("file"), bootcampPhotoUpload);

export default router;
