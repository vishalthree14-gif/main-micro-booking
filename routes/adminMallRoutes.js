import express from 'express';
import { createMall, getMalls, getMallById, deleteMall  } from "../controller/adminMallController.js";

import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.post("/add", authMiddleware(["admin"]), createMall);
router.get("/getMalls", getMalls);


router.get("/malls/:id", authMiddleware(["admin"]), getMallById);

router.delete("/mall/:id", authMiddleware(["admin"]), deleteMall);


export default router;
