const LoadingSpinner = ({ isLoading }: { isLoading: boolean }) => {
  if (!isLoading) return null;

  return (
    <div
      className="fixed inset-0 bg-gray-800 bg-opacity-30 flex items-center justify-center z-[99] !m-0"
      data-testid="loading-spinner"
    >
      <div className="bg-white p-6 rounded-lg shadow-lg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-300 border-t-primary"></div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
