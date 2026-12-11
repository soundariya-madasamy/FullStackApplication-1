import { Router } from "express";
import upload from "../middleware/upload.middleware.js";
import {
  createInvoice,
  editInvoice,
  getInvoiceByUniqueId,
  getInvoices,
  removeInvoice,
} from "../controllers/invoice.controller.js";

const router = Router();

router.get("/", getInvoices);
router.get("/:id", getInvoiceByUniqueId);
router.post("/", upload.single("file"), createInvoice);
router.put("/:id", upload.single("file"), editInvoice);
router.delete("/:id", removeInvoice);

export default router;
