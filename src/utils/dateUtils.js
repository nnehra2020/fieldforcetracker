import { format } from 'date-fns';

/**
 * Ensures timestamp has proper UTC format with Z suffix
 * @param {string} timestamp - ISO timestamp string
 * @returns {string} - Properly formatted UTC timestamp
 */
export const ensureUTCFormat = (timestamp) => {
  if (!timestamp) return timestamp;
  return timestamp.endsWith('Z') ? timestamp : timestamp + 'Z';
};

/**
 * Formats timestamp for display in local timezone
 * @param {string} timestamp - ISO timestamp string
 * @param {string} formatStr - date-fns format string
 * @returns {string} - Formatted local time string
 */
export const formatLocalTime = (timestamp, formatStr = "hh:mm a") => {
  if (!timestamp) return '--';
  const utcTimestamp = ensureUTCFormat(timestamp);
  return format(new Date(utcTimestamp), formatStr);
};

/**
 * Formats timestamp for display with date and time
 * @param {string} timestamp - ISO timestamp string
 * @returns {string} - Formatted date and time string
 */
export const formatDateTime = (timestamp) => {
  return formatLocalTime(timestamp, "dd MMM yyyy, hh:mm a");
};

/**
 * Formats timestamp for display with just date
 * @param {string} timestamp - ISO timestamp string
 * @returns {string} - Formatted date string
 */
export const formatDate = (timestamp) => {
  return formatLocalTime(timestamp, "dd MMM yyyy");
};

/**
 * Gets current date as local date string for database queries
 * @param {Date} date - Optional date object, defaults to now
 * @returns {string} - Date string in YYYY-MM-DD format
 */
export const toLocalDateString = (date = new Date()) => {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/**
 * Gets local day range for date filtering
 * @param {string} dateStr - Date string in YYYY-MM-DD format
 * @returns {Object} - Object with start and end Date objects
 */
export const getLocalDayRange = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const start = new Date(y, m - 1, d, 0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 1);
  return { start, end };
};