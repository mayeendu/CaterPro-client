const bdt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

// "৳1,250". Uses Indian digit grouping, as is usual in Bangladesh.
export function formatBDT(amount: number): string {
  return `৳${bdt.format(amount)}`;
}

export function pluralize(count: number, one: string, many = `${one}s`): string {
  return `${count.toLocaleString("en-IN")} ${count === 1 ? one : many}`;
}
