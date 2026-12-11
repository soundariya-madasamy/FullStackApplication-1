import express from "express";
import cors from "cors";
import router from "./routes/invoice.routes.js";
import documentRoutes from "./routes/document.routes.js";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Invoice API is running",
  });
});

app.use("/api/invoices", router);
app.use("/api", documentRoutes);

export default app;
