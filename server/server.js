import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import dotenv from "dotenv"
import connectDB from './config/db.js';
import { clerkMiddleware } from '@clerk/express'
import { serve } from "inngest/express";
import {inngest, functions } from "./config/inngest/index.js"
import showRouter from './routes/showRoutes.js';
import bookingRouter from './routes/bookingRouters.js';
import adminRouter from './routes/adminRoutes.js';
import UserRouter from './routes/userRoutes.js';
import { stripeWebhooks } from './controllers/stripeWebhooks.js';


dotenv.config()

const app = express();
const port = Number(process.env.PORT || 3000);

const hasDatabase = await connectDB()

app.use('/api/stripe', express.raw({type: 'application/json'}), stripeWebhooks) 


app.use(express.json())
app.use(cors())
app.use(clerkMiddleware())
//API Routes
app.get('/', (req, res) => res.send('server Is Live!'))
app.use('/api/inngest', serve({client: inngest, functions}))
app.use('/api/show', showRouter)
app.use('/api/booking', bookingRouter)
app.use('/api/admin', adminRouter)
app.use('/api/user', UserRouter)


app.get("/health",(req,res,next)=>
{
    res.send(`Server is running${hasDatabase ? "" : " (offline fallback mode)"}`)
})

app.listen(port, ()=> console.log(`server listening at http://localhost:${port}`));
