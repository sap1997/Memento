"use client";

import { Check } from "lucide-react";
import { PackageDetails } from "@/components/packages/PackageDetails";
import { cn } from "@/lib/cn";
import { PACKAGE_LIST, type PackageId } from "@/lib/packages";

interface PackagePickerProps {
  value: PackageId | null;
  onChange: (value: PackageId) => void;
}

export function PackagePicker({ value, onChange }: PackagePickerProps) {
  return (
    <fieldset>
      <legend className="sr-only">Package</legend>
      <div className="grid gap-4">
        {PACKAGE_LIST.map((pkg) => {
          const checked = value === pkg.id;
          return (
            <label
              key={pkg.id}
              className={cn(
                "relative flex cursor-pointer flex-col rounded-panel bg-white p-6 ring-1 ring-line transition-[box-shadow,transform] duration-300 ease-(--ease-soft)",
                "hover:-translate-y-0.5 hover:shadow-soft active:scale-[0.99]",
                "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-plum-600",
                checked && "shadow-lift ring-2 ring-plum-800",
              )}
            >
              <input
                type="radio"
                name="package"
                value={pkg.id}
                checked={checked}
                onChange={() => onChange(pkg.id)}
                className="sr-only"
              />
              <PackageDetails pkg={pkg} layout="row" headingLevel="p" />
              <span
                aria-hidden="true"
                className={cn(
                  "mt-6 flex h-11 items-center justify-center gap-2 rounded-full text-[0.9375rem] font-bold transition-colors sm:w-[13rem]",
                  checked ? "bg-plum-800 text-ivory-50" : "bg-plum-50 text-plum-800",
                )}
              >
                {checked ? (
                  <>
                    <Check className="size-4" strokeWidth={3} /> Selected
                  </>
                ) : (
                  `Choose ${pkg.name}`
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
