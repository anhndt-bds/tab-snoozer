document.addEventListener('DOMContentLoaded', async () => {
  // 1. Get the current active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  // Update UI with tab info
  document.getElementById('tabTitle').textContent = tab.title;
  document.getElementById('tabIcon').src = tab.favIconUrl || 'icon.png';

  // Set default date picker value to now
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  document.getElementById('datePicker').value = now.toISOString().slice(0, 16);

  // Quick Action: +1 Hour
  document.getElementById('btn1h').addEventListener('click', () => {
    const d = new Date();
    d.setHours(d.getHours() + 1);
    snoozeTab(tab, d.getTime());
  });

  // Quick Action: Tomorrow 9 AM
  document.getElementById('btnTmrw').addEventListener('click', () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    snoozeTab(tab, d.getTime());
  });

  // Main Button: Snooze based on Picker
  document.getElementById('snoozeBtn').addEventListener('click', () => {
    const dateVal = document.getElementById('datePicker').value;
    if (!dateVal) return;
    const targetTime = new Date(dateVal).getTime();
    snoozeTab(tab, targetTime);
  });
});

function snoozeTab(tab, timestamp) {
  if (timestamp <= Date.now()) {
    alert("Please select a future time!");
    return;
  }

  const snoozeId = 'snooze_' + Date.now(); // Unique ID

  // 1. Save info to storage
  chrome.storage.local.set({
    [snoozeId]: {
      url: tab.url,
      title: tab.title
    }
  }, () => {
    // 2. Create the Alarm
    chrome.alarms.create(snoozeId, { when: timestamp });

    // 3. Show status and close tab
    const status = document.getElementById('status');
    status.style.display = 'block';
    
    setTimeout(() => {
      chrome.tabs.remove(tab.id);
      window.close(); // Close popup
    }, 800);
  });
}