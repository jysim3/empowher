/** The time the site is built for. SITE_NOW (any date Date.parse reads) pins it, for checking a build at a chosen moment. */
export function siteNow(): Date {
  // @ts-expect-error -- process is supplied by the Node build runtime
  const pinned: string | undefined = process.env.SITE_NOW;
  return pinned ? new Date(pinned) : new Date();
}
