/**
 * ⚙️ Aplikasi Catatan (Note Taking App)
 * Logika Utama Menggunakan JavaScript Murni
 */

// --- 1. Global State & DOM References ---
let notes = [];
let currentFilterTag = '';

const DOMElements = {
    notesContainer: document.getElementById('notes-container'),
    noteForm: document.getElementById('note-form'),
    searchInput: document.getElementById('search-input'),
    sortSelect: document.getElementById('sort-select'),
    tagList: document.getElementById('tag-list'),
    emptyState: document.getElementById('empty-state'),
    themeToggle: document.getElementById('theme-toggle'),
    editModal: document.getElementById('edit-modal'),
    editForm: document.getElementById('edit-form'),
    closeModalBtn: document.querySelector('.modal .close-button')
};

const LOCAL_STORAGE_KEY = 'myNotesApp.notes';
const THEME_KEY = 'myNotesApp.theme';

// --- 2. Modular Functions (Core Features) ---

/**
 * Mengambil data catatan dari LocalStorage.
 * @returns {Array} Daftar catatan.
 */
function loadFromLocalStorage() {
    const storedNotes = localStorage.getItem(LOCAL_STORAGE_KEY);
    return storedNotes ? JSON.parse(storedNotes) : [];
}

/**
 * Menyimpan data catatan ke LocalStorage.
 */
function saveToLocalStorage() {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notes));
}

/**
 * Menyimpan catatan baru.
 * @param {Event} e - Event submit form.
 */
function addNote(e) {
    e.preventDefault();

    const title = document.getElementById('note-title').value.trim();
    const content = document.getElementById('note-content').value.trim();
    const tagString = document.getElementById('note-tags').value.trim();

    if (!title || !content) {
        alert('Judul dan Isi catatan tidak boleh kosong!');
        return;
    }

    const newNote = {
        id: Date.now(), // ID unik berdasarkan timestamp
        title: title,
        content: content,
        tags: tagString.split(',').map(tag => tag.trim().toLowerCase()).filter(tag => tag),
        createdAt: new Date().toISOString()
    };

    notes.push(newNote);
    saveToLocalStorage();
    e.target.reset(); // Kosongkan form

    // Animasi dan Render Ulang
    renderNotes();
    renderTagFilters();
}

/**
 * Menghapus catatan berdasarkan ID.
 * @param {number} id - ID Catatan.
 */
function deleteNote(id) {
    if (!confirm('Yakin ingin menghapus catatan ini?')) return;

    const noteCard = document.querySelector(`.note-card[data-id="${id}"]`);
    if (noteCard) {
        noteCard.classList.add('fade-out'); // Tambahkan kelas animasi
        // Hapus catatan setelah animasi selesai (0.3s)
        setTimeout(() => {
            notes = notes.filter(note => note.id !== id);
            saveToLocalStorage();
            renderNotes(); // Render ulang setelah dihapus
            renderTagFilters();
        }, 300); 
    }
}

/**
 * Membuka Modal Edit Catatan.
 * @param {number} id - ID Catatan yang akan diedit.
 */
function openEditModal(id) {
    const note = notes.find(n => n.id === id);
    if (!note) return;

    document.getElementById('edit-id').value = note.id;
    document.getElementById('edit-title').value = note.title;
    document.getElementById('edit-content').value = note.content;
    document.getElementById('edit-tags').value = note.tags.join(', ');
    
    DOMElements.editModal.style.display = 'block';
}

/**
 * Menyimpan hasil edit catatan.
 * @param {Event} e - Event submit form.
 */
function saveEditNote(e) {
    e.preventDefault();

    const id = parseInt(document.getElementById('edit-id').value);
    const title = document.getElementById('edit-title').value.trim();
    const content = document.getElementById('edit-content').value.trim();
    const tagString = document.getElementById('edit-tags').value.trim();

    const noteIndex = notes.findIndex(n => n.id === id);

    if (noteIndex !== -1) {
        notes[noteIndex].title = title;
        notes[noteIndex].content = content;
        notes[noteIndex].tags = tagString.split(',').map(tag => tag.trim().toLowerCase()).filter(tag => tag);
        
        saveToLocalStorage();
        closeEditModal();
        renderNotes();
        renderTagFilters();
    }
}

/**
 * Menutup Modal Edit Catatan.
 */
function closeEditModal() {
    DOMElements.editModal.style.display = 'none';
}

// --- 3. Modular Functions (UX & Filtering) ---

/**
 * Memfilter catatan berdasarkan kata kunci dan tag aktif.
 * @param {string} keyword - Kata kunci pencarian.
 * @returns {Array} Catatan yang sudah difilter.
 */
function filterNotes(keyword = '', tag = currentFilterTag) {
    let filtered = notes;

    // 1. Filter berdasarkan Tag
    if (tag) {
        filtered = filtered.filter(note => note.tags.includes(tag));
    }

    // 2. Filter berdasarkan Keyword (Pencarian Real-Time)
    if (keyword) {
        const lowerKeyword = keyword.toLowerCase();
        filtered = filtered.filter(note =>
            note.title.toLowerCase().includes(lowerKeyword) ||
            note.content.toLowerCase().includes(lowerKeyword)
        );
    }
    
    // 3. Urutkan
    return sortNotes(filtered);
}

/**
 * Mengurutkan catatan berdasarkan opsi dropdown.
 * @param {Array} notesToSort - Daftar catatan.
 * @returns {Array} Catatan yang sudah diurutkan.
 */
function sortNotes(notesToSort) {
    const sortBy = DOMElements.sortSelect.value;

    return notesToSort.sort((a, b) => {
        switch (sortBy) {
            case 'latest': // Terbaru
                return new Date(b.createdAt) - new Date(a.createdAt);
            case 'oldest': // Terlama
                return new Date(a.createdAt) - new Date(b.createdAt);
            case 'title-asc': // Judul (A-Z)
                return a.title.localeCompare(b.title);
            default:
                return 0;
        }
    });
}

/**
 * Membuat elemen HTML untuk satu card catatan.
 * @param {Object} note - Objek catatan.
 * @returns {string} HTML string.
 */
function createNoteCard(note) {
    const formattedDate = new Date(note.createdAt).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric'
    });

    return `
        <div class="note-card" data-id="${note.id}">
            <button class="delete-button" data-id="${note.id}" title="Hapus Catatan">🗑️</button>
            <h4 data-action="edit" data-id="${note.id}">${note.title}</h4>
            <p data-action="edit" data-id="${note.id}">${note.content}</p>
            <div class="card-footer">
                <span class="tags-display">${note.tags.map(tag => `#${tag}`).join(' ')}</span>
                <span class="note-date">${formattedDate}</span>
            </div>
        </div>
    `;
}

/**
 * Merender (menampilkan) catatan yang sudah difilter ke DOM.
 */
function renderNotes() {
    const keyword = DOMElements.searchInput.value;
    const filteredNotes = filterNotes(keyword);

    DOMElements.notesContainer.innerHTML = filteredNotes.map(createNoteCard).join('');

    // Tampilkan/Sembunyikan Empty State
    if (filteredNotes.length === 0) {
        DOMElements.emptyState.style.display = 'block';
    } else {
        DOMElements.emptyState.style.display = 'none';
    }
}

/**
 * Merender daftar tombol filter tag.
 */
function renderTagFilters() {
    const allTags = notes.flatMap(note => note.tags);
    const uniqueTags = [...new Set(allTags)];
    
    let tagsHTML = `<button class="tag-filter-btn ${currentFilterTag === '' ? 'active' : ''}" data-tag="">Semua Catatan</button>`;

    uniqueTags.forEach(tag => {
        const isActive = currentFilterTag === tag ? 'active' : '';
        tagsHTML += `<button class="tag-filter-btn ${isActive}" data-tag="${tag}">${tag}</button>`;
    });

    DOMElements.tagList.innerHTML = tagsHTML;
}

// --- 4. Fitur Lanjutan (Professional) ---

/**
 * Mengganti dan menyimpan state mode gelap/terang.
 */
function toggleTheme() {
    const isDarkMode = document.body.classList.toggle('dark-mode');
    localStorage.setItem(THEME_KEY, isDarkMode ? 'dark' : 'light');
    DOMElements.themeToggle.querySelector('.icon').textContent = isDarkMode ? '*' : '☀️';
}

/**
 * Memuat tema dari LocalStorage saat startup.
 */
function loadTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        DOMElements.themeToggle.querySelector('.icon').textContent = '*';
    } else {
         document.body.classList.remove('dark-mode');
         DOMElements.themeToggle.querySelector('.icon').textContent = '☀️';
    }
}

// --- 5. Event Listeners & Initialization ---

// 1. Inisialisasi Data dan Tema
notes = loadFromLocalStorage();
loadTheme();
renderNotes();
renderTagFilters();

// 2. Event Listener Utama
DOMElements.noteForm.addEventListener('submit', addNote);
DOMElements.editForm.addEventListener('submit', saveEditNote);
DOMElements.themeToggle.addEventListener('click', toggleTheme);
DOMElements.searchInput.addEventListener('input', renderNotes);
DOMElements.sortSelect.addEventListener('change', renderNotes);

// 3. Delegation untuk Hapus dan Edit Catatan
DOMElements.notesContainer.addEventListener('click', (e) => {
    const id = parseInt(e.target.dataset.id);

    // Hapus
    if (e.target.classList.contains('delete-button')) {
        deleteNote(id);
    }
    // Edit (Klik Judul atau Isi)
    else if (e.target.dataset.action === 'edit') {
        openEditModal(id);
    }
});

// 4. Delegation untuk Filter Tag
DOMElements.tagList.addEventListener('click', (e) => {
    if (e.target.classList.contains('tag-filter-btn')) {
        // Hapus kelas 'active' dari semua tombol
        document.querySelectorAll('.tag-filter-btn').forEach(btn => btn.classList.remove('active'));
        
        // Atur filter baru
        currentFilterTag = e.target.dataset.tag;
        e.target.classList.add('active');
        
        // Render ulang dengan filter tag baru
        renderNotes();
    }
});

// 5. Tutup Modal Edit (Klik 'x' atau di luar modal)
DOMElements.closeModalBtn.addEventListener('click', closeEditModal);
window.addEventListener('click', (e) => {
    if (e.target === DOMElements.editModal) {
        closeEditModal();
    }
});