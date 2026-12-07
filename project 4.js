const spots = [
  { id: 1, name: "Knight Library", building: "Knight Library", noise: "silent", capacity: "small", outlets: true,  whiteboards: false, openLate: false },
  { id: 2, name: "Price Science Library", building: "Price Science Library", noise: "quiet",  capacity: "large", outlets: true,  whiteboards: true,  openLate: false },
  { id: 3, name: "Erb Memorial Union", building: "Erb Memorial Union", noise: "social", capacity: "large", outlets: true,  whiteboards: false, openLate: true  },
  { id: 4, name: "Geology Atrium", building: "Geology Atrium", noise: "quiet",  capacity: "small", outlets: false, whiteboards: false, openLate: false },
  { id: 5, name: "Lillis Business Hall", building: "Lillis Business Hall", noise: "social", capacity: "large", outlets: true,  whiteboards: true,  openLate: true  },
  { id: 6, name: "Art Museum", building: "Art Museum", noise: "silent", capacity: "small", outlets: true,  whiteboards: false, openLate: false },
  { id: 7, name: "Unthank Dorm Hall", building: "Unthank Dorm Hall", noise: "quiet",  capacity: "large", outlets: true,  whiteboards: false, openLate: true  },
  { id: 8, name: "Global Scholars", building: "Global Scholars", noise: "social", capacity: "small", outlets: false, whiteboards: false, openLate: false }
];


let savedIds = loadSaved();

/* ---------- PAGE ELEMENTS ---------- */

const searchInput    = document.querySelector("#search-input");
const filtersBox     = document.querySelector("#filters");
const capacitySelect = document.querySelector("#filter-capacity");
const resetButton    = document.querySelector("#reset-filters");
const resultsList    = document.querySelector("#results");
const resultCount    = document.querySelector("#result-count");
const savedList      = document.querySelector("#saved-list");
const savedCount     = document.querySelector("#saved-count");
const addForm        = document.querySelector("#add-form");
const addMessage     = document.querySelector("#add-message");
const tabButtons     = document.querySelectorAll(".tab");

/* ---------- STORAGE HELPERS ---------- */

/**
 * Reads the saved spot ids from localStorage.
 * @returns {number[]} saved ids, or an empty array if none or unavailable
 */
function loadSaved() {
  try {
    const stored = localStorage.getItem("studyspot-saved");
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    return [];
  }
}

function persistSaved() {
  try {
    localStorage.setItem("studyspot-saved", JSON.stringify(savedIds));
  } catch (error) {
    // Storage can be blocked; the app still works for this visit.
  }
}

/**
 * Collects the current values of every filter control.
 * @returns {{text: string, noise: string, outlets: boolean,
 *            whiteboards: boolean, openLate: boolean, capacity: string}}
 */
function getFilters() {
  return {
    text: searchInput.value.trim().toLowerCase(),
    noise: document.querySelector('input[name="noise"]:checked').value,
    outlets: document.querySelector("#filter-outlets").checked,
    whiteboards: document.querySelector("#filter-whiteboards").checked,
    openLate: document.querySelector("#filter-openLate").checked,
    capacity: capacitySelect.value
  };
}

/**
 * @param {object} spot - one item from the spots array
 * @param {object} filters - result of getFilters()
 * @returns {boolean} true if the spot should be shown
 */
function matchesFilters(spot, filters) {
  const searchable = (spot.name + " " + spot.building).toLowerCase();

  if (filters.text !== "" && !searchable.includes(filters.text)) {
    return false;
  }
  if (filters.noise !== "any" && spot.noise !== filters.noise) {
    return false;
  }
  if (filters.capacity !== "any" && spot.capacity !== filters.capacity) {
    return false;
  }
 
  if (filters.outlets && !spot.outlets) return false;
  if (filters.whiteboards && !spot.whiteboards) return false;
  if (filters.openLate && !spot.openLate) return false;

  return true;
}

/**
 * @param {object} filters - result of getFilters()
 * @returns {object[]} the matching spots
 */
function filterSpots(filters) {
  return spots.filter(spot => matchesFilters(spot, filters));
}

/* ---------- BUILDING CARDS ---------- */

/**
 * @param {object} spot
 * @returns {string} e.g. "Outlets, Open late" or "No extra features"
 */
function describeFeatures(spot) {
  const features = [];
  if (spot.outlets) features.push("Outlets");
  if (spot.whiteboards) features.push("Whiteboards");
  if (spot.openLate) features.push("Open late");

  return features.length > 0 ? features.join(", ") : "No extra features";
}

/**
 * @param {object} spot
 * @returns {HTMLLIElement} 
 */
function buildCard(spot) {
  const card = document.createElement("li");
  card.className = "card";
  card.dataset.noise = spot.noise;

  const info = document.createElement("div");

  const title = document.createElement("h3");
  title.textContent = spot.name;

  const details = document.createElement("p");
  const capacityText = spot.capacity === "large" ? "fits 5+" : "fits 1-4";
  details.textContent = spot.building + " | " + spot.noise + " | " + capacityText;

  const features = document.createElement("p");
  features.textContent = describeFeatures(spot);

  info.append(title, details, features);

  const saveButton = document.createElement("button");
  const isSaved = savedIds.includes(spot.id);
  saveButton.type = "button";
  saveButton.className = "btn btn-save" + (isSaved ? " is-saved" : "");
  saveButton.dataset.id = spot.id;
  saveButton.textContent = isSaved ? "Saved" : "Save";

  const actions = document.createElement("div");
  actions.className = "card-actions";
  actions.appendChild(saveButton);

  card.append(info, actions);
  return card;
}

/* ---------- RENDERING ---------- */

function renderResults() {
  const matches = filterSpots(getFilters());
  resultsList.innerHTML = "";

  for (const spot of matches) {
    resultsList.appendChild(buildCard(spot));
  }

  if (matches.length === 0) {
    resultCount.textContent = "No spots match. Try removing a filter.";
  } else {
    resultCount.textContent =
      matches.length + (matches.length === 1 ? " spot found" : " spots found");
  }
}

function renderSaved() {
  const savedSpots = spots.filter(spot => savedIds.includes(spot.id));
  savedList.innerHTML = "";

  if (savedSpots.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-message";
    empty.textContent = "Nothing saved yet. Press Save on any spot in Browse.";
    savedList.appendChild(empty);
  } else {
    savedSpots.forEach(spot => savedList.appendChild(buildCard(spot)));
  }

  savedCount.textContent = savedIds.length;
}

function refreshAll() {
  renderResults();
  renderSaved();
}

/**
 * @param {number} id - the spot's id
 */
function toggleSave(id) {
  if (savedIds.includes(id)) {
    savedIds = savedIds.filter(savedId => savedId !== id);
  } else {
    savedIds.push(id);
  }
  persistSaved();
  refreshAll();
}

/**
 * Shows one tab panel and hides the others.
 * @param {string} name - "browse", "saved", or "add"
 */
function showTab(name) {
  document.querySelectorAll(".panel").forEach(panel => {
    panel.hidden = panel.id !== "tab-" + name;
  });

  tabButtons.forEach(button => {
    const active = button.dataset.tab === name;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", active);
  });
}

function resetFilters() {
  searchInput.value = "";
  document.querySelector('input[name="noise"][value="any"]').checked = true;
  document.querySelector("#filter-outlets").checked = false;
  document.querySelector("#filter-whiteboards").checked = false;
  document.querySelector("#filter-openLate").checked = false;
  capacitySelect.value = "any";
  renderResults();
}

/**
 * @param {Event} event - the form submit event
 */
function handleAddSpot(event) {
  event.preventDefault();

  const name = document.querySelector("#new-name").value.trim();
  const building = document.querySelector("#new-building").value.trim();

  if (name === "" || building === "") {
    addMessage.textContent = "Please enter a name and a building.";
    return;
  }

  const nextId = Math.max(...spots.map(spot => spot.id)) + 1;

  spots.push({
    id: nextId,
    name: name,
    building: building,
    noise: document.querySelector("#new-noise").value,
    capacity: "small",
    outlets: document.querySelector("#new-outlets").checked,
    whiteboards: document.querySelector("#new-whiteboards").checked,
    openLate: document.querySelector("#new-openLate").checked
  });

  addForm.reset();
  addMessage.textContent = "Added \"" + name + "\". Find it in Browse.";
  refreshAll();
}

filtersBox.addEventListener("input", renderResults);
resetButton.addEventListener("click", resetFilters);

tabButtons.forEach(button => {
  button.addEventListener("click", () => showTab(button.dataset.tab));
});

[resultsList, savedList].forEach(list => {
  list.addEventListener("click", event => {
    const button = event.target.closest(".btn-save");
    if (button) {
      toggleSave(Number(button.dataset.id));
    }
  });
});

addForm.addEventListener("submit", handleAddSpot);

refreshAll();