import { Router } from "express";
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
router.post("/", createInvoice);
router.put("/:id", editInvoice);
router.delete("/:id", removeInvoice);

export default router;
