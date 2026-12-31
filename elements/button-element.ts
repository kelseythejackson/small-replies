import { LitElement } from 'lit';
import { query } from 'lit/decorators.js';

/** An element that is one native button: focus() and click() reach it. */
export abstract class ButtonElement extends LitElement {
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  @query('button') protected button!: HTMLButtonElement | null;

  override click() { this.button?.click(); }
}
