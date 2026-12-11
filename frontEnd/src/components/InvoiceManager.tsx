import { useState, useEffect } from "react";
import invoiceApi, { type Invoice, type FileDetails } from "../api/invoiceApi";
import InvoiceForm from "./InvoiceForm";
import FileViewer from "./FileViewer";
import "./InvoiceManager.css";
import { formatTimestamp } from "../utils/dateUtils";

export const InvoiceManager = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isCreateMode, setIsCreateMode] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileDetails | null>(null);

  // Fetch all invoices
  const fetchInvoices = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await invoiceApi.getAllInvoices();
      if (response.success && response.data) {
        setInvoices(response.data);
      } else {
        setError(response.message || "Failed to fetch invoices");
      }
    } catch (err: any) {
      setError(err.message || "Error fetching invoices");
    } finally {
      setLoading(false);
    }
  };

  // Fetch invoice by ID
  const fetchInvoiceById = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await invoiceApi.getInvoiceById(id);
      if (response.success && response.data) {
        setSelectedInvoice(response.data);
        setIsEditMode(false);
      } else {
        setError(response.message || "Failed to fetch invoice");
      }
    } catch (err: any) {
      setError(err.message || "Error fetching invoice");
    } finally {
      setLoading(false);
    }
  };

  // Handle row click to view/edit
  const handleRowClick = async (id: number) => {
    await fetchInvoiceById(id);
  };

  // Handle edit button click
  const handleEditClick = (e: React.MouseEvent, invoice: Invoice) => {
    e.stopPropagation();
    setSelectedInvoice(invoice);
    setIsEditMode(true);
  };

  // Handle create button click
  const handleCreateClick = () => {
    setSelectedInvoice(null);
    setIsEditMode(false);
    setIsCreateMode(true);
  };

  // Create invoice
  // Note: Invoice creation and update are now handled directly in InvoiceForm with file upload

  // Update invoice
  // Note: Invoice creation and update are now handled directly in InvoiceForm with file upload

  // Handle form success
  const handleFormSuccess = async () => {
    await fetchInvoices();
    setSelectedInvoice(null);
    setIsEditMode(false);
    setIsCreateMode(false);
  };

  // Delete invoice
  const handleDeleteInvoice = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this invoice?")) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await invoiceApi.deleteInvoice(id);
      if (response.success) {
        await fetchInvoices();
      } else {
        setError(response.message || "Failed to delete invoice");
      }
    } catch (err: any) {
      setError(err.message || "Error deleting invoice");
    } finally {
      setLoading(false);
    }
  };

  // Load invoices on component mount
  useEffect(() => {
    fetchInvoices();
  }, []);

  return (
    <div className="app">
      <div className="app-header">
        <h1>📋 Invoice Manager</h1>
        <p style={{ margin: "8px 0 0", opacity: 0.7 }}>
          Manage your invoices efficiently
        </p>
      </div>

      <div className="app-content">
        {error && (
          <div className="alert alert-error">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}
        {loading && (
          <div className="alert alert-info">
            <span>⏳</span>
            <span>Loading...</span>
          </div>
        )}

        <div className="section">
          <div className="section-header">
            <h2>Invoices List</h2>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                className="btn-primary"
                onClick={handleCreateClick}
                disabled={loading}
              >
                ➕ Create Invoice
              </button>
              <button
                className="btn-primary"
                onClick={fetchInvoices}
                disabled={loading}
              >
                🔄 Refresh
              </button>
            </div>
          </div>

          {invoices.length === 0 ? (
            <div className="empty-state">
              <p>No invoices found</p>
              <p style={{ fontSize: "12px", opacity: 0.6 }}>
                Create your first invoice to get started
              </p>
            </div>
          ) : (
            <div className="table-container">
              <table className="invoice-table">
                <thead>
                  <tr>
                    {/* <th>ID</th> */}
                    <th>Invoice Number</th>
                    <th>Vendor Name</th>
                    <th>Amount</th>
                    <th>Invoice Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr
                      key={invoice.id}
                      onClick={() => handleRowClick(invoice.id)}
                      className="invoice-row"
                    >
                      {/* <td>{invoice.id}</td> */}
                      <td>
                        <strong>{invoice.invoice_number}</strong>
                      </td>
                      <td>{invoice.vendor_name}</td>
                      <td className="amount">
                        $
                        {(typeof invoice.amount === "string"
                          ? parseFloat(invoice.amount)
                          : invoice.amount
                        ).toFixed(2)}
                      </td>
                      <td>{formatTimestamp(invoice.invoice_date)}</td>
                      <td>{formatTimestamp(invoice.due_date)}</td>
                      <td>
                        <span
                          className={`status-badge status-${invoice.status?.toLowerCase()}`}
                        >
                          {invoice.status}
                        </span>
                      </td>
                      <td
                        onClick={(e) => e.stopPropagation()}
                        className="actions"
                      >
                        <button
                          className="btn-secondary"
                          onClick={(e) => handleEditClick(e, invoice)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="btn-danger"
                          onClick={() => handleDeleteInvoice(invoice.id)}
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {(selectedInvoice || isCreateMode) && (
          <div
            className="modal-overlay"
            onClick={() => {
              setSelectedInvoice(null);
              setIsEditMode(false);
              setIsCreateMode(false);
            }}
          >
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              {isCreateMode ? (
                <div>
                  <h2>Create New Invoice</h2>
                  <InvoiceForm
                    onSuccess={handleFormSuccess}
                    onCancel={() => {
                      setSelectedInvoice(null);
                      setIsEditMode(false);
                      setIsCreateMode(false);
                    }}
                  />
                </div>
              ) : isEditMode ? (
                <div>
                  <h2>Edit Invoice</h2>
                  <InvoiceForm
                    invoice={selectedInvoice ?? undefined}
                    onSuccess={handleFormSuccess}
                    onCancel={() => {
                      setSelectedInvoice(null);
                      setIsEditMode(false);
                    }}
                  />
                </div>
              ) : selectedInvoice ? (
                <div>
                  <h2>Invoice Details</h2>
                  <div className="invoice-details">
                    <div className="detail-row">
                      <span className="detail-label">ID:</span>
                      <span>{selectedInvoice.id}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Invoice Number:</span>
                      <span>{selectedInvoice.invoice_number}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Vendor Name:</span>
                      <span>{selectedInvoice.vendor_name}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Amount:</span>
                      <span className="amount">
                        $
                        {(typeof selectedInvoice.amount === "string"
                          ? parseFloat(selectedInvoice.amount)
                          : selectedInvoice.amount
                        ).toFixed(2)}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Invoice Date:</span>
                      <span>
                        {formatTimestamp(selectedInvoice.invoice_date)}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Due Date:</span>
                      <span>{formatTimestamp(selectedInvoice.due_date)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Status:</span>
                      <span
                        className={`status-badge status-${selectedInvoice.status?.toLowerCase()}`}
                      >
                        {selectedInvoice.status}
                      </span>
                    </div>

                    {/* File Details Section */}
                    {selectedInvoice.files &&
                      selectedInvoice.files.length > 0 && (
                        <div
                          className="detail-row"
                          style={{
                            flexDirection: "column",
                            alignItems: "flex-start",
                          }}
                        >
                          <span className="detail-label">
                            📎 Attached Files:
                          </span>
                          <div style={{ marginTop: "8px", width: "100%" }}>
                            {selectedInvoice.files.map((file) => (
                              <div
                                key={file.id}
                                onClick={() => setSelectedFile(file)}
                                style={{
                                  padding: "8px 12px",
                                  backgroundColor: "#f5f5f5",
                                  borderRadius: "4px",
                                  marginBottom: "8px",
                                  fontSize: "14px",
                                  cursor: "pointer",
                                  transition: "all 0.2s ease",
                                  border: "1px solid transparent",
                                }}
                                onMouseEnter={(e) => {
                                  (
                                    e.currentTarget as HTMLDivElement
                                  ).style.backgroundColor = "#e8f5e9";
                                  (
                                    e.currentTarget as HTMLDivElement
                                  ).style.borderColor = "#4CAF50";
                                }}
                                onMouseLeave={(e) => {
                                  (
                                    e.currentTarget as HTMLDivElement
                                  ).style.backgroundColor = "#f5f5f5";
                                  (
                                    e.currentTarget as HTMLDivElement
                                  ).style.borderColor = "transparent";
                                }}
                              >
                                <div>
                                  <strong style={{ color: "#4CAF50" }}>
                                    📄 {file.original_name}
                                  </strong>
                                </div>
                                <div
                                  style={{
                                    fontSize: "12px",
                                    opacity: 0.7,
                                    marginTop: "4px",
                                  }}
                                >
                                  Size: {(file.file_size / 1024).toFixed(2)} KB
                                  | Type: {file.mime_type}
                                </div>
                                <div
                                  style={{
                                    fontSize: "12px",
                                    opacity: 0.6,
                                    marginTop: "2px",
                                  }}
                                >
                                  Uploaded: {formatTimestamp(file.created_at)}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                  <div className="modal-actions">
                    <button
                      className="btn-primary"
                      onClick={() =>
                        handleEditClick(
                          new MouseEvent("click") as any,
                          selectedInvoice,
                        )
                      }
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => setSelectedInvoice(null)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* File Viewer Modal */}
        {selectedFile && (
          <FileViewer
            file={selectedFile}
            onClose={() => setSelectedFile(null)}
          />
        )}
      </div>
    </div>
  );
};

export default InvoiceManager;
