import pool from "../config/db.js";
import type { Invoice, InvoiceInput } from "../interfaces.js";

/**
 * Retrieves all invoices from the database, ordered by creation date in descending order.
 *
 * @returns {Promise<Invoice[]>} A promise that resolves to an array of invoices.
 * @throws {Error} If the database query fails.
 */
export const getAllInvoices = async (): Promise<Invoice[]> => {
  const [rows] = await pool.execute<Invoice[]>(
    "SELECT * FROM invoices ORDER BY created_at DESC",
  );

  return rows;
};

export const getInvoiceById = async (id: number): Promise<Invoice | null> => {
  const [rows] = await pool.execute<Invoice[]>(
    "SELECT * FROM invoices WHERE id = ?",
    [id],
  );

  return rows[0] ?? null;
};

/**
 * VALUES(?,?,?,?,?)
 *
 */

export const addInvoice = async (invoice: InvoiceInput) => {
  const [result] = await pool.execute(
    `INSERT INTO invoices (invoice_number, vendor_name, amount, invoice_date, due_date) VALUES(?,?,?,?,?)`,
    [
      invoice.invoice_number,
      invoice.vendor_name,
      invoice.amount,
      invoice.invoice_date,
      invoice.due_date,
    ],
  );

  return result;
};

export const updateInvoice = async (id: number, invoice: InvoiceInput) => {
  const { invoice_number, vendor_name, amount, invoice_date, due_date } =
    invoice;
  const [result] = await pool.execute(
    `UPDATE invoices SET invoice_number=?, vendor_name=?, amount=?, invoice_date=?, due_date=?, WHERE id= ?`,
    [invoice_number, vendor_name, amount, invoice_date, due_date, id],
  );

  return result;
};

export const deleteInvoice = async (id: number) => {
  const [result] = await pool.execute(`DELETE FROM invoices where id = ?`, [
    id,
  ]);
  return result;
};
