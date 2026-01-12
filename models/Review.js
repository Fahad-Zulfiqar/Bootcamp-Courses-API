import { Schema, model } from "mongoose";

const reviewSchema = new Schema(
  {
    title: {
      type: String,
      trim: true,
      required: [true, "Please add a course title"],
      maxlength: 100,
    },
    text: {
      type: String,
      required: [true, "Please add some text"],
    },
    rating: {
      type: Number,
      min: 1,
      max: 10,
      required: [true, "Please add a rating between 1 and 10"],
    },
    bootcamp: {
      type: Schema.ObjectId,
      ref: "Bootcamp",
    },
    user: {
      type: Schema.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

//Prevent user for submitting more than one review per bootcamp
reviewSchema.index({ bootcamp: 1, user: 1 }, { unique: true });

//static method to get avg rating of bootcamp
reviewSchema.statics.getAverageRating = async function (bootcampId) {
  console.log(`Calculating avg Rating`.blue);

  const obj = await this.aggregate([
    {
      $match: { bootcamp: bootcampId },
    },
    {
      $group: {
        _id: "$bootcamp",
        averageRating: { $avg: "$rating" },
      },
    },
  ]);

  // console.log(obj);
  try {
    await this.model("Bootcamp").findByIdAndUpdate(bootcampId, {
      averageRating: obj[0].averageRating,
    });
  } catch (error) {
    console.error(error);
  }
};

// call getAverageRating after save
reviewSchema.post("save", function () {
  this.constructor.getAverageRating(this.bootcamp);
});

// call getAverageRating before save
reviewSchema.pre("deleteOne", { document: true, query: false }, function () {
  this.constructor.getAverageRating(this.bootcamp);
});

const Review = model("Review", reviewSchema);

export default Review;
