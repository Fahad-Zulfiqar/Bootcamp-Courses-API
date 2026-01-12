import mongoose from "mongoose";
import dotenv from "dotenv";
import colors from "colors";
import connectDB from "./config/db.js";
//load samples data
import { bootcamps } from "./_data/bootcamps.js";
import { courses } from "./_data/courses.js";
import { users } from "./_data/users.js";
import { reviews } from "./_data/reviews.js";
//load models
import Bootcamp from "./models/Bootcamp.js";
import Course from "./models/Course.js";
import User from "./models/User.js";
import Review from "./models/Review.js";

dotenv.config({ path: "./config/.env" });

connectDB();

const importData = async () => {
  try {
    // await Bootcamp.deleteMany();
    // await Course.deleteMany();
    const sampleBootcamps = bootcamps.map((bootcamp) => {
      return { ...bootcamp };
    });
    const samplecourses = courses.map((course) => {
      return { ...course };
    });
    const sampleusers = users.map((user) => {
      return { ...user };
    });
    const samplereviews = reviews.map((review) => {
      return { ...review };
    });
    await Bootcamp.create(sampleBootcamps);
    await Course.create(samplecourses);
    await User.create(sampleusers);
    await Review.create(samplereviews);
    console.log("Data imported!".green.inverse);
    process.exit();
  } catch (error) {
    console.error(`${error}`.red.inverse);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await Bootcamp.deleteMany();
    await Course.deleteMany();
    await User.deleteMany();
    await Review.deleteMany();
    console.log("Data destroy!".red.inverse);
    process.exit();
  } catch (error) {
    console.error(`${error}`.red.inverse);
    process.exit(1);
  }
};

if (process.argv[2] === "-d") destroyData();
else importData();
