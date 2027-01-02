import { html } from 'lit';

export const markup = html`<reply-complete-button>Complete</reply-complete-button>
  <reply-tab-group label="Server">
    <reply-tab panel="one">One</reply-tab><reply-tab panel="two">Two</reply-tab>
    <reply-tab-panel name="one">First</reply-tab-panel><reply-tab-panel name="two" active>Second</reply-tab-panel>
  </reply-tab-group>
  <reply-otp-input value="12"></reply-otp-input>
  <reply-reorder-list label="Server list"><reply-reorder-item>One</reply-reorder-item><reply-reorder-item>Two</reply-reorder-item></reply-reorder-list>
  <reply-dropzone accept=".txt">A text file</reply-dropzone>
  <reply-switch checked>Server switch</reply-switch>
  <button><reply-text-swap>Server text</reply-text-swap></button>`;
