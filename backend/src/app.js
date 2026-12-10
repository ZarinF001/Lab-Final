import cors from "cors";
import express from "express";
import { config } from "./config/env.js";
import apiRouter from "./routes/api.js";

const app = express();
app.use(cors({ origin: config.frontendUrl }));
app.use(express.json({ limit: "20kb" }));
app.use("/api", apiRouter);
app.use((_req, res) => res.status(404).json({ message: "Route not found." }));
app.use((error, _req, res, _next) => {
  console.error(error);
  const status = Number.isInteger(error.status) ? error.status : 500;
  return res.status(status).json({
    message: status === 500 ? "An unexpected server error occurred." : error.message
  });
});

export default app;
