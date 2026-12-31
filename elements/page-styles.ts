import tokensCss from '../tokens/tokens.css';
import baseCss from '../shared/base.css';
import tooltipCss from '../interactions/tooltip/tooltip.css';

/**
 * For a page that loads only the web components from a CDN, and not index.css: the tokens, and the
 * styles of what they add to the page itself, which are tooltips and texts for screen readers.
 * Does nothing when the page has the tokens already.
 */
export function addPageStyles() {
  if (getComputedStyle(document.documentElement).getPropertyValue('--reply-duration-base')) return;
  const sheet = new CSSStyleSheet(); // a strict Content Security Policy allows this, unlike a <style>
  sheet.replaceSync(tokensCss + baseCss + tooltipCss);
  document.adoptedStyleSheets = [sheet, ...document.adoptedStyleSheets];
}
