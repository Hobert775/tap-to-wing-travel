type Page<T> = PromiseLike<{ data: T[] | null; error: unknown }>;

/** The database returns a limited number of rows per request, so read until none are left. */
export async function fetchAll<T>(page: (from: number, to: number) => Page<T>): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await page(rows.length, rows.length + 999);
    if (error || !data) {
      console.error(error);
      throw new Error("We couldn't load the data. Please try again.");
    }
    if (!data.length) return rows;
    rows.push(...data);
  }
}
