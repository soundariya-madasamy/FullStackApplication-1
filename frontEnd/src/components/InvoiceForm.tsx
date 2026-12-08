import { useState } from "react";
import invoiceApi, { type InvoiceInput, type Invoice } from "../api/invoiceApi";
import { dateToTimestamp, timestampToDate } from "../utils/dateUtils";
import "./InvoiceForm.css";

interface InvoiceFormProps {
  invoice?: Invoice;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const InvoiceForm = ({ invoice, onSuccess, onCancel }: InvoiceFormProps) => {
  const [formData, setFormData] = useState<InvoiceInput>(
    invoice
      ? {
          ...invoice,
          invoice_date: timestampToDate(invoice.invoice_date),
          due_date: timestampToDate(invoice.due_date),
        }
      : {
          invoice_number: "",
          vendor_name: "",
          amount: 0,
          invoice_date: "",
          due_date: "",
        },
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "amount" ? parseFloat(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      // Convert dates to ISO timestamps before sending
      const dataToSend: InvoiceInput = {
        ...formData,
        invoice_date: dateToTimestamp(formData.invoice_date),
        due_date: dateToTimestamp(formData.due_date),
      };

      let response;
      if (invoice) {
        // Update existing invoice
        response = await invoiceApi.updateInvoice(invoice.id, dataToSend);
      } else {
        // Create new invoice
        response = await invoiceApi.createInvoice(dataToSend);
      }

      if (response.success) {
        setSuccess(
          invoice
            ? "✅ Invoice updated successfully!"
            : "✅ Invoice created successfully!",
        );
        if (!invoice) {
          setFormData({
            invoice_number: "",
            vendor_name: "",
            amount: 0,
            invoice_date: "",
            due_date: "",
          });
        }
        if (onSuccess) {
          setTimeout(onSuccess, 1000);
        }
      } else {
        setError(response.message || "Operation failed");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || err.message || "An error occurred",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="invoice-form">
      {error && (
        <div className="alert alert-error">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="alert alert-success">
          <span>✓</span>
          <span>{success}</span>
        </div>
      )}

      <div className="form-group">
        <label htmlFor="invoice_number">Invoice Number *</label>
        <input
          type="text"
          id="invoice_number"
          name="invoice_number"
          value={formData.invoice_number}
          onChange={handleInputChange}
          placeholder="e.g., INV-2024-001"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="vendor_name">Vendor Name *</label>
        <input
          type="text"
          id="vendor_name"
          name="vendor_name"
          value={formData.vendor_name}
          onChange={handleInputChange}
          placeholder="e.g., Acme Corporation"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="amount">Amount *</label>
        <input
          type="number"
          id="amount"
          name="amount"
          value={formData.amount}
          onChange={handleInputChange}
          step="0.01"
          min="0.01"
          placeholder="0.00"
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="invoice_date">Invoice Date *</label>
          <input
            type="date"
            id="invoice_date"
            name="invoice_date"
            value={formData.invoice_date}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="due_date">Due Date *</label>
          <input
            type="date"
            id="due_date"
            name="due_date"
            value={formData.due_date}
            onChange={handleInputChange}
            required
          />
        </div>
      </div>

      <div className="form-actions">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
        >
          {loading
            ? "⏳ Submitting..."
            : invoice
              ? "💾 Update Invoice"
              : "➕ Create Invoice"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default InvoiceForm;
