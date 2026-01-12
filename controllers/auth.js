import crypto from "crypto";
import asyncHandler from "../middleware/async.js";
import sendEmail from "../utils/sendMail.js";
import User from "../models/User.js";


// desc register user
// POST /api/v1/auth/register
// access Public

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    role,
  });

  // Create token
  //   const token = user.getSignJwtToken();
  //   res.status(201).json({ success: true, token, data: user });

  sendTokenResponse(user, 200, res);
});

// desc login user
// POST /api/v1/auth/register
// access Public

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // email & password validation
  if (!email || !password) {
    res.status(400);
    throw new Error("Please enter an email and password");
  }

  const user = await User.findOne({ email }).select("+password");

  // checking user credentials
  if (!user) {
    res.status(401);
    throw new Error("Invalid user credentials!");
  }

  // check if password matches
  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    res.status(401);
    throw new Error("Invalid user credentials!");
  }

  //   // Create token
  //   const token = user.getSignJwtToken();
  //   res.status(200).json({ success: true, token, data: user });

  sendTokenResponse(user, 200, res);
});

// desc Get current loggged in user
// GET /api/v1/auth/me
// access Private
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    data: user,
  });
});

// desc Update User Details
// PUT /api/v1/auth/updatedetails
// access Private
const updateDetails = asyncHandler(async (req, res) => {
  const fieldsToUpdate = {
    name: req.body.name,
    email: req.body.email,
  };

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: user,
  });
});

// desc update pssword
// PUT /api/v1/auth/updatepassword
// access Private
const updatePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("+password");

  if (!(await user.matchPassword(req.body.currentPassword))) {
    res.status(401);
    throw new Error("Password is incorrect!");
  }

  user.password = req.body.newPassword;
  await user.save();

  sendTokenResponse(user, 200, res);
});

// desc forgot a password
// POST /api/v1/auth/forgotpassword
// access PUblic
const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    res.status(404);
    throw new Error("There is no user with that email!");
  }

  //get reset token
  const resetToken = user.getResetToken();

  // console.log(resetToken);

  await user.save({ validateBeforeSave: false });

  //create reset url
  const resetUrl = `${req.protocol}://${req.get(
    "host"
  )}/api/v1/auth/resetpassword/${resetToken}`;

  const message = `You are receiving this email because you (or someone else) has requested the reset of a password. Please make a PUT request to: \n\n ${resetUrl}`;

  try {
    await sendEmail({
      email: user.email,
      subject: "Password reset token",
      message,
    });

    res.status(200).json({ success: true, data: "email sent" });
  } catch (error) {
    console.log(error);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save({ validateBeforeSave: false });

    res.status(500).json({ success: false, message: "Failed to send email" });
  }

  res.status(200).json({
    success: true,
    data: user,
  });
});

// desc Reset password
// PUT /api/v1/auth/resetpassword/:resetpassword
// access Public
const resetpassword = asyncHandler(async (req, res) => {
  //get hash token
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(req.params.resettoken)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error("Invalid token!!");
  }

  //set new password
  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res);
});

// helper function to store token in cookies
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignJwtToken();

  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
  };

  if (process.env.NODE_ENV === "production") {
    options.secure = true;
  }

  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    token,
  });
};
export { register, login, getMe, forgotPassword, resetpassword, updateDetails, updatePassword };
