import jwt from "jsonwebtoken";
import asyncHandler from "./async.js";
import User from "../models/User.js";

//protect route
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  // make sure token exists
  if (!token) {
    res.status(401);
    throw new Error("No authorize user to access this route");
  }

  try {
    // verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log(decoded);
    req.user = await User.findById(decoded.id);
    next();
  } catch (error) {
    res.status(401);
    throw new Error("No authorize user to access this route");
  }
});

// grant access to specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error(
        `User role ${req.user.role} is not authorize to access this route`
      );
    }
    next();
  };
};

export { protect, authorize };
