/**
 * Main Application Module - Handles navigation, dashboard, requests, modals, toasts
 */

const App = (function() {
    // DOM Elements
    let sidebar = null;
    let menuToggle = null;
    let navButtons = null;
    let tabContents = null;
    let pageTitle = null;
    let resetDataBtn = null;
    let confirmModal = null;
    let modalTitle = null;
    let modalMessage = null;
    let modalCancel = null;
    let modalConfirm = null;
    let toastContainer = null;

    // Request Form Elements
    let requestForm = null;
    let patientNameInput = null;
    let requestBloodGroupSelect = null;
    let requestUnitsInput = null;
    let clearRequestFormBtn = null;
    let requestResultCard = null;
    let requestResultContent = null;

    // Dashboard Stats Elements
    let totalDonorsEl = null;
    let totalUnitsEl = null;
    let availableGroupsEl = null;
    let lowStockGroupsEl = null;

    // State
    let currentTab = 'dashboard';
    let confirmCallback = null;

    /**
     * Initialize the main application
     */
    function init() {
        cacheElements();
        bindEvents();
        updateDashboardStats();
        showTab('dashboard');
    }

    /**
     * Cache DOM element references
     */
    function cacheElements() {
        sidebar = document.getElementById('sidebar');
        menuToggle = document.getElementById('menuToggle');
        navButtons = document.querySelectorAll('.nav-btn');
        tabContents = document.querySelectorAll('.tab-content');
        pageTitle = document.getElementById('pageTitle');
        resetDataBtn = document.getElementById('resetDataBtn');
        confirmModal = document.getElementById('confirmModal');
        modalTitle = document.getElementById('modalTitle');
        modalMessage = document.getElementById('modalMessage');
        modalCancel = document.getElementById('modalCancel');
        modalConfirm = document.getElementById('modalConfirm');
        toastContainer = document.getElementById('toastContainer');

        // Request form elements
        requestForm = document.getElementById('requestForm');
        patientNameInput = document.getElementById('patientName');
        requestBloodGroupSelect = document.getElementById('requestBloodGroup');
        requestUnitsInput = document.getElementById('requestUnits');
        clearRequestFormBtn = document.getElementById('clearRequestForm');
        requestResultCard = document.getElementById('requestResultCard');
        requestResultContent = document.getElementById('requestResultContent');

        // Dashboard stats elements
        totalDonorsEl = document.getElementById('totalDonors');
        totalUnitsEl = document.getElementById('totalUnits');
        availableGroupsEl = document.getElementById('availableGroups');
        lowStockGroupsEl = document.getElementById('lowStockGroups');
    }

    /**
     * Bind event listeners
     */
    function bindEvents() {
        // Navigation buttons
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                showTab(tab);
            });
        });

        // Mobile menu toggle
        if (menuToggle) {
            menuToggle.addEventListener('click', toggleSidebar);
        }

        // Close sidebar when clicking outside on mobile
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 && sidebar && sidebar.classList.contains('open')) {
                if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                    closeSidebar();
                }
            }
        });

        // Reset data button
        if (resetDataBtn) {
            resetDataBtn.addEventListener('click', () => {
                showConfirmModal(
                    'Reset to Sample Data',
                    'This will replace all current data with the original sample data. Are you sure?',
                    () => {
                        Storage.resetToSampleData();
                        showToast('Data reset to sample data!', 'success');
                        refreshAll();
                    }
                );
            });
        }

        // Modal events
        if (modalCancel) {
            modalCancel.addEventListener('click', hideConfirmModal);
        }
        if (modalConfirm) {
            modalConfirm.addEventListener('click', () => {
                if (confirmCallback) {
                    confirmCallback();
                    confirmCallback = null;
                }
                hideConfirmModal();
            });
        }

        // Close modal on overlay click
        if (confirmModal) {
            confirmModal.addEventListener('click', (e) => {
                if (e.target === confirmModal) {
                    hideConfirmModal();
                }
            });
        }

        // Request form submission
        if (requestForm) {
            requestForm.addEventListener('submit', handleRequestSubmit);
        }

        // Clear request form
        if (clearRequestFormBtn) {
            clearRequestFormBtn.addEventListener('click', clearRequestForm);
        }

        // Listen for data changes from other modules
        window.addEventListener('dataChanged', () => {
            updateDashboardStats();
            if (currentTab === 'stock') {
                Stock.refresh();
            }
            if (currentTab === 'dashboard') {
                Stock.refresh(); // Refresh dashboard stock table
            }
        });
    }

    /**
     * Show a specific tab
     * @param {string} tabName
     */
    function showTab(tabName) {
        // Update nav buttons
        navButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // Update tab contents
        tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `${tabName}Tab`);
        });

        // Update page title
        const titles = {
            dashboard: 'Dashboard',
            donors: 'Donor Management',
            stock: 'Blood Stock',
            requests: 'Blood Requests',
            about: 'About'
        };
        if (pageTitle) {
            pageTitle.textContent = titles[tabName] || 'Dashboard';
        }

        currentTab = tabName;

        // Close sidebar on mobile after navigation
        if (window.innerWidth <= 768) {
            closeSidebar();
        }

        // Refresh data when switching to certain tabs
        if (tabName === 'dashboard') {
            updateDashboardStats();
            Stock.refresh();
        } else if (tabName === 'donors') {
            Donors.refresh();
        } else if (tabName === 'stock') {
            Stock.refresh();
        }
    }

    /**
     * Toggle sidebar on mobile
     */
    function toggleSidebar() {
        if (sidebar) {
            sidebar.classList.toggle('open');
        }
    }

    /**
     * Close sidebar on mobile
     */
    function closeSidebar() {
        if (sidebar) {
            sidebar.classList.remove('open');
        }
    }

    /**
     * Update dashboard statistics
     */
    function updateDashboardStats() {
        const donors = Storage.getAllDonors();
        
        if (totalDonorsEl) totalDonorsEl.textContent = donors.length;
        if (totalUnitsEl) totalUnitsEl.textContent = Storage.getTotalUnits();
        if (availableGroupsEl) availableGroupsEl.textContent = Storage.getAvailableGroupsCount();
        if (lowStockGroupsEl) lowStockGroupsEl.textContent = Storage.getLowStockGroupsCount();
    }

    /**
     * Handle blood request submission
     * @param {Event} e
     */
    function handleRequestSubmit(e) {
        e.preventDefault();

        const patientName = patientNameInput.value.trim();
        const bloodGroup = requestBloodGroupSelect.value;
        const unitsText = requestUnitsInput.value.trim();

        // Validation
        if (!patientName || !bloodGroup || !unitsText) {
            showToast('All fields are required!', 'error');
            return;
        }

        const units = parseInt(unitsText, 10);
        if (isNaN(units) || units <= 0) {
            showToast('Units must be a number greater than 0!', 'error');
            return;
        }

        const available = Storage.getStock(bloodGroup);

        let resultHtml = '';
        let isSuccess = false;

        if (available >= units) {
            // Approve request
            const success = Storage.removeStock(bloodGroup, units);
            if (success) {
                isSuccess = true;
                resultHtml = `
                    <div class="request-result approved">
                        <h4>✅ REQUEST APPROVED</h4>
                        <div class="result-details">
                            <p><strong>Patient:</strong> ${escapeHtml(patientName)}</p>
                            <p><strong>Blood Group:</strong> ${escapeHtml(bloodGroup)}</p>
                            <p><strong>Units Requested:</strong> ${units}</p>
                            <p><strong>Units Remaining:</strong> ${available - units}</p>
                        </div>
                    </div>
                `;
                showToast('Request approved! Stock updated.', 'success');
                clearRequestForm();
                window.dispatchEvent(new CustomEvent('dataChanged'));
            } else {
                resultHtml = `
                    <div class="request-result denied">
                        <h4>❌ REQUEST DENIED</h4>
                        <p>Failed to process request. Please try again.</p>
                    </div>
                `;
                showToast('Failed to process request.', 'error');
            }
        } else {
            // Deny request
            resultHtml = `
                <div class="request-result denied">
                    <h4>❌ REQUEST DENIED</h4>
                    <div class="result-details">
                        <p>Not enough stock for ${escapeHtml(bloodGroup)}!</p>
                        <p><strong>Available:</strong> ${available} units</p>
                        <p><strong>Requested:</strong> ${units} units</p>
                    </div>
                </div>
            `;
            showToast(`Request denied: Not enough ${bloodGroup} stock!`, 'error');
        }

        // Show result
        if (requestResultContent) {
            requestResultContent.innerHTML = resultHtml;
        }
        if (requestResultCard) {
            requestResultCard.style.display = 'block';
        }
    }

    /**
     * Clear request form
     */
    function clearRequestForm() {
        if (requestForm) {
            requestForm.reset();
        }
        if (requestResultCard) {
            requestResultCard.style.display = 'none';
        }
    }

    /**
     * Refresh all modules
     */
    function refreshAll() {
        Donors.refresh();
        Stock.refresh();
        updateDashboardStats();
    }

    /**
     * Show confirmation modal
     * @param {string} title
     * @param {string} message
     * @param {Function} onConfirm
     */
    function showConfirmModal(title, message, onConfirm) {
        if (modalTitle) modalTitle.textContent = title;
        if (modalMessage) modalMessage.textContent = message;
        confirmCallback = onConfirm;
        if (confirmModal) confirmModal.classList.add('visible');
    }

    /**
     * Hide confirmation modal
     */
    function hideConfirmModal() {
        if (confirmModal) confirmModal.classList.remove('visible');
        confirmCallback = null;
    }

    /**
     * Show toast notification
     * @param {string} message
     * @param {string} type - 'success', 'error', 'warning', 'info'
     */
    function showToast(message, type = 'info') {
        if (!toastContainer) return;

        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${escapeHtml(message)}</span>
            <button class="toast-close" aria-label="Dismiss">&times;</button>
        `;

        // Close button
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            toast.style.animation = 'slideInRight 300ms ease reverse';
            setTimeout(() => toast.remove(), 300);
        });

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.animation = 'slideInRight 300ms ease reverse';
                setTimeout(() => toast.remove(), 300);
            }
        }, 5000);

        toastContainer.appendChild(toast);
    }

    // Expose showToast globally for other modules
    window.showToast = showToast;
    window.showConfirmModal = showConfirmModal;

    // Public API
    return {
        init,
        showTab,
        updateDashboardStats,
        refreshAll,
        showToast,
        showConfirmModal
    };
})();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Export for global access
window.App = App;

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Debounce utility
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}