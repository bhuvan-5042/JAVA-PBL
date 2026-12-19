/**
 * Storage Module - Handles localStorage persistence for the Blood Bank Management System
 * Provides reusable functions for saving, retrieving, updating, and deleting data
 */

const STORAGE_KEYS = {
    DONORS: 'bloodBankDonors',
    STOCK: 'bloodBankStock',
    INITIALIZED: 'bloodBankInitialized'
};

// Default blood groups (matching the Java application)
const DEFAULT_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Sample donor data (fictional, for initialization only)
const SAMPLE_DONORS = [
    { name: 'Rohana Vaishnavi', age: 20, bloodGroup: 'O+', phoneNumber: '9876543210', city: 'Hyderabad' },
    { name: 'Arjun Patel', age: 25, bloodGroup: 'A+', phoneNumber: '9876543211', city: 'Mumbai' },
    { name: 'Priya Sharma', age: 30, bloodGroup: 'B+', phoneNumber: '9876543212', city: 'Delhi' },
    { name: 'Rajesh Kumar', age: 28, bloodGroup: 'AB+', phoneNumber: '9876543213', city: 'Bangalore' },
    { name: 'Sneha Reddy', age: 22, bloodGroup: 'O-', phoneNumber: '9876543214', city: 'Chennai' }
];

// Sample stock data (matching the original stock.csv)
const SAMPLE_STOCK = {
    'A+': 5,
    'A-': 2,
    'B+': 8,
    'B-': 3,
    'AB+': 4,
    'AB-': 1,
    'O+': 10,
    'O-': 2
};

/**
 * Check if localStorage is available
 * @returns {boolean}
 */
function isStorageAvailable() {
    try {
        const test = '__storage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Safely parse JSON from localStorage
 * @param {string} key
 * @param {*} defaultValue
 * @returns {*}
 */
function getJSON(key, defaultValue = null) {
    if (!isStorageAvailable()) return defaultValue;
    
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
        console.error(`Error reading from localStorage (${key}):`, e);
        return defaultValue;
    }
}

/**
 * Safely save JSON to localStorage
 * @param {string} key
 * @param {*} value
 * @returns {boolean}
 */
function setJSON(key, value) {
    if (!isStorageAvailable()) return false;
    
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (e) {
        console.error(`Error writing to localStorage (${key}):`, e);
        return false;
    }
}

/**
 * Initialize the application with sample data if not already initialized
 * @returns {boolean} True if initialization was performed
 */
function initializeStorage() {
    if (getJSON(STORAGE_KEYS.INITIALIZED)) {
        return false; // Already initialized
    }

    // Initialize donors
    setJSON(STORAGE_KEYS.DONORS, SAMPLE_DONORS);
    
    // Initialize stock
    setJSON(STORAGE_KEYS.STOCK, SAMPLE_STOCK);
    
    // Mark as initialized
    setJSON(STORAGE_KEYS.INITIALIZED, true);
    
    return true;
}

/**
 * Reset all data to sample data
 * @returns {boolean}
 */
function resetToSampleData() {
    const donorsSuccess = setJSON(STORAGE_KEYS.DONORS, SAMPLE_DONORS);
    const stockSuccess = setJSON(STORAGE_KEYS.STOCK, SAMPLE_STOCK);
    return donorsSuccess && stockSuccess;
}

/**
 * Clear all application data
 * @returns {boolean}
 */
function clearAllData() {
    try {
        localStorage.removeItem(STORAGE_KEYS.DONORS);
        localStorage.removeItem(STORAGE_KEYS.STOCK);
        localStorage.removeItem(STORAGE_KEYS.INITIALIZED);
        return true;
    } catch (e) {
        console.error('Error clearing data:', e);
        return false;
    }
}

// ========== DONOR STORAGE FUNCTIONS ==========

/**
 * Get all donors
 * @returns {Array}
 */
function getAllDonors() {
    return getJSON(STORAGE_KEYS.DONORS, []);
}

/**
 * Save all donors
 * @param {Array} donors
 * @returns {boolean}
 */
function saveAllDonors(donors) {
    return setJSON(STORAGE_KEYS.DONORS, donors);
}

/**
 * Add a new donor
 * @param {Object} donor
 * @returns {Object|null} The added donor with ID, or null on failure
 */
function addDonor(donor) {
    const donors = getAllDonors();
    
    // Generate a simple ID based on timestamp and random number
    const newDonor = {
        ...donor,
        id: Date.now() + Math.floor(Math.random() * 1000)
    };
    
    donors.push(newDonor);
    
    if (saveAllDonors(donors)) {
        return newDonor;
    }
    return null;
}

/**
 * Update an existing donor by ID
 * @param {number} id
 * @param {Object} updates
 * @returns {boolean}
 */
function updateDonor(id, updates) {
    const donors = getAllDonors();
    const index = donors.findIndex(d => d.id === id);
    
    if (index === -1) return false;
    
    donors[index] = { ...donors[index], ...updates };
    return saveAllDonors(donors);
}

/**
 * Delete a donor by ID
 * @param {number} id
 * @returns {boolean}
 */
function deleteDonor(id) {
    const donors = getAllDonors();
    const filtered = donors.filter(d => d.id !== id);
    
    if (filtered.length === donors.length) return false;
    
    return saveAllDonors(filtered);
}

/**
 * Get donors filtered by blood group
 * @param {string} bloodGroup
 * @returns {Array}
 */
function getDonorsByBloodGroup(bloodGroup) {
    const donors = getAllDonors();
    return donors.filter(d => d.bloodGroup === bloodGroup);
}

/**
 * Search donors by name, blood group, or city
 * @param {string} query
 * @returns {Array}
 */
function searchDonors(query) {
    if (!query || !query.trim()) return getAllDonors();
    
    const searchTerm = query.trim().toLowerCase();
    const donors = getAllDonors();
    
    return donors.filter(d => 
        d.name.toLowerCase().includes(searchTerm) ||
        d.bloodGroup.toLowerCase().includes(searchTerm) ||
        d.city.toLowerCase().includes(searchTerm)
    );
}

// ========== STOCK STORAGE FUNCTIONS ==========

/**
 * Get all blood stock
 * @returns {Object}
 */
function getAllStock() {
    return getJSON(STORAGE_KEYS.STOCK, {});
}

/**
 * Save all blood stock
 * @param {Object} stock
 * @returns {boolean}
 */
function saveAllStock(stock) {
    return setJSON(STORAGE_KEYS.STOCK, stock);
}

/**
 * Get stock for a specific blood group
 * @param {string} bloodGroup
 * @returns {number}
 */
function getStock(bloodGroup) {
    const stock = getAllStock();
    return stock[bloodGroup] || 0;
}

/**
 * Add units to blood stock
 * @param {string} bloodGroup
 * @param {number} units
 * @returns {boolean}
 */
function addStock(bloodGroup, units) {
    if (units <= 0) return false;
    
    const stock = getAllStock();
    stock[bloodGroup] = (stock[bloodGroup] || 0) + units;
    return saveAllStock(stock);
}

/**
 * Remove units from blood stock (with validation)
 * @param {string} bloodGroup
 * @param {number} units
 * @returns {boolean}
 */
function removeStock(bloodGroup, units) {
    if (units <= 0) return false;
    
    const stock = getAllStock();
    const current = stock[bloodGroup] || 0;
    
    if (current < units) return false;
    
    stock[bloodGroup] = current - units;
    return saveAllStock(stock);
}

/**
 * Get total units across all blood groups
 * @returns {number}
 */
function getTotalUnits() {
    const stock = getAllStock();
    return Object.values(stock).reduce((sum, units) => sum + units, 0);
}

/**
 * Get number of blood groups with stock > 0
 * @returns {number}
 */
function getAvailableGroupsCount() {
    const stock = getAllStock();
    return Object.values(stock).filter(units => units > 0).length;
}

/**
 * Get number of blood groups with low stock (<= 2 units)
 * @returns {number}
 */
function getLowStockGroupsCount() {
    const stock = getAllStock();
    return Object.values(stock).filter(units => units > 0 && units <= 2).length;
}

/**
 * Get stock data formatted for table display
 * @returns {Array}
 */
function getStockTableData() {
    const stock = getAllStock();
    return DEFAULT_BLOOD_GROUPS.map(bg => ({
        bloodGroup: bg,
        units: stock[bg] || 0
    }));
}

// ========== EXPORT FUNCTIONS ==========

/**
 * Export donors to CSV format
 * @returns {string}
 */
function exportDonorsToCSV() {
    const donors = getAllDonors();
    if (donors.length === 0) return '';
    
    const headers = 'Name,Age,Blood Group,Phone Number,City';
    const rows = donors.map(d => 
        `${d.name},${d.age},${d.bloodGroup},${d.phoneNumber},${d.city}`
    );
    
    return [headers, ...rows].join('\n');
}

/**
 * Export stock to CSV format
 * @returns {string}
 */
function exportStockToCSV() {
    const stock = getAllStock();
    const rows = DEFAULT_BLOOD_GROUPS.map(bg => 
        `${bg},${stock[bg] || 0}`
    );
    
    return rows.join('\n');
}

/**
 * Download data as CSV file
 * @param {string} csvContent
 * @param {string} filename
 */
function downloadCSV(csvContent, filename) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
}

// Make functions globally available
window.Storage = {
    // Initialization
    initializeStorage,
    resetToSampleData,
    clearAllData,
    
    // Donors
    getAllDonors,
    saveAllDonors,
    addDonor,
    updateDonor,
    deleteDonor,
    getDonorsByBloodGroup,
    searchDonors,
    
    // Stock
    getAllStock,
    saveAllStock,
    getStock,
    addStock,
    removeStock,
    getTotalUnits,
    getAvailableGroupsCount,
    getLowStockGroupsCount,
    getStockTableData,
    
    // Export
    exportDonorsToCSV,
    exportStockToCSV,
    downloadCSV,
    
    // Constants
    DEFAULT_BLOOD_GROUPS,
    STORAGE_KEYS
};

// Auto-initialize on load
document.addEventListener('DOMContentLoaded', () => {
    Storage.initializeStorage();
});