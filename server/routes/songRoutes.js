
import { Router } from "express";

import authCtrl from "../controllers/auth.controller.js";

import {
  getSongs,
  getSongById,
  createSong,
  updateSong,
  deleteSong,
  searchSpotify
} from "../controllers/songController.js";

const router = Router();

// Public routes — anyone can browse songs
router.get("/search", searchSpotify);
router.get("/", getSongs);
router.get("/:id", getSongById);

// Protected routes — authentication required
router.post("/", authCtrl.requireSignin, createSong);
router.put("/:id", authCtrl.requireSignin, updateSong);
router.delete("/:id", authCtrl.requireSignin, deleteSong);

export default router;
