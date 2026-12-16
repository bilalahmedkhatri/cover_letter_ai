export default function Loading() {
  return (
    <div role="status" aria-label="Loading page" className="flex min-h-[60vh] items-center justify-center bg-[#edf0ee]">
      <span aria-hidden="true" className="size-8 animate-spin rounded-full border-[3px] border-[#d0dfd4] border-t-[#08794d] motion-reduce:animate-none" />
      <span className="sr-only">Loading page</span>
    </div>
  );
}
