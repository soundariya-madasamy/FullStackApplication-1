export const formatInvoiceNumber = (invoiceNumber: string): string => {
  const trimmedNumber = invoiceNumber.trim();

  if (!trimmedNumber) {
    throw new Error("Invoice number is required");
  }

  if (/^INV-/i.test(trimmedNumber)) {
    return trimmedNumber.toUpperCase();
  }

  return `INV-${trimmedNumber}`;
};

/**
 * Convert ISO timestamp (YYYY-MM-DDTHH:mm:ss.SSSZ) to DATE format (YYYY-MM-DD)
 */
export const formatDateForDatabase = (timestamp: string): string => {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
