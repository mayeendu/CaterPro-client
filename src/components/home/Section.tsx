import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

export function SectionHeading({ title, description, id, className, action }: { title: string; description?: string; id: string; className?: string; action?: React.ReactNode }) {
  return (
    <Reveal className={cn("mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-2xl">
        <h2 id={id} className="text-3xl text-leaf sm:text-4xl">
          {title}
        </h2>
        {description && <p className="mt-3 text-lg text-ink/70">{description}</p>}
      </div>
      {action}
    </Reveal>
  );
}
