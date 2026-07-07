/**
 * ChronosVault - Digital Time Capsule Application Logic
 * Refactored to completely resolve state leakage, base64 data inflation, 
 * and unhandled LocalStorage quota failures.
 */

// --- Application Core State Struct ---
let capsules = JSON.parse(localStorage.getItem('time_capsules')) || [];
let editTargetId = null;
let activeImageBase64 = "";

// --- DOM Selector Registry ---
const elements = {
    themeToggle: document.getElementById('theme-toggle'),
    searchInput: document.getElementById('search-input'),
    filterSelect: document.getElementById('filter-select'),
    openModalBtn: document.getElementById('open-modal-btn'),
    closeModalBtn: document.getElementById('close-modal-btn'),
    cancelModalBtn: document.getElementById('cancel-modal-btn'),
    capsuleModal: document.getElementById('capsule-modal'),
    capsuleForm: document.getElementById('capsule-form'),
    imageInput: document.getElementById('image-input'),
    imagePreviewContainer: document.getElementById('image-preview-container'),
    imagePreview: document.getElementById('image-preview'),
    removeImageBtn: document.getElementById('remove-image-btn'),
    lockedContainer: document.getElementById('locked-container'),
    unlockedContainer: document.getElementById('unlocked-container'),
    totalCount: document.getElementById('total-count'),
    lockedCount: document.getElementById('locked-count'),
    unlockedCount: document.getElementById('unlocked-count'),
    modalTitle: document.getElementById('modal-title'),
    capsuleIdInput: document.getElementById('capsule-id'),
    titleInput: document.getElementById('title'),
    descriptionInput: document.getElementById('description'),
    unlockDateInput: document.getElementById('unlock-date'),
    privacyInput: document.getElementById('privacy')
};

// --- Initialization Procedures ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    setupEventListeners();
    enforceMinDateLimit();
    renderDashboard();
    
    // Core engine heartbeat - updates tickers every second
    setInterval(updateCountdownsAndStatus, 1000);
});

// --- Theme Management ---
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    elements.themeToggle.innerHTML = savedTheme === 'dark' ? '☀️' : '🌙';
}

elements.themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    elements.themeToggle.innerHTML = newTheme === 'dark' ? '☀️' : '🌙';
});

// --- Event Handling Registrations ---
function setupEventListeners() {
    elements.openModalBtn.addEventListener('click', () => openModal());
    elements.closeModalBtn.addEventListener('click', closeModal);
    elements.cancelModalBtn.addEventListener('click', closeModal);
    elements.capsuleForm.addEventListener('submit', handleFormSubmit);
    elements.imageInput.addEventListener('change', handleImageUpload);
    elements.removeImageBtn.addEventListener('click', clearImageUpload);
    
    elements.searchInput.addEventListener('input', renderDashboard);
    elements.filterSelect.addEventListener('change', renderDashboard);
}

// Pre-sets standard time selector constraints to future instances only
function enforceMinDateLimit() {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    elements.unlockDateInput.min = now.toISOString().slice(0, 16);
}

// --- Data Layer State Persist Transaction Manager ---
function attemptSaveState(fallbackState) {
    try {
        localStorage.setItem('time_capsules', JSON.stringify(capsules));
        updateStatsCounter();
        return true;
    } catch (error) {
        // Rollback internal memory array state to maintain system database parity
        if (fallbackState) {
            capsules = fallbackState;
        }
        
        if (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
            alert("Storage Limit Exceeded! Your local database quota is full. To resolve this, remove the image attachment, compress it, or delete older capsules.");
        } else {
            alert("Database Error: Failed to write state changes. " + error.message);
        }
        return false;
    }
}

// --- Modal Orchestration Workflows ---
function openModal(targetCapsule = null) {
    enforceMinDateLimit();
    
    // CRITICAL PATCH: Wipes any leakage from previous sessions entirely upfront
    clearImageUpload(); 
    
    if (targetCapsule) {
        elements.modalTitle.textContent = "Edit Time Capsule";
        elements.capsuleIdInput.value = targetCapsule.id;
        elements.titleInput.value = targetCapsule.title;
        elements.descriptionInput.value = targetCapsule.description;
        
        // Transform tracking format to localized input configurations
        const localUnlockDate = new Date(targetCapsule.unlockDate);
        localUnlockDate.setMinutes(localUnlockDate.getMinutes() - localUnlockDate.getTimezoneOffset());
        elements.unlockDateInput.value = localUnlockDate.toISOString().slice(0, 16);
        
        elements.privacyInput.value = targetCapsule.isPublic ? "public" : "private";
        
        // Exclusively append media states if the targets explicitly hold references
        if (targetCapsule.media) {
            activeImageBase64 = targetCapsule.media;
            elements.imagePreview.src = targetCapsule.media;
            elements.imagePreviewContainer.classList.remove('hidden');
        }
        editTargetId = targetCapsule.id;
    } else {
        elements.modalTitle.textContent = "Create Time Capsule";
        elements.capsuleForm.reset();
        elements.capsuleIdInput.value = "";
        editTargetId = null;
    }
    elements.capsuleModal.classList.add('active');
}

function closeModal() {
    elements.capsuleModal.classList.remove('active');
    elements.capsuleForm.reset();
    clearImageUpload();
    editTargetId = null;
}

// --- Image Transformation Pipeline ---
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    // CRITICAL PATCH: Lowered constraint ceiling to 1MB to safely cover ~33% Base64 string expansion
    if (file.size > 1024 * 1024) {
        alert("File size limit exceeded. Please limit your image uploads to 1MB or less to preserve database space.");
        elements.imageInput.value = "";
        return;
    }

    const reader = new FileReader();
    reader.onload = function(event) {
        activeImageBase64 = event.target.result;
        elements.imagePreview.src = activeImageBase64;
        elements.imagePreviewContainer.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
}

function clearImageUpload() {
    activeImageBase64 = "";
    elements.imageInput.value = "";
    elements.imagePreview.src = "";
    elements.imagePreviewContainer.classList.add('hidden');
}

// --- CRUD Operations Handlers ---
function handleFormSubmit(e) {
    e.preventDefault();
    
    const id = elements.capsuleIdInput.value || 'cap_' + Date.now();
    const title = elements.titleInput.value.trim();
    const description = elements.descriptionInput.value.trim();
    const unlockDate = new Date(elements.unlockDateInput.value).toISOString();
    const isPublic = elements.privacyInput.value === 'public';
    
    if (new Date(unlockDate) <= new Date()) {
        alert("Target execution window must be pinned exclusively to a future runtime horizon.");
        return;
    }

    // Capture memory snapshot for atomic rollback state verification
    const historicalSnapshot = [...capsules];

    if (editTargetId) {
        // Run update transaction mapping modifications
        capsules = capsules.map(c => c.id === editTargetId ? {
            ...c, title, description, unlockDate, isPublic, media: activeImageBase64
        } : c);
    } else {
        // Enforce active creation stack instantiation entry points
        const newCapsule = {
            id,
            title,
            description,
            unlockDate,
            isPublic,
            media: activeImageBase64,
            createdAt: new Date().toISOString()
        };
        capsules.push(newCapsule);
    }

    // Atomic disk persist operations verification checkpoint
    const isSaveSuccessful = attemptSaveState(historicalSnapshot);
    if (isSaveSuccessful) {
        closeModal();
        renderDashboard();
    }
}

function deleteCapsule(id) {
    if (confirm("Are you entirely sure you want to scrub this entry path out of the temporal continuum?")) {
        const historicalSnapshot = [...capsules];
        capsules = capsules.filter(c => c.id !== id);
        
        attemptSaveState(historicalSnapshot);
        renderDashboard();
    }
}

// --- UI Aggregation & Rendering Dashboard Core ---
function renderDashboard() {
    const searchQuery = elements.searchInput.value.toLowerCase();
    const filterValue = elements.filterSelect.value;

    // Flush workspace areas
    elements.lockedContainer.innerHTML = '';
    elements.unlockedContainer.innerHTML = '';

    let visibleCapsulesCount = 0;

    capsules.forEach(capsule => {
        const isLocked = new Date(capsule.unlockDate) > new Date();
        const matchesSearch = capsule.title.toLowerCase().includes(searchQuery);
        
        let matchesFilter = true;
        if (filterValue === 'locked' && !isLocked) matchesFilter = false;
        if (filterValue === 'unlocked' && isLocked) matchesFilter = false;
        if (filterValue === 'public' && !capsule.isPublic) matchesFilter = false;
        if (filterValue === 'private' && capsule.isPublic) matchesFilter = false;

        if (matchesSearch && matchesFilter) {
            visibleCapsulesCount++;
            const card = buildCapsuleCardHTML(capsule, isLocked);
            if (isLocked) {
                elements.lockedContainer.appendChild(card);
            } else {
                elements.unlockedContainer.appendChild(card);
            }
        }
    });

    renderEmptyStateIllustrations(visibleCapsulesCount);
    updateStatsCounter();
}

function buildCapsuleCardHTML(capsule, isLocked) {
    const card = document.createElement('div');
    card.className = `capsule-card ${isLocked ? 'state-locked' : 'state-unlocked'}`;
    card.setAttribute('data-id', capsule.id);

    const prettyUnlockDate = new Date(capsule.unlockDate).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short'
    });

    card.innerHTML = `
        <div class="capsule-badge-row">
            <span class="badge ${isLocked ? 'badge-locked' : 'badge-unlocked'}">
                ${isLocked ? '🔒 Locked' : '🔓 Unlocked'}
            </span>
            <span class="privacy-tag">${capsule.isPublic ? '🌐 Public Vault' : '🔒 Private'}</span>
        </div>
        
        <h3 class="capsule-title">${escapeHTML(capsule.title)}</h3>
        
        <div class="content-wrapper ${isLocked ? 'blur-content' : ''}">
            <p class="capsule-description">${escapeHTML(isLocked ? "The details inside this artifact remain safely hidden until the target chronometer reaches zero." : capsule.description)}</p>
            ${(!isLocked && capsule.media) ? `<div class="capsule-media"><img src="${capsule.media}" alt="Capsule Attachment"></div>` : ''}
        </div>

        ${isLocked ? `
            <div class="countdown-box">
                <div class="countdown-label">Time Remaining Until Breach</div>
                <div class="countdown-time" id="timer-${capsule.id}">Calculating...</div>
                <div class="unlock-timestamp">Opens: ${prettyUnlockDate}</div>
            </div>
        ` : `
            <div class="unlock-timestamp" style="font-weight: 500; color: var(--success);">Opened on schedule</div>
        `}

        <div class="card-actions">
            ${isLocked ? `<button class="btn-sm btn-edit" onclick="handleEditAction('${capsule.id}')">Modify Setting</button>` : ''}
            <button class="btn-sm btn-delete" onclick="deleteCapsule('${capsule.id}')">Purge Vault</button>
        </div>
    `;

    return card;
}

window.handleEditAction = function(id) {
    const target = capsules.find(c => c.id === id);
    if (target) openModal(target);
};

// --- Live Ticker Recalculation Core Routine Loops ---
function updateCountdownsAndStatus() {
    let internalStateChangesDetected = false;
    const now = new Date().getTime();

    capsules.forEach(capsule => {
        const targetTime = new Date(capsule.unlockDate).getTime();
        const difference = targetTime - now;
        const timerElement = document.getElementById(`timer-${capsule.id}`);

        if (difference <= 0) {
            // Target criteria window met while evaluating dynamic tickers
            if (timerElement) {
                internalStateChangesDetected = true;
            }
        } else if (timerElement) {
            const days = Math.floor(difference / (1000 * 60 * 60 * 24));
            const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((difference % (1000 * 60)) / 1000);

            const pad = (num) => String(num).padStart(2, '0');
            timerElement.textContent = `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
        }
    });

    if (internalStateChangesDetected) {
        // Persist quietly: unlike a user-initiated save, this runs every
        // second, so a failure here should log (not alert-spam) and must
        // never block the re-render below - the unlock has already
        // happened in memory regardless of whether the write succeeds.
        try {
            localStorage.setItem('time_capsules', JSON.stringify(capsules));
        } catch (error) {
            console.error('Failed to persist unlock status change:', error);
        }
        renderDashboard();
    }
}

// --- Ancillary Utility Tools Helper Functions ---
function updateStatsCounter() {
    const now = new Date();
    const total = capsules.length;
    const locked = capsules.filter(c => new Date(c.unlockDate) > now).length;
    const unlocked = total - locked;

    elements.totalCount.textContent = total;
    elements.lockedCount.textContent = locked;
    elements.unlockedCount.textContent = unlocked;
}

function renderEmptyStateIllustrations(count) {
    if (count === 0) {
        const emptyStateHTML = `<div class="stat-label" style="padding: 24px; text-align: center; border: 1px dashed var(--border-color); border-radius: 8px; width: 100%;">No data streams present in this timeline grid view.</div>`;
        if (elements.lockedContainer.children.length === 0) elements.lockedContainer.innerHTML = emptyStateHTML;
        if (elements.unlockedContainer.children.length === 0) elements.unlockedContainer.innerHTML = emptyStateHTML;
    }
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}