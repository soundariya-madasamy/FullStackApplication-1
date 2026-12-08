import axios, { type AxiosInstance } from "axios";

// Types
export interface InvoiceInput {
  invoice_number: string;
  vendor_name: string;
  amount: number;
  invoice_date: string;
  due_date: string;
}

export interface Invoice extends InvoiceInput {
  id: number;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  invoiceId?: number;
}

// Create Axios instance
const axiosInstance: AxiosInstance = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Invoice API Service
export const invoiceApi = {
  /**
   * Get all invoices
   * GET /invoices
   */
  getAllInvoices: async (): Promise<ApiResponse<Invoice[]>> => {
    try {
      const response =
        await axiosInstance.get<ApiResponse<Invoice[]>>("/invoices");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get invoice by ID
   * GET /invoices/:id
   */
  getInvoiceById: async (id: number): Promise<ApiResponse<Invoice>> => {
    try {
      const response = await axiosInstance.get<ApiResponse<Invoice>>(
        `/invoices/${id}`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Create a new invoice
   * POST /invoices
   */
  createInvoice: async (invoice: InvoiceInput): Promise<ApiResponse<void>> => {
    try {
      const response = await axiosInstance.post<ApiResponse<void>>(
        "/invoices",
        invoice,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update an invoice
   * PUT /invoices/:id
   */
  updateInvoice: async (
    id: number,
    invoice: InvoiceInput,
  ): Promise<ApiResponse<void>> => {
    try {
      const response = await axiosInstance.put<ApiResponse<void>>(
        `/invoices/${id}`,
        invoice,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Delete an invoice
   * DELETE /invoices/:id
   */
  deleteInvoice: async (id: number): Promise<ApiResponse<void>> => {
    try {
      const response = await axiosInstance.delete<ApiResponse<void>>(
        `/invoices/${id}`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default invoiceApi;
