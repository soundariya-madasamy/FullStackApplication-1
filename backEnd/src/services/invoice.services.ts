import pool from "../config/db.js";
import type { Invoice, InvoiceInput } from "../interfaces.js";
import {
  formatDateForDatabase,
  formatInvoiceNumber,
} from "../utils/formatter.js";

/**
 * Retrieves all invoices from the database, ordered by creation date in descending order.
 * Includes associated file details for each invoice.
 *
 * @returns {Promise<Invoice[]>} A promise that resolves to an array of invoices with file details.
 * @throws {Error} If the database query fails.
 */
export const getAllInvoices = async (): Promise<Invoice[]> => {
  const [rows] = await pool.execute<Invoice[]>(
    "SELECT * FROM invoices ORDER BY id DESC",
  );

  // Fetch file details for each invoice
  const invoicesWithFiles = await Promise.all(
    rows.map(async (invoice) => {
      const [files] = await pool.execute(
        "SELECT id, invoice_id, original_name, stored_name, mime_type, file_size, file_path FROM invoice_documents WHERE invoice_id = ?",
        [invoice.id],
      );
      return {
        ...invoice,
        files: files as any[],
      };
    }),
  );

  return invoicesWithFiles;
};

export const getInvoiceById = async (id: number): Promise<Invoice | null> => {
  const [rows] = await pool.execute<Invoice[]>(
    "SELECT * FROM invoices WHERE id = ?",
    [id],
  );

  const invoice = rows[0] ?? null;
  if (!invoice) return null;

  // Fetch file details for this invoice
  const [files] = await pool.execute(
    "SELECT id, invoice_id, original_name, stored_name, mime_type, file_size, file_path FROM invoice_documents WHERE invoice_id = ?",
    [id],
  );

  return {
    ...invoice,
    files: files as any[],
  };
};

/**
 * VALUES(?,?,?,?,?)
 *
 */

export const addInvoice = async (invoice: InvoiceInput) => {
  const [result] = await pool.execute(
    `INSERT INTO invoices (invoice_number, vendor_name, amount, invoice_date, due_date) VALUES(?,?,?,?,?)`,
    [
      formatInvoiceNumber(invoice.invoice_number),
      invoice.vendor_name,
      invoice.amount,
      formatDateForDatabase(invoice.invoice_date),
      formatDateForDatabase(invoice.due_date),
    ],
  );

  return result;
};

export const updateInvoice = async (id: number, invoice: InvoiceInput) => {
  const { invoice_number, vendor_name, amount, invoice_date, due_date } =
    invoice;
  const [result] = await pool.execute(
    `UPDATE invoices SET invoice_number=?, vendor_name=?, amount=?, invoice_date=?, due_date=? WHERE id= ?`,
    [
      formatInvoiceNumber(invoice_number),
      vendor_name,
      amount,
      formatDateForDatabase(invoice_date),
      formatDateForDatabase(due_date),
      id,
    ],
  );

  return result;
};

export const deleteInvoice = async (id: number) => {
  const [result] = await pool.execute(`DELETE FROM invoices where id = ?`, [
    id,
  ]);
  return result;
};
