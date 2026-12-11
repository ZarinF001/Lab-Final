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
  if (error?.name === "ValidationError") {
    return res.status(400).json({ message: "The submitted information is not valid." });
  }
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status === 500) console.error(error);
  const body = {
    message: status === 500 ? "An unexpected server error occurred." : error.message
  };
  if (status !== 500 && error.errors) body.errors = error.errors;
  return res.status(status).json(body);
});

export default app;
