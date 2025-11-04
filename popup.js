// Load saved settings when popup opens
document.addEventListener('DOMContentLoaded', function() {
  const enableToggle = document.getElementById('enableToggle');
  const exchangeRateInput = document.getElementById('exchangeRate');
  const updateRateButton = document.getElementById('updateRate');
  const statusDiv = document.getElementById('status');

  // Load saved settings
  chrome.storage.sync.get(['exchangeRate', 'isEnabled'], function(result) {
    if (result.exchangeRate) {
      exchangeRateInput.value = result.exchangeRate;
    }
    if (result.isEnabled !== undefined) {
      enableToggle.checked = result.isEnabled;
    }
  });

  // Handle toggle change
  enableToggle.addEventListener('change', function() {
    const isEnabled = this.checked;

    // Save to storage
    chrome.storage.sync.set({ isEnabled: isEnabled }, function() {
      // Send message to content script
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (tabs[0] && tabs[0].url && tabs[0].url.includes('screener.in')) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'toggleConversion',
            isEnabled: isEnabled
          }, function(response) {
            if (chrome.runtime.lastError) {
              // Ignore error if content script not ready
              console.log('Content script not ready:', chrome.runtime.lastError.message);
            }
            showStatus();
          });
        } else {
          showStatus();
        }
      });
    });
  });

  // Handle rate update
  updateRateButton.addEventListener('click', function() {
    const newRate = parseFloat(exchangeRateInput.value);

    if (isNaN(newRate) || newRate <= 0) {
      alert('Please enter a valid exchange rate');
      return;
    }

    // Save to storage
    chrome.storage.sync.set({ exchangeRate: newRate }, function() {
      // Send message to content script
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (tabs[0] && tabs[0].url && tabs[0].url.includes('screener.in')) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'updateRate',
            rate: newRate
          }, function(response) {
            if (chrome.runtime.lastError) {
              // Ignore error if content script not ready
              console.log('Content script not ready:', chrome.runtime.lastError.message);
            }
            showStatus();
          });
        } else {
          showStatus();
        }
      });
    });
  });

  // Allow Enter key to update rate
  exchangeRateInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      updateRateButton.click();
    }
  });

  function showStatus() {
    statusDiv.classList.add('show');
    setTimeout(function() {
      statusDiv.classList.remove('show');
    }, 2000);
  }
});
