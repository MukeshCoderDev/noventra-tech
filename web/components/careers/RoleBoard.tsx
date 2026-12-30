"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import type { Route } from "next";
import type { Role, DepartmentId, RegionId } from "@/content/careers";
import { departments, workTypes, regions, workTypeLabel, departmentOf, regionsOf } from "@/content/careers";
import { withQuery } from "@/lib/routes";

interface RoleBoardProps {
  roles: readonly Role[];
}

/** Filterable, URL-synced list of open roles. Render inside `<Suspense>` (reads search params). */
export function RoleBoard({ roles }: RoleBoardProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const q = searchParams.get("q") ?? "";
  const department = searchParams.get("department") ?? "";
  const type = searchParams.get("type") ?? "";
  const region = searchParams.get("region") ?? "";

  const [query, setQuery] = useState(q);
  const timer = useRef<number | null>(null);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    const params = Object.fromEntries(next.entries());
    router.replace(withQuery(pathname as Route, params), { scroll: false });
  };

  // Debounce the text search so we do not push a history entry per keystroke.
  useEffect(() => {
    if (query === q) return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => update("q", query), 250);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, q]);

  const needle = q.toLowerCase();
  const visible = useMemo(
    () =>
      roles.filter((role) => {
        if (department && role.department !== department) return false;
        if (type && role.workType !== type) return false;
        if (region && !role.regions.includes(region as RegionId)) return false;
        if (needle) {
          const haystack = [role.title, role.summary, departmentOf(role).name, workTypeLabel(role.workType), ...regionsOf(role).map((r) => r.label)].join(" ").toLowerCase();
          if (!haystack.includes(needle)) return false;
        }
        return true;
      }),
    [roles, department, type, region, needle],
  );

  const active = [department, type, region, q].filter(Boolean).length;

  // Only offer choices that lead somewhere: a filter with no roles behind it is a dead end.
  const regionsWithRoles = regions.filter((r) => roles.some((role) => role.regions.includes(r.id)));
  const departmentsWithRoles = departments.filter((d) => roles.some((role) => role.department === d.id));
  const typesWithRoles = workTypes.filter((w) => roles.some((role) => role.workType === w.id));

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 border-y border-rule py-5 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
        <SearchInput value={query} onChange={setQuery} />
        <FilterSelect label="Department" value={department} onChange={(v) => update("department", v)} blank="All departments">
          {departmentsWithRoles.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect label="Work type" value={type} onChange={(v) => update("type", v)} blank="All types">
          {typesWithRoles.map((w) => (
            <option key={w.id} value={w.id}>
              {w.label}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect label="Region" value={region} onChange={(v) => update("region", v)} blank="All regions">
          {regionsWithRoles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </FilterSelect>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-5">
        <p className="label-mono m-0" aria-live="polite">
          {visible.length} open role{visible.length === 1 ? "" : "s"}
          {active > 0 && ` of ${roles.length}`}
        </p>
        {active > 0 && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              router.replace(pathname as Route, { scroll: false });
            }}
            className="cursor-pointer border-b border-rule-2 pb-1 text-[13px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            Clear filters
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="border-t border-rule-2 py-16 text-center">
          <p className="font-display m-0 text-[26px] leading-tight opsz-36">No roles match those filters.</p>
          <p className="m-0 mt-3 text-[15px] text-ink-2">Try a broader search, or send an open application and we will keep it on file.</p>
          <Link href="/careers/apply" className="mt-6 inline-flex items-center gap-2 border-b border-rule-2 pb-1.5 text-[13.5px] font-medium text-ink hover:border-accent hover:text-accent">
            Send an open application <span aria-hidden="true">→</span>
          </Link>
        </div>
      ) : (
        <ul className="m-0 list-none border-t border-rule-2 p-0">
          {visible.map((role) => (
            <RoleRow key={role.slug} role={role} departmentFilter={department as DepartmentId | ""} />
          ))}
        </ul>
      )}
    </div>
  );
}

function RoleRow({ role }: { role: Role; departmentFilter: DepartmentId | "" }) {
  const dept = departmentOf(role);
  return (
    <li className="border-b border-rule">
      <Link href={`/careers/${role.slug}` as Route} className="group grid grid-cols-1 gap-3 py-5 transition-colors hover:bg-accent-soft md:grid-cols-12 md:items-baseline md:gap-6">
        <span className="font-display text-[22px] leading-[1.2] opsz-36 md:col-span-5">{role.title}</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent md:col-span-2">{dept.name}</span>
        <span className="text-[13.5px] text-ink-2 md:col-span-2">{workTypeLabel(role.workType)}</span>
        <span className="text-[13.5px] text-ink-3 md:col-span-2">{regionsOf(role).map((r) => r.label.replace("Remote — ", "")).join(" · ")}</span>
        <span aria-hidden="true" className="hidden text-right text-base text-ink-3 transition-transform group-hover:translate-x-1 group-hover:text-accent md:block">
          →
        </span>
      </Link>
    </li>
  );
}

function SearchInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label-mono mb-2 block">
        Search
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Role, skill, language or region"
        autoComplete="off"
        className="control max-w-[420px]"
      />
    </div>
  );
}

function FilterSelect({ label, value, onChange, blank, children }: { label: string; value: string; onChange: (v: string) => void; blank: string; children: ReactNode }) {
  const id = useId();
  return (
    <div className="min-w-[180px]">
      <label htmlFor={id} className="label-mono mb-2 block">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="control cursor-pointer">
        <option value="">{blank}</option>
        {children}
      </select>
    </div>
  );
}
