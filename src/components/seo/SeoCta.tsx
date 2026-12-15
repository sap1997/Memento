import { ButtonArrow, ButtonLink } from "@/components/ui/Button";
import { createHref } from "@/lib/create-flow";
import type { OccasionId } from "@/lib/occasions";
import type { PackageId } from "@/lib/packages";

export function SeoCta({
  title,
  description,
  label,
  occasionId,
  packageId,
  href,
}: {
  title: string;
  description?: string;
  label: string;
  occasionId?: OccasionId | null;
  packageId?: PackageId;
  href?: string;
}) {
  const to = href ?? createHref({ occasion: occasionId ?? undefined, package: packageId });
  return (
    <aside className="mt-16 overflow-hidden rounded-panel bg-plum-900 px-6 py-10 text-center text-ivory-50 sm:px-10">
      <h2 className="font-display text-display-md text-balance">{title}</h2>
      {description ? <p className="mx-auto mt-3 max-w-xl text-plum-200">{description}</p> : null}
      <ButtonLink href={to} variant="light" size="lg" className="mt-7">
        {label}
        <ButtonArrow />
      </ButtonLink>
      <p className="mt-4 text-sm text-plum-300">Takes a few minutes. They open it with a tap — no app, no login.</p>
    </aside>
  );
}
