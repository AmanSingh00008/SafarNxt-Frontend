// Only intercept plain, same-document link activations with real element targets.
export function getScrollAnchor(event, document) {
  if (event.defaultPrevented || event.button > 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return null;
  const link = event.target?.closest?.('a[href^="#"]');
  if (!link || link.hasAttribute('data-native-anchor') || link.hasAttribute('download')) return null;
  const browsingTarget = link.getAttribute('target');
  if (browsingTarget && browsingTarget.toLowerCase() !== '_self') return null;
  const href = link.getAttribute('href');
  if (!href || !href.startsWith('#') || href.length < 2) return null;
  try {
    return document.getElementById(decodeURIComponent(href.slice(1)));
  } catch {
    return null;
  }
}
