const Spinner = ({ className = 'h-10 w-10' }) => (
  <div
    className={`animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600 ${className}`}
    role="status"
    aria-label="Loading"
  />
);

export default Spinner;
