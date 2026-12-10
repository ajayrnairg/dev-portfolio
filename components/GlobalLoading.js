const GlobalLoading = ({ isLoading }) => {
  return (
    <div
      className={`fixed inset-0 z-[100] transition-opacity duration-300 ease-in-out ${
        isLoading ? "visible opacity-100" : "invisible opacity-0 pointer-events-none"
      }`}
    >
      <div className="absolute inset-0 bg-primary/95 backdrop-blur-sm flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-full border-4 border-accent border-t-transparent animate-spin" />
          <div className="text-xs uppercase tracking-[0.25em] text-ink/90">
            Loading...
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalLoading;
