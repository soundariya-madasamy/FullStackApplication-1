import type { RowDataPacket } from "mysql2";

export interface FileDetails extends RowDataPacket {
  id: number;
  invoice_id: number;
  original_name: string;
  stored_name: string;
  mime_type: string;
  file_size: number;
  file_path: string;
  created_at: Date;
  updated_at: Date;
}

export interface Invoice extends RowDataPacket {
  id: number;
  invoice_number: string;
  vendor_name: string;
  amount: string;
  invoice_date: string | null;
  due_date: string | null;
  status: string;
  files?: FileDetails[];
}

export interface InvoiceInput {
  invoice_number: string;
  vendor_name: string;
  amount: number;
  invoice_date: string;
  due_date: string;
}
