// The URL for your FastAPI backend
const BACKEND_URL = 'http://127.0.0.1:8000';

// Initialize the map and set its view to a central point in Andhra Pradesh
// Coordinates for Vijayawada: [16.5062, 80.6480]
const map = L.map('map').setView([16.5062, 80.6480], 8);

// Add a tile layer from OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Function to fetch hotspot data from the backend
async function fetchHotspots() {
    try {
        const response = await fetch(`${BACKEND_URL}/get-hotspots/`);
        if (!response.ok) {
            throw new Error('Could not fetch hotspot data.');
        }
        const hotspots = await response.json();
        
        // Add a marker for each hotspot
        hotspots.forEach(spot => {
            L.marker([spot.latitude, spot.longitude])
                .addTo(map)
                .bindPopup(`<b>Disease:</b> ${spot.disease_name}<br><b>Reported:</b> ${new Date(spot.timestamp).toLocaleDateString()}`);
        });

    } catch (error) {
        console.error("Error fetching hotspots:", error);
        // You could display an error message on the map page if you want
    }
}

// Fetch the data when the page loads
fetchHotspots();