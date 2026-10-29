import type { Route } from 'next';

/**
 * Checks a route literal, then widens it to `Route` so it can sit in a list.
 * A runtime string (slug, CMS field) is not a literal: cast that with `as Route`.
 */
export function route<const T extends string>(href: Route<T>): Route {
  return href as Route;
}
