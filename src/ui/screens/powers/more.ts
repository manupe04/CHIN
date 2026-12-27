/** Whether a scroller still hides content below: its bottom padding (`pad`) and a stray fraction do not count. */
export const hasMore = (s: { scrollTop: number; clientHeight: number; scrollHeight: number; pad: number }): boolean =>
  s.scrollHeight - s.clientHeight - s.scrollTop > s.pad + 1;
