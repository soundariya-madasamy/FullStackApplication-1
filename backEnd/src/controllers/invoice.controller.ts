import type { Request, Response } from "express";
import {
  addInvoice,
  deleteInvoice,
  getAllInvoices,
  getInvoiceById,
  updateInvoice,
} from "../services/invoice.services.js";
import type { InvoiceInput } from "../interfaces.js";
import pool from "../config/db.js";
import fs from "node:fs/promises";

export const getInvoices = async (_req: Request, res: Response) => {
  try {
    const invoicesList = await getAllInvoices();

    res.status(200).json({
      data: invoicesList,
      message: "Invoices retrieved successfully",
      success: true,
    });
  } catch (error) {
    console.error("Error fetching invoices:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve invoices",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getInvoiceByUniqueId = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid Invoice ID",
      });
      return;
    }

    const invoice = await getInvoiceById(id);

    if (!invoice) {
      res.status(404).json({
        success: false,
        message: "Invoice Not Found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    console.error("Error Fetching invoice:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve invoice",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const createInvoice = async (req: Request, res: Response) => {
  try {
    const invoice = req.body as InvoiceInput;

    if (
      !invoice.invoice_number.trim() ||
      !invoice.vendor_name.trim() ||
      invoice.amount === undefined ||
      invoice.amount === null ||
      !Number.isFinite(Number(invoice.amount)) ||
      Number(invoice.amount) <= 0 ||
      !invoice.invoice_date ||
      !invoice.due_date
    ) {
      // Clean up uploaded file if validation fails
      if (req.file) {
        await fs.unlink(req.file.path).catch(() => undefined);
      }
      res.status(400).json({
        success: false,
        message: "Provide the missing fields",
      });
      return;
    }

    const result: any = await addInvoice({
      ...invoice,
      amount: Number(invoice.amount),
    });

    const invoiceId = result.insertId;
    let fileData = null;

    // Handle file upload if present
    if (req.file) {
      try {
        const [fileResult]: any = await pool.execute(
          `INSERT INTO invoice_documents
           (invoice_id, original_name, stored_name,
            mime_type, file_size, file_path)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            invoiceId,
            req.file.originalname,
            req.file.filename,
            req.file.mimetype,
            req.file.size,
            req.file.path,
          ],
        );

        fileData = {
          id: fileResult.insertId,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          fileSize: req.file.size,
        };
      } catch (fileError) {
        console.error("Failed to save file metadata:", fileError);
        // Clean up the uploaded file
        await fs.unlink(req.file.path).catch(() => undefined);
        throw fileError;
      }
    }

    res.status(201).json({
      success: true,
      message: fileData
        ? "Invoice created and document uploaded successfully"
        : "Invoice created successfully",
      data: {
        id: invoiceId,
        file: fileData,
      },
      invoiceId: invoiceId,
    });
  } catch (error) {
    console.error("Failed to create invoice:", error);

    // Clean up uploaded file if any error occurs
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => undefined);
    }

    res.status(500).json({
      success: false,
      message: "Failed to create Invoice",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const editInvoice = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const invoice = req.body as InvoiceInput;

    if (!Number.isInteger(id) || id <= 0) {
      // Clean up uploaded file if validation fails
      if (req.file) {
        await fs.unlink(req.file.path).catch(() => undefined);
      }
      res.status(400).json({
        success: false,
        message: "Invalid invoice Id",
      });
      return;
    }

    if (
      !invoice.invoice_number.trim() ||
      !invoice.vendor_name.trim() ||
      invoice.amount === undefined ||
      invoice.amount === null ||
      !Number.isFinite(Number(invoice.amount)) ||
      Number(invoice.amount) <= 0 ||
      !invoice.invoice_date ||
      !invoice.due_date
    ) {
      // Clean up uploaded file if validation fails
      if (req.file) {
        await fs.unlink(req.file.path).catch(() => undefined);
      }
      res.status(400).json({
        success: false,
        message: "Provide the missing fields",
      });
      return;
    }

    const result = await updateInvoice(id, {
      ...invoice,
      amount: invoice.amount,
    });

    let fileData = null;

    // Handle file upload if present
    if (req.file) {
      try {
        const [fileResult]: any = await pool.execute(
          `INSERT INTO invoice_documents
           (invoice_id, original_name, stored_name,
            mime_type, file_size, file_path)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
           original_name = VALUES(original_name),
           stored_name = VALUES(stored_name),
           mime_type = VALUES(mime_type),
           file_size = VALUES(file_size),
           file_path = VALUES(file_path)`,
          [
            id,
            req.file.originalname,
            req.file.filename,
            req.file.mimetype,
            req.file.size,
            req.file.path,
          ],
        );

        fileData = {
          id: fileResult.insertId,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          fileSize: req.file.size,
        };
      } catch (fileError) {
        console.error("Failed to save file metadata:", fileError);
        // Clean up the uploaded file
        await fs.unlink(req.file.path).catch(() => undefined);
        throw fileError;
      }
    }

    res.status(200).json({
      success: true,
      message: fileData
        ? "Invoice updated and document uploaded successfully"
        : "Invoice updated successfully",
      data: fileData ? { file: fileData } : undefined,
    });
  } catch (error) {
    console.error("Failed to update invoice:", error);

    // Clean up uploaded file if any error occurs
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => undefined);
    }

    res.status(500).json({
      success: false,
      message: "Failed to update Invoice",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const removeInvoice = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid invoice Id",
      });
      return;
    }

    const result = await deleteInvoice(id);

    res.status(200).json({
      success: true,
      message: "Invoice deleted successfully",
    });
  } catch (error) {
    console.error("Failed to delete invoice:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete invoice",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
