import type { RowDataPacket } from "mysql2";

export interface Invoice extends RowDataPacket {
  id: number;
  invoice_number: string;
  vendor_name: string;
  amount: string;
  invoice_date: string | null;
  due_date: string | null;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface InvoiceInput {
  invoice_number: string;
  vendor_name: string;
  amount: number;
  invoice_date: string;
  due_date: string;
}
