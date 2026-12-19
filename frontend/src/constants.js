export const ISSUE_CATEGORIES = [
  'Road Damage',
  'Garbage Management',
  'Water Leakage',
  'Street Light',
  'Drainage',
  'Other',
];

export const ISSUE_STATUSES = ['Pending', 'In Progress', 'Resolved'];

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
