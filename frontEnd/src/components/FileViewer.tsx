import { useState, useEffect } from "react";
import invoiceApi, { type FileDetails } from "../api/invoiceApi";
import "./FileViewer.css";

interface FileViewerProps {
  file: FileDetails;
  onClose: () => void;
}

export const FileViewer = ({ file, onClose }: FileViewerProps) => {
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<"text" | "image" | "pdf" | "other">("other");

  // Determine file type and attempt to load content
  useEffect(() => {
    const loadFileContent = async () => {
      setLoading(true);
      setError(null);
      try {
        const mimeType = file.mime_type.toLowerCase();
        
        // Determine preview type
        if (mimeType.startsWith("text/") || mimeType === "application/json") {
          setPreviewType("text");
        } else if (mimeType.startsWith("image/")) {
          setPreviewType("image");
        } else if (mimeType === "application/pdf") {
          setPreviewType("pdf");
        } else {
          setPreviewType("other");
        }

        // Try to load file content for text and image files
        if (mimeType.startsWith("text/") || mimeType === "application/json") {
          const blob = await invoiceApi.getFileContent(file.id);
          const text = await blob.text();
          setFileContent(text);
        } else if (mimeType.startsWith("image/")) {
          const blob = await invoiceApi.getFileContent(file.id);
          const url = URL.createObjectURL(blob);
          setFileContent(url);
        }
      } catch (err: any) {
        setError(err.message || "Failed to load file content");
        setPreviewType("other");
      } finally {
        setLoading(false);
      }
    };

    loadFileContent();

    // Cleanup object URLs
    return () => {
      if (fileContent && fileContent.startsWith("blob:")) {
        URL.revokeObjectURL(fileContent);
      }
    };
  }, [file]);

  const handleDownload = async () => {
    try {
      setLoading(true);
      await invoiceApi.downloadFile(file.id, file.original_name);
    } catch (err: any) {
      setError(err.message || "Failed to download file");
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className="file-viewer-overlay" onClick={onClose}>
      <div className="file-viewer-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="file-viewer-header">
          <div className="file-info">
            <h2>📄 {file.original_name}</h2>
            <div className="file-meta">
              <span className="meta-item">
                📊 {formatFileSize(file.file_size)}
              </span>
              <span className="meta-item">
                📋 {file.mime_type}
              </span>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Content Area */}
        <div className="file-viewer-content">
          {loading && (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading file...</p>
            </div>
          )}

          {error && (
            <div className="error-state">
              <p>⚠️ {error}</p>
              <p style={{ fontSize: "12px", opacity: 0.7, marginTop: "8px" }}>
                This file type cannot be previewed directly. Please download to view.
              </p>
            </div>
          )}

          {!loading && !error && previewType === "text" && fileContent && (
            <div className="text-preview">
              <pre>{fileContent}</pre>
            </div>
          )}

          {!loading && !error && previewType === "image" && fileContent && (
            <div className="image-preview">
              <img src={fileContent} alt={file.original_name} />
            </div>
          )}

          {!loading && !error && previewType === "pdf" && (
            <div className="pdf-preview">
              <p>📕 PDF Preview</p>
              <p style={{ fontSize: "12px", opacity: 0.7 }}>
                PDF files cannot be previewed inline. Please download to view.
              </p>
            </div>
          )}

          {!loading && !error && previewType === "other" && (
            <div className="other-preview">
              <p>📦 File Preview Unavailable</p>
              <p style={{ fontSize: "12px", opacity: 0.7 }}>
                This file type cannot be previewed directly in the browser.
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="file-viewer-footer">
          <button
            className="btn-primary"
            onClick={handleDownload}
            disabled={loading}
          >
            ⬇️ {loading ? "Downloading..." : "Download"}
          </button>
          <button className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default FileViewer;
