export const maxTitleLength = 200;

export function parseTitle(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const title = value.trim();
  if (title.length === 0 || [...title].length > maxTitleLength) return null;
  return title;
}

export function parseId(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string" || !/^[1-9][0-9]{0,17}$/.test(value)) {
    return null;
  }
  return value;
}
