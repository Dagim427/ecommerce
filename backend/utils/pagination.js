export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

export const getPagination = (query) => {
  if (!query || (query.page === undefined && query.limit === undefined)) {
    return null;
  }

  const page = query.page ?? 1;
  const limit = query.limit ?? DEFAULT_LIMIT;

  return { page, limit, offset: (page - 1) * limit };
};

export const limitSql = (pagination) =>
  pagination ? ` LIMIT ${pagination.limit} OFFSET ${pagination.offset}` : "";

export const setPaginationHeaders = (res, pagination, total) => {
  if (!pagination) return;

  res.set({
    "X-Total-Count": String(total),
    "X-Page": String(pagination.page),
    "X-Limit": String(pagination.limit),
    "X-Total-Pages": String(Math.ceil(total / pagination.limit)),
  });
};

export const PAGINATION_HEADERS = [
  "X-Total-Count",
  "X-Page",
  "X-Limit",
  "X-Total-Pages",
];
