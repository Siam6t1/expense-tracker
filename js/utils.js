// =========================================================================
// GLOBAL VARIABLES & CONSTANTS
// =========================================================================
const STORAGE_KEY = 'premiumExpenseTrackerData';
const STORAGE_PROFILE = 'premiumExpenseTrackerProfile';

const DEFAULT_CATEGORIES = {
    expense: ['খাবার', 'পরিবহন', 'বিল', 'বিনোদন', 'কেনাকাটা', 'স্বাস্থ্য', 'অন্যান্য'],
    income: ['বেতন', 'বোনাস', 'উপহার', 'বিনিয়োগ রিটার্ন', 'অন্যান্য আয়']
};

let data = {
    transactions: [],
};

let profile = {
    profileName: 'নতুন ব্যবহারকারী',
    profilePhoto: '',
};

// =========================================================================
// UTILITY FUNCTIONS
// =========================================================================

/**
 * LocalStorage থেকে ডেটা লোড করে।
 */
function loadData() {
    try {
        const storedData = localStorage.getItem(STORAGE_KEY);
        if (storedData) {
            data = JSON.parse(storedData);
            data.transactions.forEach(t => {
                // Ensure amount is number
                t.amount = Number(t.amount);
                // Ensure id is number
                if (typeof t.id === 'string') t.id = parseInt(t.id);
            });
        }

        const storedProfile = localStorage.getItem(STORAGE_PROFILE);
        if (storedProfile) {
            profile = { ...profile, ...JSON.parse(storedProfile) };
        }
    } catch (e) {
        console.error("Error loading data from localStorage:", e);
        showNotification("ডেটা লোড করতে ব্যর্থ। LocalStorage চেক করুন।", 'bg-red-500');
    }
}

/**
 * LocalStorage এ ডেটা সেভ করে।
 */
function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    localStorage.setItem(STORAGE_PROFILE, JSON.stringify(profile));
}

/**
 * নোটিফিকেশন মেসেজ দেখায়।
 */
function showNotification(message, bgColor) {
    const box = document.getElementById('message-box');
    if (!box) return;
    
    box.textContent = message;
    box.className = `fixed top-20 right-4 p-4 rounded-lg shadow-xl z-[999] transition-opacity duration-300 opacity-100 text-white font-medium ${bgColor}`;

    setTimeout(() => {
        box.classList.add('opacity-0', 'pointer-events-none');
    }, 3000);
}

/**
 * একটি নতুন অনন্য আইডি তৈরি করে।
 */
function generateId() {
    if (data.transactions.length === 0) return 1;
    return Math.max(...data.transactions.map(t => t.id)) + 1;
}

/**
 * ক্যাটাগরি ড্রপডাউন পপুলেট করে।
 */
function populateCategories(formId, selectedType, selectedCategory = '') {
    const selectElement = document.getElementById(formId);
    if (!selectElement) return;
    
    const categories = DEFAULT_CATEGORIES[selectedType] || [];
    let options = '';

    if (formId === 'filter-category') {
        options += `<option value="all">সব ক্যাটাগরি</option>`;
    }

    categories.forEach(cat => {
        const isSelected = cat === selectedCategory ? 'selected' : '';
        options += `<option value="${cat}" ${isSelected}>${cat}</option>`;
    });
    selectElement.innerHTML = options;
}

/**
 * ফিল্টার ক্যাটাগরি ড্রপডাউন পপুলেট করে।
 */
function populateFilterCategories() {
    const selectEl = document.getElementById('filter-category');
    if (!selectEl) return;
    
    const currentFilter = selectEl.value;
    const allCategories = data.transactions.map(t => t.category);
    const uniqueCategories = [...new Set(allCategories)].sort();

    let options = '<option value="all">সব ক্যাটাগরি</option>';
    uniqueCategories.forEach(cat => {
        const isSelected = cat === currentFilter ? 'selected' : '';
        options += `<option value="${cat}" ${isSelected}>${cat}</option>`;
    });
    selectEl.innerHTML = options;
}

/**
 * মোট আয়, খরচ এবং ব্যালেন্স গণনা করে।
 */
function calculateSummary() {
    const income = data.transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const expense = data.transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expense;

    return { income, expense, balance };
}