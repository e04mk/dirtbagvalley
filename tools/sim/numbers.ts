// Small number helpers for the bot's printed reports: mean, percentiles and dollars.

export function percentile(sortedValues: number[], fraction: number): number {
  if (sortedValues.length === 0) return 0;
  const index = Math.min(sortedValues.length - 1, Math.floor(fraction * sortedValues.length));
  return sortedValues[index];
}

export function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);
}

export function spread(label: string, values: number[]): string {
  const sorted = [...values].sort((a, b) => a - b);
  return `${label.padEnd(10)} min ${sorted[0]}  p10 ${percentile(sorted, 0.1)}  median ${percentile(sorted, 0.5)}` +
    `  p90 ${percentile(sorted, 0.9)}  max ${sorted[sorted.length - 1]}  mean ${mean(values).toFixed(1)}`;
}

export function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
