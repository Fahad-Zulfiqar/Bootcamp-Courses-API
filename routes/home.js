import path from "path";
import { Router } from "express";

const router = Router();
const __dirname = path.resolve();
router.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

export default router;
