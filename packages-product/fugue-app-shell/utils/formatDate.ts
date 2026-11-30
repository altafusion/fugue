/**
 * formatDate – a utility shared across product apps via the @altafusion/fugue-app-shell layer.
 *
 * Files placed in `packages-product/fugue-app-shell/utils/` are auto-imported by every app
 * that extends this layer, just like composables.
 */
export function formatDate(
  date: Date | string | number,
  locale = 'en-US',
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }
): string {
  return new Intl.DateTimeFormat(locale, options).format(new Date(date))
}
