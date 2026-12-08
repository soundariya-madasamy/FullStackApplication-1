/**
 * Convert date string (YYYY-MM-DD) to ISO timestamp format (YYYY-MM-DDTHH:mm:ss.SSSZ)
 * @param dateString - Date in format YYYY-MM-DD (from HTML date input)
 * @param time - Optional time in format HH:mm:ss (default: 00:00:00)
 * @returns ISO timestamp string
 */
export const dateToTimestamp = (
  dateString: string,
  time: string = "00:00:00"
): string => {
  if (!dateString) return "";
  
  const [hours, minutes, seconds] = time.split(":").map(Number);
  const date = new Date(dateString);
  date.setHours(hours, minutes, seconds, 0);
  
  return date.toISOString();
};

/**
 * Convert ISO timestamp to date string (YYYY-MM-DD) for HTML date input
 * @param timestamp - ISO timestamp string or Date object
 * @returns Date string in format YYYY-MM-DD
 */
export const timestampToDate = (timestamp: string | Date): string => {
  if (!timestamp) return "";
  
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  
  return `${year}-${month}-${day}`;
};

/**
 * Convert ISO timestamp to readable format (e.g., "Dec 08, 2026")
 * @param timestamp - ISO timestamp string or Date object
 * @returns Formatted date string
 */
export const formatTimestamp = (timestamp: string | Date): string => {
  if (!timestamp) return "";
  
  const date = new Date(timestamp);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
};

