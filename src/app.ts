import express from "express";
import { env } from "./config/environment.js";
import { initializeIrrigationSystem } from "./modules/irrigation/irrigation.controller.js";

const app = express();
const PORT = env.PORT;

app.get("/", (req, res) => {
  res.send("Smart Irrigation Backend is running.");
});

app.listen(PORT, () => {
  console.log(`🚀 Express server running on port ${PORT}`);
  initializeIrrigationSystem();
});
