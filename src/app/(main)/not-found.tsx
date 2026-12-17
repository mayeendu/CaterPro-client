import { NotFoundMessage } from "@/components/shared/NotFoundMessage";

// For notFound() inside the site layout (for example an unknown package), which already has the header.
export default function NotFound() {
  return (
    <div className="flex items-center justify-center px-6 py-20 sm:py-28">
      <NotFoundMessage />
    </div>
  );
}
