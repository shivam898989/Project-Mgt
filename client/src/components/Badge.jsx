import { STATUS_LABELS, PRIORITY_LABELS } from '../utils/constants';

/**
 * Badge component for status, priority, and role display
 * Automatically picks the right color based on the value
 */
export default function Badge({ value, type = 'status' }) {
  if (!value) return null;

  const labels = {
    status: STATUS_LABELS,
    priority: PRIORITY_LABELS,
  };

  // Use the label map if available, otherwise capitalize it
  const label = labels[type]?.[value] || value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return <span className={`badge badge-${value}`}>{label}</span>;
}
