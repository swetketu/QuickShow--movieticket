import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import { isDbConnected } from "../config/db.js";

export const createBooking = async (req, res) => {
    try {
        if(!isDbConnected()) {
            return res.json({ success: false, message: "Booking is unavailable while the server is running in offline mode." });
        }

        const { showId, seats = [] } = req.body;
        const userId = req.auth().userId;

        // Check if seats are available
        const show = await Show.findById(showId);
        if (!show) {
            return res.json({ success: false, message: "Show not found" });
        }
        if (!Array.isArray(seats) || seats.length === 0) {
            return res.json({ success: false, message: "Please select at least one seat" });
        }

        const occupiedSeats = show.occupiedSeats || {};
        const conflictingSeats = seats.filter(seat => occupiedSeats[seat]);
        if (conflictingSeats.length > 0) {
            return res.json({ success: false, message: `Seats already booked: ${conflictingSeats.join(', ')}` });
        }
        const amount = show.showPrice * seats.length;

        // Create booking
        const booking = await Booking.create({
            user: userId,
            show: showId,
            bookedSeats: seats,
            amount,
            isPaid: true // Assuming payment is handled
        });

        // Update occupied seats
        seats.forEach(seat => {
            occupiedSeats[seat] = true;
        });
        show.occupiedSeats = occupiedSeats;
        await show.save();

        res.json({ success: true, booking });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

export const getOccupiedSeats = async (req, res) => {
    try {
        if(!isDbConnected()) {
            return res.json({ success: true, occupiedSeats: {}, fallback: true });
        }

        const { showId } = req.params;
        const show = await Show.findById(showId);
        if (!show) {
            return res.json({ success: false, message: "Show not found" });
        }
        res.json({ success: true, occupiedSeats: show.occupiedSeats || {} });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};
