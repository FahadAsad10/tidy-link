// Hidden page used only to write to the clipboard for the background worker.
// navigator.clipboard needs a focused document, which an offscreen page never is,
// so this uses a copy event, which also lets us set an HTML version for rich links.
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.target !== 'offscreen' || msg.type !== 'copy') return false;
  const onCopy = (e) => {
    e.preventDefault();
    e.clipboardData.setData('text/plain', msg.text);
    if (msg.html) e.clipboardData.setData('text/html', msg.html);
  };
  const box = document.getElementById('buffer');
  box.value = msg.text;
  box.select();
  document.addEventListener('copy', onCopy, { once: true });
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } finally {
    document.removeEventListener('copy', onCopy);
  }
  sendResponse(ok);
  return false;
});
