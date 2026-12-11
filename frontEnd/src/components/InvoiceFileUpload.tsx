import { useState } from "react";
import axios from "axios";

interface Props {
  invoiceId: number;
}

const InvoiceFileUpload = ({ invoiceId }: Props) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">(
    "",
  );

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files?.[0] ?? null);
    setMessage("");
    setMessageType("");
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a file");
      setMessageType("error");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);

      const response = await axios.post(
        `http://localhost:5000/api/invoices/${invoiceId}/documents`,
        formData,
      );

      setMessage(response.data.message || "File uploaded successfully!");
      setMessageType("success");
      setFile(null);
      // Reset file input
      const fileInput = document.querySelector(
        `input[type="file"]`,
      ) as HTMLInputElement;
      if (fileInput) {
        fileInput.value = "";
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setMessage(error.response?.data?.message ?? "Upload failed");
      } else {
        setMessage("Something went wrong");
      }
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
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

      <button
        onClick={handleUpload}
        disabled={!file || loading}
        style={{
          padding: "10px 16px",
          backgroundColor: !file || loading ? "var(--border)" : "var(--accent)",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: !file || loading ? "not-allowed" : "pointer",
          fontSize: "14px",
          fontWeight: "500",
          transition: "all 0.2s ease",
        }}
      >
        {loading ? "⏳ Uploading..." : "📤 Upload Document"}
      </button>

      {message && (
        <p
          style={{
            margin: "0",
            padding: "10px 12px",
            borderRadius: "4px",
            fontSize: "14px",
            backgroundColor:
              messageType === "success"
                ? "rgba(76, 175, 80, 0.1)"
                : "rgba(244, 67, 54, 0.1)",
            color:
              messageType === "success"
                ? "rgba(76, 175, 80, 1)"
                : "rgba(244, 67, 54, 1)",
            border:
              messageType === "success"
                ? "1px solid rgba(76, 175, 80, 0.3)"
                : "1px solid rgba(244, 67, 54, 0.3)",
          }}
        >
          {messageType === "success" ? "✅ " : "⚠️ "}
          {message}
        </p>
      )}
    </div>
  );
};

export default InvoiceFileUpload;
