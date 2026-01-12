import { Router } from "express";
import {
  register,
  login,
  getMe,
  forgotPassword,
  resetpassword,
  updateDetails,
  updatePassword,
} from "../controllers/auth.js";
import { protect } from "../middleware/auth.js";
const router = Router();

router.route("/register").post(register);
router.route("/login").post(login);
router.route("/me").get(protect, getMe);
router.route("/updatedetails").put(protect, updateDetails);
router.route("/updatepassword").put(protect, updatePassword);
router.route("/forgotpassword").post(forgotPassword);
router.route("/resetpassword/:resettoken").put(resetpassword);

export default router;
