// plant_disease_frontend/static/js/history.js

const BACKEND_URL = 'http://127.0.0.1:8000';
const historyList = document.getElementById('history-list');
const compareBtn = document.getElementById('compare-btn');
const comparisonResult = document.getElementById('comparison-result');

// A simple way to get a unique ID for the user/device
function getUserId() {
    let userId = localStorage.getItem('agroDoctorUserId');
    if (!userId) {
        userId = 'user_' + Date.now() + Math.random().toString(36).substring(2, 15);
        localStorage.setItem('agroDoctorUserId', userId);
    }
    return userId;
}

// Function to fetch and display history
async function loadHistory() {
    const token = localStorage.getItem('accessToken');
    if (!token) {
        historyList.innerHTML = '<p>Please <a href="/login">login</a> to view your history.</p>';
        return;
    }

    try {
        // Change the URL to /history/me/ and add the Authorization header
        const response = await fetch(`${BACKEND_URL}/history/me/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch history');
        
        const records = await response.json();
        
        historyList.innerHTML = ''; // Clear loading message
        if (records.length === 0) {
            historyList.innerHTML = '<p>No saved diagnoses yet. Use the Analyzer to save your first record!</p>';
            return;
        }

        records.forEach(record => {
            const recordEl = document.createElement('div');
            recordEl.className = 'history-item';
            recordEl.innerHTML = `
                <input type="checkbox" class="history-checkbox" 
                       data-severity="${record.severity}" 
                       data-date="${new Date(record.timestamp).toLocaleDateString()}">
                <div class="history-details">
                    <span class="history-disease">${record.disease_name}</span>
                    <span class="history-severity">Severity: ${record.severity.toFixed(2)}%</span>
                    <span class="history-date">Date: ${new Date(record.timestamp).toLocaleDateString()}</span>
                </div>
            `;
            historyList.appendChild(recordEl);
        });

    } catch (error) {
        console.error("Error loading history:", error);
        historyList.innerHTML = '<p style="color: red;">Could not load your history.</p>';
    }
}

// Event listener for the compare button
compareBtn.addEventListener('click', () => {
    const checkedBoxes = document.querySelectorAll('.history-checkbox:checked');
    if (checkedBoxes.length !== 2) {
        alert("Please select exactly two records to compare.");
        return;
    }

    const record1 = {
        severity: parseFloat(checkedBoxes[0].dataset.severity),
        date: checkedBoxes[0].dataset.date
    };
    const record2 = {
        severity: parseFloat(checkedBoxes[1].dataset.severity),
        date: checkedBoxes[1].dataset.date
    };

    const severityChange = record2.severity - record1.severity;
    
    let resultMessage = `Comparison between ${record1.date} and ${record2.date}: Severity changed by ${severityChange.toFixed(2)}%. `;
    if (severityChange < 0) {
        resultMessage += '✅ Your treatment appears to be working!';
        comparisonResult.style.color = 'green';
    } else if (severityChange > 0) {
        resultMessage += '⚠️ The disease severity has increased.';
        comparisonResult.style.color = 'orange';
    } else {
        resultMessage += 'No change in severity was observed.';
        comparisonResult.style.color = 'inherit';
    }
    comparisonResult.textContent = resultMessage;
});

// Enable/disable compare button based on selection
historyList.addEventListener('change', () => {
    const checkedCount = document.querySelectorAll('.history-checkbox:checked').length;
    compareBtn.disabled = checkedCount !== 2;
});

// Load the history when the page opens
document.addEventListener('DOMContentLoaded', loadHistory);