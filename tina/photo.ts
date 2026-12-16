/** Address of a stored photo ("../../assets/events/x.jpg") while the editor runs on this computer. */
export const photoUrl = (stored?: string | null) =>
  stored ? `/src/assets/${stored.replace(/^.*?assets\//, '')}` : undefined;
