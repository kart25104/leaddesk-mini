export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="text-center py-16 px-4">
      <h3 className="text-sm font-medium text-neutral-900">{title}</h3>
      <p className="text-sm text-neutral-500 mt-1">{description}</p>
    </div>
  );
}
