import express from "express";
import cors from "cors";

import globalErrorHandler from "./middleware/error.middleware";
import notFoundHandler from "./middleware/not-found.middleware";
import authRoutes from "./modules/auth/routes/auth.routes";
import eventRoutes from "./modules/event/routes/event.routes";
import bookingRoutes from "./modules/booking/routes/booking.routes";
const app = express();

//Global middlewares
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);
app.use(express.urlencoded({ extended: true }));

//Health check
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EventHive API",
    data: null,
  });
});

//404 handler
app.use(notFoundHandler);

//Global error handler
app.use(globalErrorHandler);

export default app;
