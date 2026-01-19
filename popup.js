document.addEventListener('DOMContentLoaded', () => {
  renderHistory();
});

// Receive XPath from Content Script
chrome.runtime.onMessage.addListener((request) => {
  if (request.type === "UPDATE_XPATH") {
    document.getElementById('xpath-display').innerText = request.data;
    saveToHistory(request.data);
  }
});

// Save to chrome.storage
function saveToHistory(xpath) {
  chrome.storage.local.get({ history: [] }, (data) => {
    let history = data.history;
    if (history[0] !== xpath) {
      history.unshift(xpath);
      history = history.slice(0, 5); 
      chrome.storage.local.set({ history }, renderHistory);
    }
  });
}

// Display History
function renderHistory() {
  chrome.storage.local.get({ history: [] }, (data) => {
    const list = document.getElementById('history-list');
    list.innerHTML = '';
    data.history.forEach(item => {
      const div = document.createElement('div');
      div.className = 'history-item';
      div.innerText = item;
      div.onclick = () => {
        document.getElementById('xpath-display').innerText = item;
        showToast("Selected!");
      };
      list.appendChild(div);
    });
  });
}

// Copy to Clipboard
document.getElementById('copy-btn').addEventListener('click', () => {
  const text = document.getElementById('xpath-display').innerText;
  if (text.includes('/') || text.includes('@')) {
    navigator.clipboard.writeText(text).then(() => showToast("COPIED!"));
  }
});

// Export to CSV
document.getElementById('download-btn').addEventListener('click', () => {
  chrome.storage.local.get({ history: [] }, (data) => {
    if (data.history.length === 0) return;
    let csvContent = "ID,XPath\n" + data.history.map((x, i) => `${i+1},"${x.replace(/"/g, '""')}"`).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "xpath_history.csv";
    link.click();
  });
});

function showToast(msg) {
  const toast = document.getElementById('copy-toast');
  toast.innerText = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}