import axios, { type AxiosInstance } from "axios";

// Types
export interface FileDetails {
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
  files?: FileDetails[];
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
   * Create a new invoice with optional file
   * POST /invoices
   */
  createInvoice: async (
    invoice: InvoiceInput,
    file?: File,
  ): Promise<ApiResponse<{ id: number; file?: any }>> => {
    try {
      const formData = new FormData();
      formData.append("invoice_number", invoice.invoice_number);
      formData.append("vendor_name", invoice.vendor_name);
      formData.append("amount", invoice.amount.toString());
      formData.append("invoice_date", invoice.invoice_date);
      formData.append("due_date", invoice.due_date);

      if (file) {
        formData.append("file", file);
      }

      const response = await axios.post<ApiResponse<{ id: number; file?: any }>>(
        "http://localhost:5000/api/invoices",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update an invoice with optional file
   * PUT /invoices/:id
   */
  updateInvoice: async (
    id: number,
    invoice: InvoiceInput,
    file?: File,
  ): Promise<ApiResponse<{ file?: any }>> => {
    try {
      const formData = new FormData();
      formData.append("invoice_number", invoice.invoice_number);
      formData.append("vendor_name", invoice.vendor_name);
      formData.append("amount", invoice.amount.toString());
      formData.append("invoice_date", invoice.invoice_date);
      formData.append("due_date", invoice.due_date);

      if (file) {
        formData.append("file", file);
      }

      const response = await axios.put<ApiResponse<{ file?: any }>>(
        `http://localhost:5000/api/invoices/${id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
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

  /**
   * Get file content (for viewing)
   * GET /documents/:id/view
   */
  getFileContent: async (fileId: number): Promise<Blob> => {
    try {
      const response = await axiosInstance.get(`/documents/${fileId}/view`, {
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Download file
   * GET /documents/:id/download
   */
  downloadFile: async (fileId: number, fileName: string): Promise<void> => {
    try {
      const response = await axiosInstance.get(`/documents/${fileId}/download`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      throw error;
    }
  },
};

export default invoiceApi;
