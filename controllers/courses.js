import asyncHandler from "../middleware/async.js";
import Course from "../models/Course.js";
import Bootcamp from "../models/Bootcamp.js";

// desc    Get courses
// route   GET /api/v1/courses
// route   GET /api/v1/bootcamps/:bootcampId/courses
// access  Public
const getCourses = asyncHandler(async (req, res) => {
  if (req.params.bootcampId) {
    const courses = await Course.find({ bootcamp: req.params.bootcampId });
    return res.status(200).json({
      success: true,
      count: courses.length,
      data: courses,
    });
  } else {
    res.status(200).json(res.AdvancedResults);
  }
});

// desc    Get a single course
// route   GET /api/v1/courses/:id
// access  Public
const getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate({
    path: "bootcamp",
    select: "name description",
  });

  if (!course) {
    res.status(404);
    throw new Error(`No course with the id of ${req.params.id}`);
  }

  res.status(200).json({
    success: true,
    data: course,
  });
});

// desc    Create a course
// route   POST /api/v1/bootcamps/:bootcampId/course
// access  Private
const addCourse = asyncHandler(async (req, res) => {
  req.body.bootcamp = req.params.bootcampId;
  req.body.user = req.user.id;

  const bootcamp = await Bootcamp.findById(req.params.bootcampId);

  if (!bootcamp) {
    res.status(404);
    throw new Error(`No bootcamp with the id of ${req.params.bootcampId}`);
  }

  // make sure user is bootcamp owner
  if (bootcamp.user.toString() !== req.user.id && req.user.role !== "admin") {
    res.status(401);
    throw new Error(
      `User ${req.user.id} is not authorized to add a course this bootcamp id ${bootcamp._id}`
    );
  }

  const course = await Course.create(req.body);

  res.status(201).json({
    success: true,
    data: course,
  });
});

// desc    update a course
// route   PUT /api/v1/courses/:id
// access  Private
const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!course) {
    res.status(404);
    throw new Error(`No course with the id of ${req.params.id}`);
  }

  // make sure user is course owner
  if (course.user.toString() !== req.user.id && req.user.role !== "admin") {
    res.status(401);
    throw new Error(
      `User ${req.user.id} is not authorized to update course ${course._id}`
    );
  }

  res.status(200).json({
    success: true,
    data: course,
  });
});

// desc    delete course
// route   DELETE /api/v1/courses/:id
// access  Private
const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);

  if (!course) {
    res.status(404);
    throw new Error(`No course with the id of ${req.params.id}`);
  }

  // make sure user is course owner
  if (course.user.toString() !== req.user.id && req.user.role !== "admin") {
    res.status(401);
    throw new Error(
      `User ${req.user.id} is not authorized to delete course ${course._id}`
    );
  }

  course.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

export { getCourses, getCourse, addCourse, updateCourse, deleteCourse };
