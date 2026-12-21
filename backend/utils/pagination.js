export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

// Pagination is optional, so existing clients keep getting the full list.
// It turns on only when the request has ?page= or ?limit=.
// Returns null (no pagination) or { page, limit, offset }.
export const getPagination = (query) => {
  if (!query || (query.page === undefined && query.limit === undefined)) {
    return null;
  }

  const page = query.page ?? 1;
  const limit = query.limit ?? DEFAULT_LIMIT;

  return { page, limit, offset: (page - 1) * limit };
};

// SQL ending for a paginated query. page and limit are checked whole
// numbers (see pagination.validator.js), so they are safe to write directly.
// MySQL does not accept ? placeholders for LIMIT in prepared statements.
export const limitSql = (pagination) =>
  pagination ? ` LIMIT ${pagination.limit} OFFSET ${pagination.offset}` : "";

// Send the page details in headers, so the JSON body keeps its old shape.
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
