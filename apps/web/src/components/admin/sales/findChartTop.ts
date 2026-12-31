// The number at the top of the chart: the next round one, such as 4,000 for
// 3,600.
export function findChartTop(highestEtb: number) {
  const size = 10 ** Math.floor(Math.log10(Math.max(highestEtb, 10)));
  const steps = [1, 1.5, 2, 3, 4, 5, 6, 8, 10];
  const step = steps.find((step) => step * size >= highestEtb) ?? 10;
  return step * size;
}
