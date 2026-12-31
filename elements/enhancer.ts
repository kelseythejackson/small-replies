import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { Instance } from 'small-replies';

/**
 * Runs a create*() function on markup that Lit has rendered: what useEnhancer is for React.
 * It starts again when the element moves in the page, or when one of its `settings` changes.
 * A new function among them does not count, as frameworks often pass a new one each time.
 * So `setup` should call `this.format(…)` and not hand over `this.format` itself.
 *
 * Lit may not render `${…}` text into a node the enhancer writes to: setting textContent
 * removes the markers Lit needs to find it again. Attributes are safe.
 */
export class Enhancer<I extends Instance> implements ReactiveController {
  api?: I;
  private used = '';

  constructor(
    private host: ReactiveControllerHost & Element,
    private setup: () => I | undefined, // undefined: not yet, try again at the next update
    private settings: () => unknown[] = () => [],
  ) {
    host.addController(this);
  }

  hostConnected() { this.host.requestUpdate(); }
  hostUpdated() {
    if (!this.host.isConnected) return;
    const settings = JSON.stringify(this.settings(), (_, value) => (typeof value === 'function' ? 'fn' : value));
    if (this.api && settings === this.used) return;
    this.used = settings;
    this.api?.destroy();
    this.api = this.setup();
  }
  hostDisconnected() {
    this.api?.destroy();
    this.api = undefined;
  }
}
