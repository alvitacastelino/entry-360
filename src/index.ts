import * as dotenv from "dotenv";
dotenv.config();

import path from "path";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import compression from "compression";
import cron from "node-cron";

import { databaseConnection } from "./config/database";
import { shouldCompress } from "./config/compression";
import { errorHandler } from "./middleware/errorHandler";

import announcementRoutes from "./routes/announcementRoutes";
import buildingExpenseRoutes from "./routes/buildingExpenseRoutes";
import buildingManagerRoutes from "./routes/buildingManagerRoutes";
import buildingRoutes from "./routes/buildingRoutes";
import incidentRoutes from "./routes/incidentRoutes";
import maintenanceRoutes from "./routes/maintenanceRoutes";
import ownerRoutes from "./routes/ownerRoutes";
import rentRoutes from "./routes/rentRoutes";
import residentRoutes from "./routes/residentRoutes";
import securityOfficerRoutes from "./routes/securityOfficerRoutes";
import superAdminRoutes from "./routes/superAdminRoutes";
import unitExpenseRoutes from "./routes/unitExpenseRoutes";
import unitRoutes from "./routes/unitRoutes";
import uploadRoute from "./routes/uploadRoutes";
import visitorRoutes from "./routes/visitorRoutes";

import { generateMonthlyRents } from "./services/rentService";

const app = express();

app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(compression({ filter: shouldCompress, level: 6 }));
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "http://127.0.0.1:5500",
      "https://entry360-reset-password.vercel.app",
      "https://entry360-super-admin.vercel.app",
      "https://entry360-building-manager.vercel.app",
    ],
  })
);

app.get("/", (req: Request, res: Response) => {
  res.send("API is running");
});

app.use(uploadRoute);
app.use("/announcement", announcementRoutes);
app.use("/building-expense", buildingExpenseRoutes);
app.use("/building-manager", buildingManagerRoutes);
app.use("/building", buildingRoutes);
app.use("/incident", incidentRoutes);
app.use("/maintenance", maintenanceRoutes);
app.use("/owner", ownerRoutes);
app.use("/rent", rentRoutes);
app.use("/resident", residentRoutes);
app.use("/security-officer", securityOfficerRoutes);
app.use("/super-admin", superAdminRoutes);
app.use("/unit-expense", unitExpenseRoutes);
app.use("/unit", unitRoutes);
app.use("/visitor", visitorRoutes);

app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use(errorHandler);

const startServer = async () => {
  try {
    await databaseConnection();

    cron.schedule(
      "0 0 1 * *",
      async () => {
        try {
          const count = await generateMonthlyRents();
          console.log(
            `[RentJob] Created ${count} rent entries for ${new Date().toISOString()}`
          );
        } catch (err) {
          console.error("[RentJob] Error generating monthly rents:", err);
        }
      },
      {
        timezone: "Asia/Kolkata",
      }
    );

    const port = process.env.PORT;
    app.listen(port, () => {
      console.log(`Server Listening @ ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
