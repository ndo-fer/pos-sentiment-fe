export type SearchParamMap = Record<string, string | string[] | undefined>;

export async function resolveSearchParams(
  value?: SearchParamMap | Promise<SearchParamMap>
) {
  return value ? await Promise.resolve(value) : {};
}

export function getSearchParam(
  params: SearchParamMap,
  key: string
): string | undefined {
  const value = params[key];

  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export function parsePageParam(value: string | undefined) {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return 1;
  }

  return parsed;
}

export function getPaginationRange(page: number, pageSize: number) {
  const from = (page - 1) * pageSize;

  return {
    from,
    to: from + pageSize - 1,
  };
}

export function getTotalPages(totalCount: number, pageSize: number) {
  return Math.max(1, Math.ceil(totalCount / pageSize));
}
