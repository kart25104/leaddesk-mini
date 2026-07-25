export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="text-center py-16 px-4">
      <p className="text-sm text-red-600">Couldn&apos;t load leads.</p>
      <button
        onClick={onRetry}
        className="inline-block mt-4 rounded-md border border-neutral-300 text-sm font-medium px-4 py-2 hover:bg-neutral-50"
      >
        Retry
      </button>
    </div>
  );
}
