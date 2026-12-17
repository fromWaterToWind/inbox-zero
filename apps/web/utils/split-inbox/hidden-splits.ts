// Fork: tabs the user hid from the tab bar. Hiding every tab would leave no
// way back, so then all of them show.
export function partitionHiddenSplits<T extends { id: string }>(
  splits: T[],
  hiddenIds: readonly string[],
): { visible: T[]; hidden: T[] } {
  const hiddenSet = new Set(hiddenIds);
  const visible = splits.filter((split) => !hiddenSet.has(split.id));
  if (!visible.length) return { visible: splits, hidden: [] };
  return {
    visible,
    hidden: splits.filter((split) => hiddenSet.has(split.id)),
  };
}

export function setSplitHidden(
  hiddenIds: readonly string[],
  splitId: string,
  hidden: boolean,
): string[] {
  const rest = hiddenIds.filter((id) => id !== splitId);
  return hidden ? [...rest, splitId] : rest;
}
