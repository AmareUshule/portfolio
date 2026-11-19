/**
 * The first page a visitor sees is prerendered HTML that React hydrates. Entrance animations
 * must not hide that content (it would flash invisible, or never show without JavaScript),
 * so components skip their entrance animation while this is true. It turns false on the
 * first client-side navigation, or immediately when there was no prerendered markup.
 */
let initialLoad = true

export const isInitialLoad = () => initialLoad

export function endInitialLoad(): void {
  initialLoad = false
}
