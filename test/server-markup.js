// Every web component, for scripts/build-test.mjs to render on the server. test/server.js then takes them over.
import { html } from 'lit';

export const markup = html`
<reply-button ripple quiet>Save</reply-button>
<reply-loading-button>Publish post</reply-loading-button>
<reply-copy-button text="Hello">Copy link</reply-copy-button>
<reply-like-button count="5" liked></reply-like-button>
<reply-progress-bar label="Upload" value="40"></reply-progress-bar>
<button type="button">Inbox <reply-notification-badge count="2"></reply-notification-badge></button>
<reply-animated-number value="1200"></reply-animated-number>
<reply-tooltip text="Downloads a CSV"><button type="button">Export</button></reply-tooltip>
<reply-tabs label="Project">
  <reply-tab slot="tab">Overview</reply-tab>
  <reply-tab slot="tab" selected>Activity</reply-tab>
  <reply-tab-panel>Due Friday.</reply-tab-panel>
  <reply-tab-panel>2 files were updated.</reply-tab-panel>
</reply-tabs>
<reply-accordion single>
  <reply-accordion-item open><span slot="summary">Can I change plans?</span><p>Yes.</p></reply-accordion-item>
  <reply-accordion-item><span slot="summary">Can I cancel?</span><p>Yes.</p></reply-accordion-item>
</reply-accordion>
<form>
  <reply-segmented-control label="View" name="view">
    <reply-segment value="day">Day</reply-segment>
    <reply-segment value="week" checked>Week</reply-segment>
  </reply-segmented-control>
</form>
<reply-dialog id="with-footer">
  <h2 slot="heading">Delete this project?</h2>
  <p>You can’t get it back.</p>
  <button type="button" slot="footer">Keep it</button>
</reply-dialog>
<reply-dialog id="without-footer" label="Note"><p>Hello.</p></reply-dialog>
<reply-menu-button><span slot="button">More</span>
  <reply-menu-item value="rename">Rename</reply-menu-item>
  <reply-menu-item value="delete">Delete</reply-menu-item>
</reply-menu-button>`;
