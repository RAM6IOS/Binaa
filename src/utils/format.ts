export function formatDZD(value: number): string {
  return `${Math.round(value).toLocaleString('en-US')} DZD`;
}

export function formatNum(value: number): string {
  return value.toLocaleString('en-US');
}
