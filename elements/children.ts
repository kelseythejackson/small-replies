import { isServer, type ReactiveController, type ReactiveControllerHost } from 'lit';

/**
 * The child elements of a host, for one that renders something else depending on them.
 *
 * A server does not know them. And when the browser takes over HTML from a server, Lit expects
 * its first render to be the same as the server's, and leaves the HTML as it is. So in both
 * `known` is false and `all` is empty. In the browser, a second render with the children follows.
 */
export class Children implements ReactiveController {
  known: boolean;

  constructor(private host: ReactiveControllerHost & Element) {
    this.known = !isServer && !host.shadowRoot; // a server's HTML brings its own shadow root
    host.addController(this);
  }

  get all(): Element[] { return this.known ? [...this.host.children] : []; }

  hostUpdated() {
    if (this.known) return;
    this.known = true;
    this.host.requestUpdate();
  }
}
