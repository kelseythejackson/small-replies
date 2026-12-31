import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { Instance } from 'small-replies';

/**
 * Runs a create*() function on markup that Lit has rendered: what useEnhancer is for React.
 * It starts again when the element moves in the page.
 *
 * Lit may not render `${…}` text into a node the enhancer writes to: setting textContent
 * removes the markers Lit needs to find it again. Attributes are safe.
 */
export class Enhancer<I extends Instance> implements ReactiveController {
  api?: I;

  constructor(private host: ReactiveControllerHost & Element, private setup: () => I) {
    host.addController(this);
  }

  hostConnected() { this.host.requestUpdate(); }
  hostUpdated() { if (this.host.isConnected) this.api ??= this.setup(); }
  hostDisconnected() {
    this.api?.destroy();
    this.api = undefined;
  }
}
