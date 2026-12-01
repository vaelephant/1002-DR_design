/** Design-library stub: no console nav tree. */
export type NavCrumb = { label: string; href?: string };

export function navBreadcrumbs(_pathname: string): NavCrumb[] {
  return [];
}
