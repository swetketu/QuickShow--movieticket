import express from 'express';
import { protect } from '../middleware/auth.js';
import { isAdmin, getDashboardStats, getAllShows, getAllBookings } from '../controllers/adminController.js';

const adminRouter = express.Router();

adminRouter.get('/is-admin', protect, isAdmin)
adminRouter.get('/dashboard', protect, getDashboardStats)
adminRouter.get('/add-shows', protect, getAllShows)
adminRouter.get('/all-bookings', protect, getAllBookings)

export default adminRouter;