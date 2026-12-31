export const cleanQueryParams = (params: object): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== "" && value !== "all",
    ),
  );
