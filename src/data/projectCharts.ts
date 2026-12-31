// Individual measurements from each repository's published comparison.
export const projectCharts: Record<
  string,
  { title: string; rows: [string, number][]; unit: string }
> = {
  'vice-city-web-container': {
    title: 'Time to the first playable street · 6 Mbps',
    rows: [
      ['Baseline', 163.6],
      ['Optimized', 71.7],
    ],
    unit: ' s',
  },
  'harness-bench': {
    title: 'Prompt tokens · geocat-comp-807',
    rows: [
      ['Codex', 0.67],
      ['Claude Code', 1.85],
      ['Qwen Code', 2.33],
      ['OpenCode', 9.53],
    ],
    unit: 'M',
  },
};
