export function isExperimentalBroadcastsEnabled(): boolean {
  return process.env.NEXT_PUBLIC_EXPERIMENTAL_BROADCASTS === "true";
}
