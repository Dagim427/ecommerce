// Accept a plain list or an object like { products: [...] }.
export const getList = (data, key) => {
  const list = Array.isArray(data) ? data : data?.[key];

  if (!Array.isArray(list)) throw new Error(`Invalid ${key} response.`);

  return list;
};

export const getErrorMessage = (err, fallback) =>
  err.response?.data?.message || fallback;
