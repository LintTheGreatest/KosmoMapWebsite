const addPOIButton = document.getElementById('addPOI');
const removePOIButton = document.getElementById('removePOI');
const renamePOIButton = document.getElementById('renamePOI');
const colorPOIButton = document.getElementById('colorPOI');
const shapePOIButton = document.getElementById('shapePOI');
const hoveredPOIName = document.getElementById('hoveredPOIName');
const poiStatus = document.getElementById('poiStatus');

const supabase = window.KOSMO_SUPABASE;
const supabaseUrl = supabase?.url?.replace(/\/$/, '');
const supabaseKey = supabase?.anonKey;

const poisEndpoint = supabaseUrl ? `${supabaseUrl}/rest/v1/pois` : null;
const isConfigured = Boolean(
  supabaseUrl &&
  supabaseKey &&
  !supabaseUrl.includes('YOUR-PROJECT') &&
  !supabaseKey.includes('YOUR_SUPABASE')
);

let placingPOI = false;
let removingPOI = false;
let renamingPOI = false;
let coloringPOI = false;
let shapingPOI = false;

function setPOIStatus(message) {
  poiStatus.textContent = message;
}

function requestHeaders(extraHeaders = {}) {
  const headers = {
    apikey: supabaseKey,
    ...extraHeaders
  };

  // Legacy anon keys are JWTs and also use Authorization; publishable keys
  // (sb_publishable_...) must only be sent as an apikey.
  if (supabaseKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${supabaseKey}`;
  }

  return headers;
}

// POI (Point of Interest) functions

function renderPOI(poi) {
  const marker = document.createElement('span');
  marker.className = 'poi';
  marker.style.backgroundColor = poi.color || 'lightgray';
  marker.style.borderRadius = poi.shape === 'circle' ? '50%' : '0';
  marker.style.left = `${poi.x}px`;
  marker.style.top = `${poi.y}px`;
  marker.title = poi.name || 'Unnamed POI';
  marker.addEventListener('mouseenter', () => {
    hoveredPOIName.textContent = poi.name || 'Unnamed POI';
  });
  marker.addEventListener('click', async () => {
    if (removingPOI) {
      if (!confirm(`Are you sure you want to remove "${poi.name || 'Unnamed POI'}"?`)) return;

      try {
        const response = await fetch(`${poisEndpoint}?id=eq.${poi.id}`, {
          method: 'DELETE',
          headers: requestHeaders()
        });
        if (!response.ok) {
          throw new Error(`Removing POI failed (${response.status}).`);
        }
        canvas.removeChild(marker);
        setPOIStatus('POI removed.');
      } catch (error) {
        console.error(error);
        setPOIStatus('Could not remove POI. Check the Supabase setup.');
      }
      return;
    }

    if (renamingPOI) {
      const updatedName = prompt('Enter a name for this POI:', poi.name || 'Unnamed POI');
      if (updatedName === null) return;

      const name = updatedName.trim();
      if (!name) return;

      try {
        const response = await fetch(`${poisEndpoint}?id=eq.${poi.id}`, {
          method: 'PATCH',
          headers: requestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ name })
        });
        if (!response.ok) {
          throw new Error(`Renaming POI failed (${response.status}).`);
        }
        poi.name = name;
        marker.title = name;
      } catch (error) {
        console.error(error);
      }
      return;
    }

    if (coloringPOI) {
      const color = prompt('Enter a CSS color for this POI:', poi.color || 'lightgray');
      if (color === null) return;

      const normalizedColor = color.trim();
      if (!CSS.supports('color', normalizedColor)) {
        setPOIStatus('Enter a valid CSS color.');
        return;
      }

      try {
        const response = await fetch(`${poisEndpoint}?id=eq.${poi.id}`, {
          method: 'PATCH',
          headers: requestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ color: normalizedColor })
        });
        if (!response.ok) {
          throw new Error(`Changing POI color failed (${response.status}).`);
        }
        poi.color = normalizedColor;
        marker.style.backgroundColor = normalizedColor;
      } catch (error) {
        console.error(error);
        setPOIStatus('Could not change POI color. Check the Supabase setup.');
      }
      return;
    }

    if (!shapingPOI) return;
    const shape = prompt('Enter a shape for this POI (circle or square):', poi.shape || 'square');
    if (shape === null) return;

    const normalizedShape = shape.trim().toLowerCase();
    if (normalizedShape !== 'circle' && normalizedShape !== 'square') {
      setPOIStatus('Enter a valid shape (circle or square).');
      return;
    }

    try {
      const response = await fetch(`${poisEndpoint}?id=eq.${poi.id}`, {
        method: 'PATCH',
        headers: requestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ shape: normalizedShape })
      });
      if (!response.ok) {
        throw new Error(`Changing POI shape failed (${response.status}).`);
      }
      poi.shape = normalizedShape;
      marker.style.borderRadius = normalizedShape === 'circle' ? '50%' : '0';
    } catch (error) {
      console.error(error);
      setPOIStatus('Could not change POI shape. Check the Supabase setup.');
    }
  });

  canvas.appendChild(marker);
}

async function loadPOIs() {
  let offset = 0;
  const pageSize = 1000;

  while (true) {
    const url = new URL(poisEndpoint);
    url.searchParams.set('select', 'id,x,y,name,color,shape');
    url.searchParams.set('order', 'id.asc');
    url.searchParams.set('limit', String(pageSize));
    url.searchParams.set('offset', String(offset));

    const response = await fetch(url, { headers: requestHeaders() });
    if (!response.ok) {
      throw new Error(`Loading POIs failed (${response.status}).`);
    }

    const pois = await response.json();
    pois.forEach(renderPOI);
    offset += pois.length;

    if (pois.length < pageSize) break;
  }
}

async function savePOI(x, y, name) {
  const response = await fetch(poisEndpoint, {
    method: 'POST',
    headers: requestHeaders({
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    }),
    body: JSON.stringify({ x, y, name })
  });

  if (!response.ok) {
    throw new Error(`Saving POI failed (${response.status}).`);
  }

  const [savedPOI] = await response.json();
  renderPOI(savedPOI);
}

addPOIButton.addEventListener('click', () => {
  placingPOI = true;
  removingPOI = false;
  renamingPOI = false;
  coloringPOI = false;
  shapingPOI = false;
  setPOIStatus('Click the map to place a named POI.');
});

removePOIButton.addEventListener('click', () => {
  placingPOI = false;
  removingPOI = true;
  renamingPOI = false;
  coloringPOI = false;
  shapingPOI = false;
  setPOIStatus('Click a POI to remove it.');
});

renamePOIButton.addEventListener('click', () => {
  placingPOI = false;
  removingPOI = false;
  renamingPOI = true;
  coloringPOI = false;
  shapingPOI = false;
  setPOIStatus('Click a POI to rename it.');
});

colorPOIButton.addEventListener('click', () => {
  placingPOI = false;
  removingPOI = false;
  renamingPOI = false;
  coloringPOI = true;
  shapingPOI = false;
  setPOIStatus('Click a POI to change its color.');
});

shapePOIButton.addEventListener('click', () => {
  placingPOI = false;
  removingPOI = false;
  renamingPOI = false;
  coloringPOI = false;
  shapingPOI = true;
  setPOIStatus('Click a POI to change its shape.');
});

viewport.addEventListener('click', async (event) => {
  if (!placingPOI) return;

  const rect = viewport.getBoundingClientRect();
  const x = (event.clientX - rect.left - pointX) / scale;
  const y = (event.clientY - rect.top - pointY) / scale;

  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > 100000 || y > 100000) {
    setPOIStatus('Choose a point on the map.');
    return;
  }

  placingPOI = false;
  const enteredName = prompt('Enter a name for this POI:');
  if (enteredName === null) return;
  const name = enteredName.trim();
  if (!name) {
    setPOIStatus('POI names cannot be empty.');
    return;
  }
  setPOIStatus('Saving POI…');

  try {
    await savePOI(x, y, name);
    setPOIStatus('POI saved and shared.');
  } catch (error) {
    console.error(error);
    setPOIStatus('Could not save POI. Check the Supabase setup and try again.');
  }
});

if (!isConfigured) {
  addPOIButton.disabled = true;
  removePOIButton.disabled = true;
  renamePOIButton.disabled = true;
  setPOIStatus('Add your Supabase URL and anon key in supabase-config.js.');
} else {
  setPOIStatus('Loading shared POIs…');
  loadPOIs()
    .then(() => setPOIStatus('Shared POIs loaded.'))
    .catch((error) => {
      console.error(error);
      setPOIStatus('Could not load POIs. Check the Supabase setup.');
    });
}