import { clerkClient } from "@clerk/express";
import Booking from "../models/Booking.js";
import { Movie } from "../models/Movie.js";
import { isDbConnected } from "../config/db.js";

export const getUserBookings = async (req, res) => {
    try {
        if(!isDbConnected()) {
            return res.json({success: true, bookings: [], fallback: true});
        }

        const user = req.auth().userId;

        const bookings = await Booking.find({user}).populate({
            path: "show",
            populate: {path: "movie"}
        }).sort({createdAt: -1})
        res.json({success: true, bookings})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message});
    }
}

export const updateFavourite = async (req,res) => {
    try{
        const { movieId } = req.body;
        const userId = req.auth().userId;

        const user = await clerkClient.users.getUser(userId)

        if(!user.privateMetadata.favourites) {
            user.privateMetadata.favourites = [];
        }

        if(!user.privateMetadata.favourites.includes(movieId)) {
            user.privateMetadata.favourites.push(movieId);
        } else {
            user.privateMetadata.favourites = user.privateMetadata.favourites.filter(item => item !== movieId);
        }
        await clerkClient.users.updateUser(userId, {privateMetadata: user.privateMetadata})

        res.json({success: true, message: "Favourites movies Updated"})
    } catch (error) {
        console.log(error.message);
        res.json({success: false, message: error.message});
    }
}

export const getFavourites = async (req, res) => {
    try{
        if(!isDbConnected()) {
            return res.json({success: true, movies: [], fallback: true});
        }

        const user = await clerkClient.users.getUser(req.auth().userId);
        const favourites = user.privateMetadata.favourites || [];

        const movies = await Movie.find({_id: {$in: favourites}});

        res.json({success: true, movies})
    } catch(error) {
        console.log(error.message);
        res.json({success: false, message: error.message});
    }
}
