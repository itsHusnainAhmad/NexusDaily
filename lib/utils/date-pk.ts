
export const PKT = 'Asia/Karachi';

/**
 * Format a date string or Date object to Pakistani date format in English.
 * @returns "April 12, 2026" style output
 */
export function formatDatePK(dateInput: string | Date): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return d.toLocaleDateString('en-US', {
    timeZone: PKT,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * @returns "02:30 PM"
 */
export function formatTimePK(dateInput: string | Date): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return d.toLocaleTimeString('en-US', {
    timeZone: PKT,
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * @returns "April 12, 2026 — 02:30 PM"
 */
export function formatDateTimePK(dateInput: string | Date): string {
  return `${formatDatePK(dateInput)} — ${formatTimePK(dateInput)}`;
}

/**
 * @returns "Apr 12, 2026"
 */
export function formatDateShortEN(dateInput: string | Date): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return d.toLocaleDateString('en-US', {
    timeZone: PKT,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
