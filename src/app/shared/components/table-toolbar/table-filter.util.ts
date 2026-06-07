import { TableFilterDef } from './table-toolbar.component';

export function createFilterValues(filters: TableFilterDef[]): Record<string, string> {
  return Object.fromEntries(filters.map((f) => [f.key, '']));
}

export function applyTableFilters<T extends Record<string, unknown>>(
  rows: T[],
  searchTerm: string,
  filterValues: Record<string, string>,
  filters: TableFilterDef[]
): T[] {
  let result = [...rows];

  if (searchTerm.trim()) {
    const term = searchTerm.trim().toLowerCase();
    result = result.filter((row) =>
      Object.values(row).some((v) => String(v ?? '').toLowerCase().includes(term))
    );
  }

  for (const filter of filters) {
    const selected = filterValues[filter.key];
    if (!selected) continue;

    const field = filter.field ?? filter.key;
    result = result.filter((row) => {
      const value = String(row[field] ?? '').toLowerCase();
      if (filter.match === 'includes') {
        return value.includes(selected.toLowerCase());
      }
      return value === selected.toLowerCase();
    });
  }

  return result;
}

export function allFilterOption(label: string): { value: string; label: string } {
  return { value: '', label };
}
