import authCtrl from "../controllers/auth.controller.js";
import { Router } from "express";
import {
  getSongs, getSongById, createSong, updateSong, deleteSong, searchSpotify
} from "../controllers/songController.js";

const router = Router();

router.get("/search", searchSpotify);

router.route("/").get(getSongs).post(authCtrl.requireSignin, createSong);
router.route("/:id").get(getSongById).put(authCtrl.requireSignin, updateSong).delete(authCtrl.requireSignin, deleteSong);

export default router;