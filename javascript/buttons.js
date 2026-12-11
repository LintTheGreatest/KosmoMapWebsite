const addPOIButton = document.getElementById('addPOI');
const deletePOIButton = document.getElementById('deletePOI');
const namePOIButton = document.getElementById('namePOI');
const activeButton = document.getElementById('activeButton');
const nameInput = document.getElementById('name');

let placingPOI = false;
let deletingPOI = false;

let selectedPOI;

const fields = ['name', 'width', 'height', 'border', 'borderRadius', 'color', 'description', 'left', 'top', 'sector'];

fields.forEach((field) => {
  document.getElementById(field).addEventListener('input', (event) => {
    if (!selectedPOI) return;
    
    const widthValue = event.target.value.trim();
    const heightValue = event.target.value.trim();
    selectedPOI.dataset[field] = event.target.value;

    if (field === 'width') {
      selectedPOI.style.width = `${event.target.value}px`;
    }

    if (field === 'height') {
      selectedPOI.style.height = `${event.target.value}px`;
    }

    if (field === 'border') {
      selectedPOI.style.border = `${event.target.value}`;
    }

    if (field === 'borderRadius') {
      selectedPOI.style.borderRadius = `${event.target.value}`;
    }

    if (field === 'color') {
      selectedPOI.style.backgroundColor = `${event.target.value}`;
    }

    if (field === 'left') {
      selectedPOI.style.left = `${event.target.value}px`;
    }

    if (field === 'top') {
      selectedPOI.style.top = `${event.target.value}px`;
    }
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
  let markerPointX = marker.style.left = `${x}px`;
  let markerPointY = marker.style.top = `${y}px`;
  let markerDescription = "POI";
  let canvas = document.getElementById('canvas');
  // Appends the marker to the canvas and resets the placingPOI state
  canvas.appendChild(marker);

//  `${x.toFixed(2)}, ${y.toFixed(2)}`;
  marker.addEventListener('click', () => {
    selectedPOI = marker;
    document.getElementById('name').value = marker.dataset.name || markerId;
    document.getElementById('width').value = marker.dataset.width || markerWidth;
    document.getElementById('height').value = marker.dataset.height || markerHeight;
    document.getElementById('border').value = marker.dataset.border || markerBorder;
    document.getElementById('borderRadius').value = marker.dataset.borderRadius || markerBorderRadius;
    document.getElementById('color').value = marker.dataset.color || markerColor;
    document.getElementById('description').value = marker.dataset.description || markerDescription;
    document.getElementById('left').value = marker.dataset.left || markerPointX;
    document.getElementById('top').value = marker.dataset.top || markerPointY;
    // document.getElementById('sector').value = marker.sector;

    fields.forEach((field) => {
      if (field !== 'name' && field !== 'left' && field !== 'top' && field !== 'width' && field !== 'height' && field !== 'border' && field !== 'borderRadius' && field !== 'color' && field !== 'description' && field !== 'sector') {
        document.getElementById(field).value = marker.dataset[field] || '';
      }
    });
  });
});