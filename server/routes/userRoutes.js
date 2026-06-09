import express from 'express';
import {getFavourites, getUserBookings, updateFavourite } from '../controllers/userController.js';

const UserRouter = express.Router();

UserRouter.get('/bookings', getUserBookings)
UserRouter.post('/update-favourite', updateFavourite)
UserRouter.get('/favourite', getFavourites)

export default UserRouter