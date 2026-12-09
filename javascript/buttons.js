const addPOIButton = document.getElementById('addPOI');
const deletePOIButton = document.getElementById('deletePOI');
const namePOIButton = document.getElementById('namePOI');
const activeButton = document.getElementById('activeButton');
const nameInput = document.getElementById('name');

let placingPOI = false;
let deletingPOI = false;

let selectedPOI;

const fields = ['name', 'width', 'height', 'border', 'borderRadius', 'color', 'description', 'coordinates', 'sector'];

fields.forEach((field) => {
  document.getElementById(field).addEventListener('input', (event) => {
    if (selectedPOI) selectedPOI.dataset[field] = event.target.value;
  });
});


function setActiveButton(message) {
  activeButton.textContent = message;
}


addPOIButton.addEventListener('click', () => {
  if (!placingPOI && !deletingPOI) {
    placingPOI = true;
    setActiveButton('Add POI');
  }

  else {
    placingPOI = false;
    setActiveButton('None');
  }
});

deletePOIButton.addEventListener('click', () => {
  if (!placingPOI && !deletingPOI) {
    deletingPOI = true;
    setActiveButton('Delete POI');
  }

  else {
    deletingPOI = false;
    setActiveButton('None');
  }
});

viewport.addEventListener('click', (event) => {
  // If the clicked element is a POI marker, remove it from the canvas
  if (deletingPOI && event.target.classList.contains('poi')) {
    event.target.remove();
    return;
  }

  if (!placingPOI) return;

  // Calculates the position of the click
  const rect = viewport.getBoundingClientRect();
  const x = (event.clientX - rect.left - pointX) / scale;
  const y = (event.clientY - rect.top - pointY) / scale;

  // Creates a marker element and positions it on the canvas
  const marker = document.createElement('span');
  marker.className = 'poi';
  let markerId = `${Date.now()}`; // Unique ID for the marker
  let markerWidth = marker.style.width = '18px';
  let markerHeight = marker.style.height = '18px';
  let markerBorder = marker.style.border = '2px solid white';
  let markerBorderRadius = marker.style.borderRadius = '50%';
  let markerColor = marker.style.backgroundColor = 'red';
  marker.style.left = `${x}px`;
  marker.style.top = `${y}px`;
  let canvas = document.getElementById('canvas');
  // Appends the marker to the canvas and resets the placingPOI state
  canvas.appendChild(marker);


  marker.addEventListener('click', () => {
    selectedPOI = marker;
    document.getElementById('name').value = marker.dataset.name || markerId;
    document.getElementById('width').value = marker.dataset.width || markerWidth;
    document.getElementById('height').value = marker.dataset.height || markerHeight;
    document.getElementById('border').value = marker.dataset.border || markerBorder;
    document.getElementById('borderRadius').value = marker.dataset.borderRadius || markerBorderRadius;
    document.getElementById('color').value = marker.dataset.color || markerColor;
    // document.getElementById('description').value = marker.description;
    document.getElementById('coordinates').value = `${x.toFixed(2)}, ${y.toFixed(2)}`;
    // document.getElementById('sector').value = marker.sector;

    fields.forEach((field) => {
      if (field !== 'name' && field !== 'coordinates' && field !== 'width' && field !== 'height' && field !== 'border' && field !== 'borderRadius' && field !== 'color') {
        document.getElementById(field).value = marker.dataset[field] || '';
      }
      
    });
  });
});