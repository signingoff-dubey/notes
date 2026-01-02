// Local Storage keys
const STORAGE_KEY = "myNotesAppNotes";
const CURRENT_USER_KEY = "myNotesAppCurrentUser";

// State
let currentEditId = null;
let deleteNoteId = null;
let currentSearchTerm = "";

// DOM Elements (notes UI)
const noteForm = document.getElementById("noteForm");
const noteTitleInput = document.getElementById("noteTitle");
const noteDescriptionInput = document.getElementById("noteDescription");
const noteCategorySelect = document.getElementById("noteCategory");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const notesContainer = document.getElementById("notesContainer");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const clearAllBtn = document.getElementById("clearAllBtn");
const exportBtn = document.getElementById("exportBtn");
const deleteModalEl = document.getElementById("deleteModal");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
const logoutBtn = document.getElementById("logoutBtn");
const currentUsernameSpan = document.getElementById("currentUsername");

// Bootstrap modal instance
const deleteModal = new bootstrap.Modal(deleteModalEl);

/* ---------- Utilities ---------- */

function getCurrentUser() {
  const username = localStorage.getItem(CURRENT_USER_KEY);
  if (!username) {
    // No logged-in user; send back to login page
    window.location.href = "login.html";
    return null;
  }
  return username;
}

function getNotes() {
  const username = getCurrentUser();
  if (!username) return [];

  const perUserKey = `${STORAGE_KEY}_${username}`;
  const data = localStorage.getItem(perUserKey);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error("Failed to parse notes from LocalStorage", e);
    return [];
  }
}

function saveNotes(notes) {
  const username = getCurrentUser();
  if (!username) return;
  const perUserKey = `${STORAGE_KEY}_${username}`;
  localStorage.setItem(perUserKey, JSON.stringify(notes));
}

function generateId() {
  return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function categoryConfig(category) {
  switch (category) {
    case "work":
      return { label: "Work", badge: "primary" };
    case "personal":
      return { label: "Personal", badge: "success" };
    case "important":
      return { label: "Important", badge: "danger" };
    case "ideas":
      return { label: "Ideas", badge: "warning" };
    default:
      return { label: "Other", badge: "secondary" };
  }
}

/* ---------- Rendering ---------- */

function renderNotes() {
  const notes = getNotes();
  const term = currentSearchTerm.toLowerCase();

  let filtered = notes;
  if (term) {
    filtered = notes.filter((note) => {
      return (
        note.title.toLowerCase().includes(term) ||
        note.description.toLowerCase().includes(term)
      );
    });
  }

  notesContainer.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.classList.remove("d-none");
    emptyState.style.display = "block";
    return;
  } else {
    emptyState.style.display = "none";
  }

  const fragment = document.createDocumentFragment();

  filtered
    .sort((a, b) => b.createdAt - a.createdAt) // newest first
    .forEach((note) => {
      const col = document.createElement("div");
      col.className = "col-12 col-md-6 col-lg-4 mb-4";

      const cfg = categoryConfig(note.category);
      const card = document.createElement("div");
      card.className = `card h-100 shadow-sm note-card ${
        note.completed ? "completed" : ""
      }`;

      card.innerHTML = `
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <h5 class="card-title mb-0">${escapeHtml(note.title)}</h5>
            <span class="badge bg-${cfg.badge}">${cfg.label}</span>
          </div>

          <p class="card-text note-description mb-2">
            ${escapeHtml(note.description)}
          </p>

          <p class="text-muted note-timestamp mb-3">
            Created on: ${new Date(note.createdAt).toLocaleString()}
          </p>

          <div class="mt-auto d-flex justify-content-between align-items-center">
            <div class="form-check small">
              <input
                class="form-check-input complete-checkbox"
                type="checkbox"
                id="complete-${note.id}"
                data-id="${note.id}"
                ${note.completed ? "checked" : ""}
              />
              <label class="form-check-label" for="complete-${note.id}">
                Completed
              </label>
            </div>

            <div class="ms-2">
              <button
                type="button"
                class="btn btn-sm btn-outline-secondary me-1 edit-btn"
                data-id="${note.id}"
              >
                Edit
              </button>
              <button
                type="button"
                class="btn btn-sm btn-outline-danger delete-btn"
                data-bs-toggle="modal"
                data-bs-target="#deleteModal"
                data-id="${note.id}"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      `;

      col.appendChild(card);
      fragment.appendChild(col);
    });

  notesContainer.appendChild(fragment);
}

/* ---------- Form Handling ---------- */

noteForm.addEventListener("submit", (event) => {
  event.preventDefault();

  // HTML5 validation
  if (!noteForm.checkValidity()) {
    noteForm.classList.add("was-validated");
    return;
  }

  const title = noteTitleInput.value.trim();
  const description = noteDescriptionInput.value.trim();
  const category = noteCategorySelect.value;

  const notes = getNotes();

  if (currentEditId) {
    // Update existing
    const index = notes.findIndex((n) => n.id === currentEditId);
    if (index !== -1) {
      notes[index].title = title;
      notes[index].description = description;
      notes[index].category = category;
    }
  } else {
    // Add new
    const newNote = {
      id: generateId(),
      title,
      description,
      category,
      createdAt: Date.now(),
      completed: false,
    };
    notes.push(newNote);
  }

  saveNotes(notes);
  resetForm();
  renderNotes();
});

function resetForm() {
  noteForm.reset();
  noteForm.classList.remove("was-validated");
  currentEditId = null;
  submitBtn.textContent = "Add Note";
  cancelEditBtn.classList.add("d-none");
}

/* Edit Note  */

function startEditNote(id) {
  const notes = getNotes();
  const note = notes.find((n) => n.id === id);
  if (!note) return;

  noteTitleInput.value = note.title;
  noteDescriptionInput.value = note.description;
  noteCategorySelect.value = note.category;

  currentEditId = id;
  submitBtn.textContent = "Update Note";
  cancelEditBtn.classList.remove("d-none");

  // Scroll to form on mobile
  window.scrollTo({ top: 0, behavior: "smooth" });
}

cancelEditBtn.addEventListener("click", () => {
  resetForm();
});

/* Delete Note */

deleteModalEl.addEventListener("show.bs.modal", (event) => {
  const button = event.relatedTarget;
  if (!button) return;
  const id = button.getAttribute("data-id");
  deleteNoteId = id;
});

confirmDeleteBtn.addEventListener("click", () => {
  if (!deleteNoteId) return;

  const notes = getNotes().filter((n) => n.id !== deleteNoteId);
  saveNotes(notes);
  deleteNoteId = null;

  deleteModal.hide();
  renderNotes();
});

/* ---------- Mark Completed ---------- */

function toggleCompleted(id, completed) {
  const notes = getNotes();
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return;

  notes[index].completed = completed;
  saveNotes(notes);
  renderNotes();
}

/* ---------- Search ---------- */

searchInput.addEventListener("input", (event) => {
  currentSearchTerm = event.target.value.trim();
  renderNotes();
});

/* ---------- Clear All Notes ---------- */

clearAllBtn.addEventListener("click", () => {
  if (!confirm("Are you sure you want to delete ALL notes?")) return;
  const username = getCurrentUser();
  if (!username) return;
  const perUserKey = `${STORAGE_KEY}_${username}`;
  localStorage.removeItem(perUserKey);
  resetForm();
  renderNotes();
});

/* ---------- Export as JSON ---------- */

exportBtn.addEventListener("click", () => {
  const notes = getNotes();
  const json = JSON.stringify(notes, null, 2);

  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "my-notes-app-export.json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  URL.revokeObjectURL(url);
});

/* ---------- Event Delegation for Card Buttons ---------- */

// Edit & Delete buttons, checkboxes
notesContainer.addEventListener("click", (event) => {
  const editBtn = event.target.closest(".edit-btn");
  if (editBtn) {
    const id = editBtn.getAttribute("data-id");
    startEditNote(id);
    return;
  }

  // Delete buttons just open modal; id is captured on show.bs.modal
});

// Checkboxes for completed
notesContainer.addEventListener("change", (event) => {
  if (event.target.classList.contains("complete-checkbox")) {
    const id = event.target.getAttribute("data-id");
    toggleCompleted(id, event.target.checked);
  }
});

/* ---------- Initial Render ---------- */

document.addEventListener("DOMContentLoaded", () => {
  const username = getCurrentUser();
  if (!username) return;

  if (currentUsernameSpan) {
    currentUsernameSpan.textContent = `Logged in as ${username}`;
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem(CURRENT_USER_KEY);
      window.location.href = "login.html";
    });
  }

  renderNotes();
});
