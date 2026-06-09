import stripe from "stripe";
import Booking from '../models/Booking.js'

export const stripeWebhooks = async (requestAnimationFrame, response) => {
    const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);
    const sig = requestAnimationFrame.headers["stripe-signature"];

    let event;

    try{
        event = stripeInstance.webhooks.constructEvent(request.body, sig, process.env.STRIPE_WEBHOOKS_SECRET)
    } catch(error) {
        return response.status(400).send(`Webhook Error: ${error.message}`);
    }
    try {
        switch(event.type) {
            case "payment_intent.succeeded": {
                const paymentIntent = event.data.object;
                const sessionList = await stripeInstance.checkout.sessions.list({
                    payment_intend: paymentIntent.id
                })

                const session = sessionList.data[0];
                const { bookingId} = session.metadata;

                await Booking.findByIdAndUpdate(bookingId, {
                    isPaid: true,
                    paymentLink: ""
                }) 

                await inngest.send({
                    name: "app/show.booked",
                    data: { bookingId}
                })

                break;
            }

            default:
                console.log('Unhaled event type:', event.type)
        }
        response.json({recieved: true})

    } catch(error) {
        console.error("webhook Processing error:" ,err);
        response.status(500).send("Internal Server Error");
    }
}