chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'full-screen',
      title: '@full_screen',
      contexts: ['page']
    });
    chrome.contextMenus.create({
      id: 'lazy-frameloads',
      title: '@lazy_frameloads',
      contexts: ['page']
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab?.id) return;
  try {
    if (info.menuItemId === 'full-screen') {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => document.documentElement.requestFullscreen()
      });
    } else if (info.menuItemId === 'lazy-frameloads') {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id, frameIds: [0] },
        func: function() {
          var el = document.fullscreenElement;
          var iframe = el && el.querySelector ? el.querySelector('iframe') : null;
          if (iframe) {
            var url = location.href;
            iframe.src = '';
            iframe.src = url + (url.indexOf('?') >= 0 ? '&' : '?') + '_=' + Date.now();
            return;
          }
          var id = 'fs-refresh-iframe';
          var existing = document.getElementById(id);
          if (existing) existing.remove();
          var container = document.createElement('div');
          container.id = id;
          container.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;';
          iframe = document.createElement('iframe');
          iframe.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:none;';
          container.appendChild(iframe);
          document.body.appendChild(container);
          container.requestFullscreen().then(function() {
            setTimeout(function() { iframe.src = location.href; }, 5500);
          });
          document.addEventListener('fullscreenchange', function cleanup() {
            if (!document.fullscreenElement) {
              container.remove();
              document.removeEventListener('fullscreenchange', cleanup);
            }
          });
        }
      });
    }
  } catch (err) {
    console.error(err);
  }
});
