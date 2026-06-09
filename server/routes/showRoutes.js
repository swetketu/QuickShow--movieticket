import express from "express";
import { getNowPlayingMovies, addShow, getShows, getShow } from "../controllers/showControllers.js";
import { protect } from "../middleware/auth.js";

const showRouter = express.Router();

// Public endpoint - no auth required
showRouter.get('/now-playing', getNowPlayingMovies)
// Protected endpoints
showRouter.post('/add', protect, addShow)
showRouter.get("/all", getShows)
showRouter.get("/:movieId", getShow)

export default showRouter;