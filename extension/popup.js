const toggle = document.getElementById('enabled');
const status = document.getElementById('status');

const render = (on) => {
  toggle.checked = on;
  status.textContent = on ? 'On for music.youtube.com' : 'Off — YouTube Music looks as usual';
};

chrome.storage.local.get({ enabled: true }).then(({ enabled }) => render(enabled));

toggle.addEventListener('change', () => {
  const on = toggle.checked;
  render(on);
  chrome.storage.local.set({ enabled: on });
});
