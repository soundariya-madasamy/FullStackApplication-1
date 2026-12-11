import { Router } from "express";
import upload from "../middleware/upload.middleware.js";
import {
  uploadInvoiceDocument,
  viewDocument,
  downloadDocument,
} from "../controllers/document.controller.js";

const router = Router();

router.post(
  "/invoices/:id/documents",
  upload.single("file"),
  uploadInvoiceDocument,
);

router.get("/documents/:id/view", viewDocument);

router.get("/documents/:id/download", downloadDocument);

export default router;
