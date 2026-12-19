/**
 * Donors Module - Handles donor management functionality
 * Form handling, table rendering, search, add/edit/delete operations
 */

const Donors = (function() {
    // DOM Elements
    let form = null;
    let nameInput = null;
    let ageInput = null;
    let bloodGroupSelect = null;
    let phoneInput = null;
    let cityInput = null;
    let clearFormBtn = null;
    let searchInput = null;
    let clearSearchBtn = null;
    let tableBody = null;
    let emptyState = null;
    let bloodGroupOptions = null;

    // State
    let currentDonors = [];
    let deleteTargetId = null;

    /**
     * Initialize the donors module
     */
    function init() {
        cacheElements();
        populateBloodGroupOptions();
        bindEvents();
        loadDonors();
    }

    /**
     * Cache DOM element references
     */
    function cacheElements() {
        form = document.getElementById('donorForm');
        nameInput = document.getElementById('donorName');
        ageInput = document.getElementById('donorAge');
        bloodGroupSelect = document.getElementById('donorBloodGroup');
        phoneInput = document.getElementById('donorPhone');
        cityInput = document.getElementById('donorCity');
        clearFormBtn = document.getElementById('clearDonorForm');
        searchInput = document.getElementById('donorSearch');
        clearSearchBtn = document.getElementById('clearDonorSearch');
        tableBody = document.getElementById('donorsTableBody');
        emptyState = document.getElementById('donorsEmptyState');
    }

    /**
     * Populate blood group dropdown options
     */
    function populateBloodGroupOptions() {
        if (!bloodGroupOptions) {
            bloodGroupOptions = Storage.DEFAULT_BLOOD_GROUPS.map(bg => 
                `<option value="${bg}">${bg}</option>`
            ).join('');
        }
        
        if (bloodGroupSelect) {
            bloodGroupSelect.innerHTML = '<option value="">Select blood group</option>' + bloodGroupOptions;
        }
    }

    /**
     * Bind event listeners
     */
    function bindEvents() {
        // Form submission
        if (form) {
            form.addEventListener('submit', handleFormSubmit);
        }

        // Clear form button
        if (clearFormBtn) {
            clearFormBtn.addEventListener('click', clearForm);
        }

        // Search input
        if (searchInput) {
            searchInput.addEventListener('input', debounce(handleSearch, 300));
        }

        // Clear search button
        if (clearSearchBtn) {
            clearSearchBtn.addEventListener('click', clearSearch);
        }
    }

    /**
     * Handle form submission (add donor)
     * @param {Event} e
     */
    function handleFormSubmit(e) {
        e.preventDefault();

        // Validate form
        const validation = validateForm();
        if (!validation.valid) {
            showToast(validation.message, 'error');
            return;
        }

        // Create donor object
        const donor = {
            name: nameInput.value.trim(),
            age: parseInt(ageInput.value, 10),
            bloodGroup: bloodGroupSelect.value,
            phoneNumber: phoneInput.value.trim(),
            city: cityInput.value.trim()
        };

        // Add donor to storage
        const addedDonor = Storage.addDonor(donor);
        
        if (addedDonor) {
            // Also add 1 unit to stock for this blood group (matching Java behavior)
            Storage.addStock(donor.bloodGroup, 1);
            
            showToast(`Donor added successfully! 1 unit added to ${donor.bloodGroup} stock.`, 'success');
            clearForm();
            loadDonors();
            
            // Trigger dashboard and stock updates
            window.dispatchEvent(new CustomEvent('dataChanged'));
        } else {
            showToast('Failed to add donor. Please try again.', 'error');
        }
    }

    /**
     * Validate the donor form
     * @returns {Object} { valid: boolean, message: string }
     */
    function validateForm() {
        const name = nameInput.value.trim();
        const ageText = ageInput.value.trim();
        const bloodGroup = bloodGroupSelect.value;
        const phone = phoneInput.value.trim();
        const city = cityInput.value.trim();

        if (!name || !ageText || !bloodGroup || !phone || !city) {
            return { valid: false, message: 'All fields are required!' };
        }

        const age = parseInt(ageText, 10);
        if (isNaN(age) || age < 18 || age > 65) {
            return { valid: false, message: 'Age must be a number between 18 and 65!' };
        }

        if (!/^\d+$/.test(phone)) {
            return { valid: false, message: 'Phone number must contain only digits!' };
        }

        return { valid: true, message: '' };
    }

    /**
     * Clear the donor form
     */
    function clearForm() {
        if (form) {
            form.reset();
        }
        if (bloodGroupSelect) {
            bloodGroupSelect.selectedIndex = 0;
        }
    }

    /**
     * Handle search input
     */
    function handleSearch() {
        const query = searchInput.value.trim();
        if (query) {
            currentDonors = Storage.searchDonors(query);
        } else {
            currentDonors = Storage.getAllDonors();
        }
        renderDonorsTable();
    }

    /**
     * Clear search and show all donors
     */
    function clearSearch() {
        if (searchInput) {
            searchInput.value = '';
        }
        currentDonors = Storage.getAllDonors();
        renderDonorsTable();
    }

    /**
     * Load donors from storage and render table
     */
    function loadDonors() {
        currentDonors = Storage.getAllDonors();
        renderDonorsTable();
    }

    /**
     * Render donors table
     */
    function renderDonorsTable() {
        if (!tableBody || !emptyState) return;

        tableBody.innerHTML = '';

        if (currentDonors.length === 0) {
            emptyState.classList.add('visible');
            return;
        }

        emptyState.classList.remove('visible');

        currentDonors.forEach(donor => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${escapeHtml(donor.name)}</td>
                <td>${donor.age}</td>
                <td><span class="blood-group-badge">${escapeHtml(donor.bloodGroup)}</span></td>
                <td>${escapeHtml(donor.phoneNumber)}</td>
                <td>${escapeHtml(donor.city)}</td>
                <td>
                    <button class="action-btn delete" data-id="${donor.id}" aria-label="Delete donor" title="Delete donor">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });

        // Bind delete buttons
        tableBody.querySelectorAll('.action-btn.delete').forEach(btn => {
            btn.addEventListener('click', handleDeleteClick);
        });
    }

    /**
     * Handle delete button click
     * @param {Event} e
     */
    function handleDeleteClick(e) {
        const btn = e.currentTarget;
        const donorId = parseInt(btn.dataset.id, 10);
        
        // Find donor name for confirmation message
        const donor = currentDonors.find(d => d.id === donorId);
        const donorName = donor ? donor.name : 'this donor';
        
        deleteTargetId = donorId;
        showConfirmModal(
            'Delete Donor',
            `Are you sure you want to delete "${donorName}"? This action cannot be undone.`,
            () => confirmDeleteDonor(donorId)
        );
    }

    /**
     * Confirm and execute donor deletion
     * @param {number} donorId
     */
    function confirmDeleteDonor(donorId) {
        const success = Storage.deleteDonor(donorId);
        
        if (success) {
            showToast('Donor deleted successfully!', 'success');
            loadDonors();
            window.dispatchEvent(new CustomEvent('dataChanged'));
        } else {
            showToast('Failed to delete donor. Please try again.', 'error');
        }
        
        deleteTargetId = null;
    }

    /**
     * Get current donors array
     * @returns {Array}
     */
    function getCurrentDonors() {
        return currentDonors;
    }

    /**
     * Refresh donors (called from outside)
     */
    function refresh() {
        loadDonors();
    }

    // Public API
    return {
        init,
        refresh,
        getCurrentDonors,
        loadDonors,
        clearForm
    };
})();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    Donors.init();
});

// Export for global access
window.Donors = Donors;