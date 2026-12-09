const addPOIButton = document.getElementById('addPOI');
const deletePOIButton = document.getElementById('deletePOI');
const namePOIButton = document.getElementById('namePOI');
const activeButton = document.getElementById('activeButton');
const nameInput = document.getElementById('name');

let placingPOI = false;
let deletingPOI = false;

let selectedPOI;

const fields = ['name', 'shape', 'color', 'description', 'coordinates', 'sector'];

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
  marker.id = markerId;
  marker.style.left = `${x}px`;
  marker.style.top = `${y}px`;

  // Appends the marker to the canvas and resets the placingPOI state
  canvas.appendChild(marker);

  marker.addEventListener('pointerover', () => {
    
  });

  marker.addEventListener('pointerout', () => {
    
  });

  marker.addEventListener('click', () => {
    selectedPOI = marker;
    document.getElementById('name').value = marker.dataset.name || marker.id;
    // document.getElementById('shape').value = marker.shape;
    // document.getElementBy
    // document.getElementById('color').value = marker.color;
    // document.getElementById('description').value = marker.description;
    document.getElementById('coordinates').value = `${x.toFixed(2)}, ${y.toFixed(2)}`;
    // document.getElementById('sector').value = marker.sector;

    fields.forEach((field) => {
      if (field !== 'name' && field !== 'coordinates') {
        document.getElementById(field).value = marker.dataset[field] || '';
      }
      
    });
  });
});