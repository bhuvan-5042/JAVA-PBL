/**
 * Stock Module - Handles blood stock management functionality
 * Table rendering, add/remove units, status indicators
 */

const Stock = (function() {
    // DOM Elements
    let stockTableBody = null;
    let dashboardStockBody = null;
    let stockBloodGroupSelect = null;
    let stockUnitsInput = null;
    let addStockBtn = null;
    let removeStockBtn = null;
    let requestBloodGroupSelect = null;

    // State
    let currentStock = [];

    /**
     * Initialize the stock module
     */
    function init() {
        cacheElements();
        populateBloodGroupOptions();
        bindEvents();
        loadStock();
    }

    /**
     * Cache DOM element references
     */
    function cacheElements() {
        stockTableBody = document.getElementById('stockTableBody');
        dashboardStockBody = document.getElementById('dashboardStockBody');
        stockBloodGroupSelect = document.getElementById('stockBloodGroup');
        stockUnitsInput = document.getElementById('stockUnits');
        addStockBtn = document.getElementById('addStockBtn');
        removeStockBtn = document.getElementById('removeStockBtn');
        requestBloodGroupSelect = document.getElementById('requestBloodGroup');
    }

    /**
     * Populate blood group dropdown options
     */
    function populateBloodGroupOptions() {
        const options = Storage.DEFAULT_BLOOD_GROUPS.map(bg => 
            `<option value="${bg}">${bg}</option>`
        ).join('');
        
        const defaultOption = '<option value="">Select blood group</option>';
        
        if (stockBloodGroupSelect) {
            stockBloodGroupSelect.innerHTML = defaultOption + options;
        }
        if (requestBloodGroupSelect) {
            requestBloodGroupSelect.innerHTML = defaultOption + options;
        }
    }

    /**
     * Bind event listeners
     */
    function bindEvents() {
        if (addStockBtn) {
            addStockBtn.addEventListener('click', () => handleStockUpdate(true));
        }
        if (removeStockBtn) {
            removeStockBtn.addEventListener('click', () => handleStockUpdate(false));
        }
    }

    /**
     * Load stock from storage and render tables
     */
    function loadStock() {
        currentStock = Storage.getStockTableData();
        renderStockTable();
        renderDashboardStock();
    }

    /**
     * Render main stock table
     */
    function renderStockTable() {
        if (!stockTableBody) return;

        stockTableBody.innerHTML = '';

        currentStock.forEach(item => {
            const row = document.createElement('tr');
            const status = getStockStatus(item.units);
            const statusClass = status.class;
            const statusText = status.text;

            row.innerHTML = `
                <td><span class="blood-group-badge">${escapeHtml(item.bloodGroup)}</span></td>
                <td>${item.units}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            `;
            stockTableBody.appendChild(row);
        });
    }

    /**
     * Render dashboard stock overview table
     */
    function renderDashboardStock() {
        if (!dashboardStockBody) return;

        dashboardStockBody.innerHTML = '';

        currentStock.forEach(item => {
            const row = document.createElement('tr');
            const status = getStockStatus(item.units);
            const statusClass = status.class;
            const statusText = status.text;

            row.innerHTML = `
                <td><span class="blood-group-badge">${escapeHtml(item.bloodGroup)}</span></td>
                <td>${item.units}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            `;
            dashboardStockBody.appendChild(row);
        });
    }

    /**
     * Get stock status based on units
     * @param {number} units
     * @returns {Object} { class: string, text: string }
     */
    function getStockStatus(units) {
        if (units === 0) {
            return { class: 'empty', text: 'Empty' };
        } else if (units <= 2) {
            return { class: 'low', text: 'Low' };
        } else {
            return { class: 'available', text: 'Available' };
        }
    }

    /**
     * Handle stock update (add or remove units)
     * @param {boolean} isAdd - true for add, false for remove
     */
    function handleStockUpdate(isAdd) {
        const bloodGroup = stockBloodGroupSelect.value;
        const unitsText = stockUnitsInput.value.trim();

        // Validation
        if (!bloodGroup) {
            showToast('Please select a blood group!', 'error');
            return;
        }

        if (!unitsText) {
            showToast('Please enter number of units!', 'error');
            return;
        }

        const units = parseInt(unitsText, 10);
        if (isNaN(units) || units <= 0) {
            showToast('Units must be a number greater than 0!', 'error');
            return;
        }

        let success = false;
        let message = '';

        if (isAdd) {
            success = Storage.addStock(bloodGroup, units);
            message = `${units} unit(s) added to ${bloodGroup} stock!`;
        } else {
            success = Storage.removeStock(bloodGroup, units);
            if (success) {
                message = `${units} unit(s) removed from ${bloodGroup} stock!`;
            } else {
                const available = Storage.getStock(bloodGroup);
                message = `Not enough stock for ${bloodGroup}! Available: ${available} units`;
            }
        }

        if (success) {
            showToast(message, 'success');
            stockUnitsInput.value = '';
            loadStock();
            window.dispatchEvent(new CustomEvent('dataChanged'));
        } else {
            showToast(message, 'error');
        }
    }

    /**
     * Get current stock data
     * @returns {Array}
     */
    function getCurrentStock() {
        return currentStock;
    }

    /**
     * Refresh stock (called from outside)
     */
    function refresh() {
        loadStock();
    }

    // Public API
    return {
        init,
        refresh,
        getCurrentStock,
        loadStock
    };
})();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    Stock.init();
});

// Export for global access
window.Stock = Stock;