// The Create GIF button under the playground of the button, in the docs. Only `npm run demo` adds it, so it is never on the public page.
document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="/scripts/gif-button.css">');
document.querySelector('.play').insertAdjacentHTML('afterend', `<div class="gif">
  <button type="button">Create GIF</button>
  <p role="status"></p>
</div>`);

const area = document.querySelector('.gif');
const button = area.querySelector('button');
const say = (text) => { area.querySelector('p').textContent = text; };

button.addEventListener('click', async () => {
  if (button.ariaDisabled === 'true') return;
  button.ariaDisabled = 'true'; // not disabled, which would lose keyboard focus
  area.querySelector('img')?.remove();
  const appearance = document.querySelector('.play reply-complete-button').getAttribute('appearance') ?? 'circle';
  const name = `complete-button-${appearance}.gif`;
  say('Creating the GIF. This takes a few seconds.');
  try {
    const response = await fetch(`/create-gif?appearance=${appearance}`, { method: 'POST' });
    if (!response.ok) throw new Error(await response.text());
    const href = URL.createObjectURL(await response.blob());
    area.append(Object.assign(new Image(960, 540), { src: href, alt: 'The new GIF: one press of the button, from its label to the check and back' }));
    Object.assign(document.createElement('a'), { href, download: name }).click();
    say(`Done. It is in your downloads, and in share/${name}.`);
  } catch (error) {
    say(error instanceof TypeError ? 'The demo is not running anymore. Start it again with npm run demo.' : `That did not work. ${error.message}`);
  }
  button.ariaDisabled = 'false';
});
