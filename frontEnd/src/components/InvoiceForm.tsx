import { useState } from "react";
import invoiceApi, {
  type InvoiceInput,
  type Invoice,
  type FileDetails,
} from "../api/invoiceApi";
import { dateToTimestamp, timestampToDate } from "../utils/dateUtils";
import FileViewer from "./FileViewer";
import "./InvoiceForm.scss";

interface InvoiceFormProps {
  invoice?: Invoice;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const InvoiceForm = ({
  invoice,
  onSuccess,
  onCancel,
}: InvoiceFormProps) => {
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
  const [selectedFile, setSelectedFile] = useState<FileDetails | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "amount" ? parseFloat(value) : value,
    }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files?.[0] ?? null);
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
        // Update existing invoice with optional file
        response = await invoiceApi.updateInvoice(
          invoice.id,
          dataToSend,
          file ?? undefined,
        );
      } else {
        // Create new invoice with optional file
        response = await invoiceApi.createInvoice(
          dataToSend,
          file ?? undefined,
        );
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
          setFile(null);
          // Reset file input
          const fileInput = document.querySelector(
            `input[type="file"]`,
          ) as HTMLInputElement;
          if (fileInput) {
            fileInput.value = "";
          }
        } else {
          // For updates, call onSuccess immediately
          if (onSuccess) {
            setTimeout(onSuccess, 1000);
          }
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

  const handleRemoveFile = (file: FileDetails) => {
    console.log(file);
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

      {/* File Upload Section - Show for both create and edit */}
      <div className="file-upload-section">
        <h3>📎 Attach Invoice Document (Optional)</h3>
        <p style={{ fontSize: "14px", opacity: 0.7, marginBottom: "16px" }}>
          {invoice
            ? "You can attach or replace the document for this invoice."
            : "You can attach a document to your invoice. This step is optional."}
        </p>

        {/* Display existing files for edit mode */}
        {invoice && invoice.files && invoice.files.length > 0 && (
          <div style={{ marginBottom: "16px" }}>
            <h4 style={{ marginBottom: "8px", fontSize: "14px" }}>
              Existing Files:
            </h4>
            {invoice.files.map((file) => (
              <div
                key={file.id}
                onClick={() => setSelectedFile(file)}
                style={{
                  padding: "8px 12px",
                  backgroundColor: "#f0f8ff",
                  borderRadius: "4px",
                  marginBottom: "8px",
                  fontSize: "13px",
                  borderLeft: "3px solid #4CAF50",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.backgroundColor =
                    "#e8f5e9";
                  (e.currentTarget as HTMLDivElement).style.borderLeftColor =
                    "#2196F3";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.backgroundColor =
                    "#f0f8ff";
                  (e.currentTarget as HTMLDivElement).style.borderLeftColor =
                    "#4CAF50";
                }}
              >
                <div
                  className="attachment-remove-btn"
                  onClick={() => handleRemoveFile(file)}
                >
                  <button className="close-btn">✕</button>
                </div>
                <div>
                  <strong style={{ color: "#4CAF50" }}>
                    📄 {file.original_name}
                  </strong>
                </div>
                <div
                  style={{ fontSize: "12px", opacity: 0.7, marginTop: "4px" }}
                >
                  Size: {(file.file_size / 1024).toFixed(2)} KB | Type:{" "}
                  {file.mime_type}
                </div>
              </div>
            ))}
            <hr style={{ margin: "12px 0", opacity: 0.2 }} />
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            style={{ cursor: "pointer" }}
          />

          {file && (
            <p
              style={{
                fontSize: "14px",
                color: "var(--text)",
                margin: "0",
                padding: "8px 12px",
                backgroundColor: "var(--bg-primary)",
                borderRadius: "4px",
              }}
            >
              📄 Selected: {file.name}
            </p>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading
            ? "⏳ Submitting..."
            : invoice
              ? "💾 Update Invoice"
              : "➕ Create Invoice"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
        )}
      </div>

      {/* File Viewer Modal */}
      {selectedFile && (
        <FileViewer file={selectedFile} onClose={() => setSelectedFile(null)} />
      )}
    </form>
  );
};

export default InvoiceForm;
