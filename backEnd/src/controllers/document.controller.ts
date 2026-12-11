import type { Request, Response, NextFunction } from "express";
import pool from "../config/db.js";
import fs from "node:fs/promises";
import path from "node:path";

export const uploadInvoiceDocument = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const invoiceId = Number(req.params.id);

    if (!Number.isInteger(invoiceId) || invoiceId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid invoice ID",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a file",
      });
    }

    const [invoiceRows] = await pool.execute(
      "SELECT id FROM invoices WHERE id = ?",
      [invoiceId],
    );

    if ((invoiceRows as any[]).length === 0) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    const [result]: any = await pool.execute(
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
        invoiceId,
        req.file.originalname,
        req.file.filename,
        req.file.mimetype,
        req.file.size,
        req.file.path,
      ],
    );

    return res.status(201).json({
      success: true,
      message: "Invoice document uploaded successfully",
      data: {
        id: result.insertId,
        invoiceId,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
      },
    });
  } catch (error) {
    // Remove the saved file if database insertion fails.
    if (req.file) {
      const fs = await import("node:fs/promises");
      await fs.unlink(req.file.path).catch(() => undefined);
    }

    next(error);
  }
};

export const viewDocument = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const fileId = Number(req.params.id);

    if (!Number.isInteger(fileId) || fileId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid file ID",
      });
    }

    const [rows]: any = await pool.execute(
      "SELECT id, file_path, mime_type, original_name FROM invoice_documents WHERE id = ?",
      [fileId],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    const file = rows[0];
    const filePath = path.resolve(file.file_path);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      return res.status(404).json({
        success: false,
        message: "File not found on server",
      });
    }

    // Set appropriate headers
    res.setHeader("Content-Type", file.mime_type);
    res.setHeader("Content-Disposition", `inline; filename="${file.original_name}"`);

    // Stream the file
    const fileStream = (await import("node:fs")).createReadStream(filePath);
    fileStream.pipe(res);

    fileStream.on("error", (error) => {
      console.error("File stream error:", error);
      res.status(500).json({
        success: false,
        message: "Error reading file",
      });
    });
  } catch (error) {
    next(error);
  }
};

export const downloadDocument = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const fileId = Number(req.params.id);

    if (!Number.isInteger(fileId) || fileId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid file ID",
      });
    }

    const [rows]: any = await pool.execute(
      "SELECT id, file_path, mime_type, original_name FROM invoice_documents WHERE id = ?",
      [fileId],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    const file = rows[0];
    const filePath = path.resolve(file.file_path);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      return res.status(404).json({
        success: false,
        message: "File not found on server",
      });
    }

    // Set download headers
    res.setHeader("Content-Type", file.mime_type);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${file.original_name}"`,
    );

    // Stream the file
    const fileStream = (await import("node:fs")).createReadStream(filePath);
    fileStream.pipe(res);

    fileStream.on("error", (error) => {
      console.error("File stream error:", error);
      res.status(500).json({
        success: false,
        message: "Error reading file",
      });
    });
  } catch (error) {
    next(error);
  }
};
