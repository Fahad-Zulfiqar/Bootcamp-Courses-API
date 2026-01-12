import asyncHandler from "../middleware/async.js";
import Bootcamp from "../models/Bootcamp.js";
import Review from "../models/Review.js";

// desc    Get reviews
// route   GET /api/v1/reviews
// route   GET /api/v1/bootcamps/:bootcampId/reviews
// access  Public
const getReviews = asyncHandler(async (req, res) => {
  if (req.params.bootcampId) {
    const reviews = await Review.find({ bootcamp: req.params.bootcampId });
    return res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } else {
    res.status(200).json(res.AdvancedResults);
  }
});

// desc    Get single review
// route   GET /api/v1/reviews/:id
// access  Public
const getReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id).populate({
    path: "bootcamp",
    select: "name description",
  });

  if (!review) {
    res.status(404);
    throw new Error(`No review found with id of ${req.params.id}`);
  }

  res.status(200).json({
    success: true,
    count: review.length,
    data: review,
  });
});

// desc    Add review
// route   POST /api/v1/bootcamps/:bootcampId/reviews
// access  Private
const addReview = asyncHandler(async (req, res) => {
  req.body.bootcamp = req.params.bootcampId;
  req.body.user = req.params.id;

  const bootcamp = await Bootcamp.findById(req.params.bootcampId);

  if (!bootcamp) {
    res.status(404);
    throw new Error(`No bootcamp with id of ${req.params.bootcampId}`);
  }

  const review = await Review.create(req.body);

  res.status(200).json({
    success: true,
    data: review,
  });
});

// desc    Update review
// route   PUT /api/v1/reviews/:id
// access  Private
const updateReview = asyncHandler(async (req, res) => {
  let review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error(`No review with id of ${req.params.id}`);
  }

  if (review.user.toString() !== req.user.id && req.user.role !== "admin") {
    res.status(401);
    throw new Error(`Not authorize user to update review`);
  }

  review = await Review.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: review,
  });
});

// desc    Delete review
// route   DELETE /api/v1/reviews/:id
// access  Public
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error(`No review with id of ${req.params.id}`);
  }

  if (review.user.toString() !== req.user.id && req.user.role !== "admin") {
    res.status(401);
    throw new Error(`Not authorize user to update review`);
  }

  await review.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

export { getReviews, getReview, addReview, updateReview, deleteReview };
