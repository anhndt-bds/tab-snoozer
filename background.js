// Listen for the alarm to fire
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name.startsWith('snooze_')) {
    openSnoozedTab(alarm.name);
  }
});

function openSnoozedTab(snoozeId) {
  // 1. Retrieve the URL from storage
  chrome.storage.local.get([snoozeId], (result) => {
    const data = result[snoozeId];
    
    if (data && data.url) {
      // 2. Open the tab
      chrome.tabs.create({ url: data.url, active: true });

      // 3. Send a notification
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png', // This will fail silently if no icon exists, which is fine
        title: 'Tab Woke Up',
        message: `Restored: ${data.title}`
      });

      // 4. Clean up storage
      chrome.storage.local.remove(snoozeId);
    }
  });
}