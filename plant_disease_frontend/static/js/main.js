// --- Define the URL for your FastAPI backend ---
const BACKEND_URL = 'http://127.0.0.1:8000';

// --- Hardcoded list of local agro retailers ---
const agroRetailers = [
    { name: "Sri Srinivasa Fertilizers", lat: 16.1834, lon: 81.1310 },
    { name: "Annapurna Fertilisers & Pesticides", lat: 16.1759, lon: 81.1332 },
    { name: "Kisan Needs Agri Store", lat: 16.1911, lon: 81.1295 },
    { name: "Padmavathi Agro Agencies", lat: 16.1720, lon: 81.1398 },
    { name: "Sri Rama Agri Inputs", lat: 16.2050, lon: 81.1150 }
];

// --- Get references to all HTML elements ---
const uploadForm = document.getElementById('upload-form');
const fileInput = document.getElementById('file-input');
const imagePreview = document.getElementById('image-preview');

const resultsSection = document.getElementById('results-section');
const loadingSpinner = document.getElementById('loading-spinner');
const resultsContent = document.getElementById('results-content');

// Diagnosis Card elements
const diseaseNameEl = document.getElementById('disease-name');
const confidenceEl = document.getElementById('confidence');
const severityEl = document.getElementById('severity');
const saveDiagnosisBtn = document.getElementById('save-diagnosis-btn');
const saveStatusEl = document.getElementById('save-status');

// Financial Impact Card elements
const impactCard = document.getElementById('impact-card');
const impactCropNameEl = document.getElementById('impact-crop-name');
const impactYieldLossEl = document.getElementById('impact-yield-loss');
const impactFinancialLossEl = document.getElementById('impact-financial-loss');

// Treatment Card elements
const getTreatmentBtn = document.getElementById('get-treatment-btn');
const languageSelect = document.getElementById('language-select');
const treatmentPlanContent = document.getElementById('treatment-plan-content');
const retailerSection = document.getElementById('retailer-section');
const retailerList = document.getElementById('retailer-list');

// --- NEW: Download Button element ---
const downloadPlanBtn = document.getElementById('download-plan-btn');

// --- Store diagnosis data globally ---
let currentDiagnosis = {
    disease_name: null,
    severity_percentage: null,
    treatment_plan_text: null // <-- ADD THIS to store the raw text
};

// --- Helper function to get a unique user ID ---
function getUserId() {
    let userId = localStorage.getItem('agroDoctorUserId');
    if (!userId) {
        userId = 'user_' + Date.now() + Math.random().toString(36).substring(2, 15);
        localStorage.setItem('agroDoctorUserId', userId);
    }
    return userId;
}

// --- Event Listeners ---
fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (file) {
        imagePreview.src = URL.createObjectURL(file);
        imagePreview.classList.remove('hidden');
    }
});

uploadForm.addEventListener('submit', handleDiagnosis);
getTreatmentBtn.addEventListener('click', handleGetTreatment);
saveDiagnosisBtn.addEventListener('click', handleSaveDiagnosis);

// --- NEW: Event Listener for Download Button ---
downloadPlanBtn.addEventListener('click', handleDownloadPlan);


// --- Main function to handle the initial diagnosis ---
async function handleDiagnosis(e) {
    e.preventDefault();
    const file = fileInput.files[0];
    if (!file) { alert('Please select a file.'); return; }

    // Show loading state
    resultsSection.classList.remove('hidden');
    loadingSpinner.classList.remove('hidden');
    
    // Hide all result cards
    resultsContent.classList.add('hidden');
    impactCard.classList.add('hidden');
    treatmentPlanContent.classList.add('hidden');
    retailerSection.classList.add('hidden');
    downloadPlanBtn.classList.add('hidden'); // <-- HIDE download button on new diagnosis

    // Reset plan text
    currentDiagnosis.treatment_plan_text = null; 

    const formData = new FormData();
    formData.append('file', file);

    try {
        // --- API Call 1: Analyze the plant ---
        const response = await fetch(`${BACKEND_URL}/analyze-plant/`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) throw new Error('Network response was not ok.');
        const data = await response.json();
        
        currentDiagnosis.disease_name = data.disease_name;
        currentDiagnosis.severity_percentage = parseFloat(data.severity_percentage);
        
        diseaseNameEl.textContent = data.disease_name;
        confidenceEl.textContent = data.confidence;
        severityEl.textContent = data.severity_percentage;
        
        // --- API Call 2: Calculate financial impact ---
        await handleEconomicImpact();
        
        saveStatusEl.textContent = ''; 

    } catch (error) {
        console.error('Diagnosis Error:', error);
        resultsContent.innerHTML = `<p style="color: red;">Error during analysis. Please ensure the backend server is running correctly.</p>`;
    } finally {
        loadingSpinner.classList.add('hidden');
        resultsContent.classList.remove('hidden');
    }
}

// --- Function to get the economic impact ---
async function handleEconomicImpact() {
    if (!currentDiagnosis.disease_name) return;

    try {
        const url = `${BACKEND_URL}/calculate-impact/?disease_name=${currentDiagnosis.disease_name}&severity=${currentDiagnosis.severity_percentage}`;
        const response = await fetch(url);
        
        if (!response.ok) throw new Error('Impact calculation failed.');
        const impactData = await response.json();
        
        impactCropNameEl.textContent = impactData.crop_name;
        impactYieldLossEl.textContent = impactData.yield_loss_percentage;
        impactFinancialLossEl.textContent = `${impactData.potential_financial_loss_min.toLocaleString('en-IN')} - ${impactData.potential_financial_loss_max.toLocaleString('en-IN')}`;
        
        impactCard.classList.remove('hidden');
    } catch (error) {
        console.error('Economic Impact Error:', error);
        impactCard.classList.add('hidden');
    }
}


// --- Function to get the treatment plan ---
async function handleGetTreatment() {
    if (!currentDiagnosis.disease_name) return;
    const language = languageSelect.value;

    treatmentPlanContent.classList.remove('hidden');
    treatmentPlanContent.innerHTML = '<div class="spinner"></div><p>Generating treatment plan...</p>';
    downloadPlanBtn.classList.add('hidden'); // Hide button while loading

    try {
        const url = `${BACKEND_URL}/get-treatment/?disease_name=${currentDiagnosis.disease_name}&severity=${currentDiagnosis.severity_percentage}&language=${language}`;
        const response = await fetch(url);

        if (!response.ok) throw new Error('Network response was not ok.');
        const data = await response.json();

        // --- Store the raw text for download ---
        currentDiagnosis.treatment_plan_text = data.treatment_plan;
        
        // Use 'marked' library to parse Markdown into HTML
        treatmentPlanContent.innerHTML = marked.parse(data.treatment_plan);
        
        // --- Show the download button ---
        downloadPlanBtn.classList.remove('hidden'); 

    } catch (error) {
        console.error('Treatment Plan Error:', error);
        treatmentPlanContent.innerHTML = `<p style="color: red;">Could not fetch treatment plan.</p>`;
    }
}

// --- NEW: Function to handle downloading the plan ---
function handleDownloadPlan() {
    if (!currentDiagnosis.treatment_plan_text) {
        alert("No treatment plan to download.");
        return;
    }

    // Sanitize the disease name to create a valid filename
    const diseaseName = currentDiagnosis.disease_name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `${diseaseName}_treatment_plan.txt`;
    const content = currentDiagnosis.treatment_plan_text;

    // Create a "Blob" (a file-like object in memory)
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });

    // Create a temporary link element to trigger the download
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    
    // Add to page, click, and remove
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}


// --- (Your other functions: handleSaveDiagnosis, haversineDistance, displayNearbyRetailers all remain the same) ---
function handleSaveDiagnosis() {
    if (!currentDiagnosis.disease_name) {
        saveStatusEl.textContent = "Please diagnose first!";
        saveStatusEl.style.color = "red";
        return;
    }

    const token = localStorage.getItem('accessToken');
    if (!token) {
        saveStatusEl.innerHTML = 'You must be <a href="/login">logged in</a> to save a diagnosis.';
        saveStatusEl.style.color = "red";
        return;
    }
    
    saveStatusEl.textContent = "Getting your location...";
    saveStatusEl.style.color = "#4a5568";

    navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        saveStatusEl.textContent = "Saving diagnosis to map...";

        displayNearbyRetailers(latitude, longitude);
        
        const userId = getUserId(); 

        try {
            const response = await fetch(`${BACKEND_URL}/log-diagnosis/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({
                    disease_name: currentDiagnosis.disease_name,
                    severity: currentDiagnosis.severity_percentage,
                    latitude: latitude,
                    longitude: longitude
                })
            });

            if (!response.ok) throw new Error('Failed to save diagnosis. Are you logged in?');

            const result = await response.json();
            saveStatusEl.textContent = `✅ Diagnosis saved! Check the History & Map pages.`;
            saveStatusEl.style.color = "green";

        } catch (error) {
            console.error("Save Diagnosis Error:", error);
            saveStatusEl.textContent = "❌ Could not save diagnosis to the server.";
            saveStatusEl.style.color = "red";
        }

    }, (error) => {
        console.error("Geolocation Error:", error);
        saveStatusEl.textContent = "❌ Location permission denied. Please enable location services to use this feature.";
        saveStatusEl.style.color = "red";
    });
}

function haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
}

function displayNearbyRetailers(userLat, userLon) {
    agroRetailers.forEach(retailer => {
        retailer.distance = haversineDistance(userLat, userLon, retailer.lat, retailer.lon);
    });

    agroRetailers.sort((a, b) => a.distance - b.distance);

    retailerList.innerHTML = '';
    const closestRetailers = agroRetailers.slice(0, 3);
    
    closestRetailers.forEach(retailer => {
        const listItem = document.createElement('li');
        listItem.className = 'retailer-item';
        listItem.innerHTML = `
            <span class="retailer-name">${retailer.name}</span>
            <span class="retailer-distance">${retailer.distance.toFixed(1)} km away</span>
        `;
        retailerList.appendChild(listItem);
    });
    
    retailerSection.classList.remove('hidden');
}