// =========================================================================
// TRANSACTION MANAGEMENT
// =========================================================================

/**
 * লেনদেন যোগ বা এডিট করে।
 */
function handleTransactionSubmit(e) {
    e.preventDefault();

    const type = document.getElementById('transaction-type').value;
    const id = document.getElementById('transaction-id').value;
    const title = document.getElementById('title').value;
    const amount = Number(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;

    if (!title || !amount || !category || !date) {
        showNotification("অনুগ্রহ করে সব ফিল্ড পূরণ করুন।", 'bg-red-500');
        return;
    }

    const newTransaction = {
        id: id ? parseInt(id) : generateId(),
        title,
        amount,
        type,
        category,
        date,
        timestamp: new Date().getTime(),
    };

    if (id) {
        // Edit existing transaction
        const index = data.transactions.findIndex(t => t.id === newTransaction.id);
        if (index !== -1) {
            data.transactions[index] = newTransaction;
            showNotification("লেনদেন সফলভাবে আপডেট হয়েছে।", 'bg-green-600');
        }
    } else {
        // Add new transaction
        data.transactions.push(newTransaction);
        showNotification("নতুন লেনদেন সফলভাবে যোগ হয়েছে।", 'bg-green-600');
    }

    saveData();
    
    // Redirect to dashboard after successful submission
    window.location.href = 'index.html';
}

/**
 * এডিট মোডের জন্য ফর্ম পপুলেট করে।
 */
function editTransaction(id) {
    const transaction = data.transactions.find(t => t.id === id);
    if (!transaction) return;

    // Set Form Type
    const type = transaction.type;
    document.getElementById('transaction-type').value = type;
    
    // Update button styles
    if (type === 'expense') {
        document.getElementById('type-expense').classList.add('bg-red-500', 'text-white');
        document.getElementById('type-expense').classList.remove('bg-slate-700', 'text-slate-200');
        document.getElementById('type-income').classList.add('bg-slate-700', 'text-slate-200');
        document.getElementById('type-income').classList.remove('bg-green-500', 'text-white');
    } else {
        document.getElementById('type-income').classList.add('bg-green-500', 'text-white');
        document.getElementById('type-income').classList.remove('bg-slate-700', 'text-slate-200');
        document.getElementById('type-expense').classList.add('bg-slate-700', 'text-slate-200');
        document.getElementById('type-expense').classList.remove('bg-red-500', 'text-white');
    }
    
    // Populate form fields
    document.getElementById('transaction-id').value = transaction.id;
    document.getElementById('title').value = transaction.title;
    document.getElementById('amount').value = transaction.amount;
    document.getElementById('date').value = transaction.date;
    populateCategories('category', type, transaction.category);

    // Update button text
    document.getElementById('submit-button').textContent = 'লেনদেন আপডেট করুন';
    document.getElementById('cancel-edit-button').classList.remove('hidden');
}

/**
 * একটি লেনদেন মুছে দেয়।
 */
function deleteTransaction(id) {
    if (confirm('আপনি কি নিশ্চিত যে আপনি এই লেনদেনটি মুছে ফেলতে চান?')) {
        const initialLength = data.transactions.length;
        data.transactions = data.transactions.filter(t => t.id !== id);

        if (data.transactions.length < initialLength) {
            saveData();
            showNotification("লেনদেন সফলভাবে মুছে ফেলা হয়েছে।", 'bg-red-600');
            renderTransactions();
        }
    }
}

/**
 * লেনদেনের প্রকারভেদ পরিবর্তন হ্যান্ডেল করে।
 */
function handleTypeToggle(e) {
    const type = e.currentTarget.dataset.type;
    document.getElementById('transaction-type').value = type;
    populateCategories('category', type);

    // Style changes for toggle buttons
    if (type === 'expense') {
        document.getElementById('type-expense').classList.add('bg-red-500', 'text-white');
        document.getElementById('type-expense').classList.remove('bg-slate-700', 'text-slate-200');
        document.getElementById('type-income').classList.add('bg-slate-700', 'text-slate-200');
        document.getElementById('type-income').classList.remove('bg-green-500', 'text-white');
    } else {
        document.getElementById('type-income').classList.add('bg-green-500', 'text-white');
        document.getElementById('type-income').classList.remove('bg-slate-700', 'text-slate-200');
        document.getElementById('type-expense').classList.add('bg-slate-700', 'text-slate-200');
        document.getElementById('type-expense').classList.remove('bg-red-500', 'text-white');
    }
}

// =========================================================================
// DASHBOARD RENDERING
// =========================================================================

/**
 * ড্যাশবোর্ড UI আপডেট করে।
 */
function updateDashboard() {
    const summary = calculateSummary();
    const format = (num) => new Intl.NumberFormat('bn-BD', { style: 'currency', currency: 'INR' }).format(num);

    const totalBalance = document.getElementById('total-balance');
    const totalIncome = document.getElementById('total-income');
    const totalExpense = document.getElementById('total-expense');
    
    if (totalBalance) totalBalance.textContent = format(summary.balance);
    if (totalIncome) totalIncome.textContent = format(summary.income);
    if (totalExpense) totalExpense.textContent = format(summary.expense);
}

/**
 * সাম্প্রতিক লেনদেনের তালিকা রেন্ডার করে।
 */
function renderRecentTransactions() {
    const listEl = document.getElementById('recent-transactions-list');
    if (!listEl) return;
    
    // Sort by date (descending) and limit to 5
    const recent = [...data.transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date) || b.timestamp - a.timestamp)
        .slice(0, 5);

    if (recent.length === 0) {
        listEl.innerHTML = '<p class="text-slate-400">কোনো সাম্প্রতিক লেনদেন নেই।</p>';
        return;
    }

    listEl.innerHTML = recent.map(t => {
        const icon = t.type === 'income' ? 'arrow-up-right' : 'arrow-down-right';
        const color = t.type === 'income' ? 'text-green-500' : 'text-red-500';
        const sign = t.type === 'income' ? '+' : '-';
        const formattedAmount = new Intl.NumberFormat('bn-BD', { style: 'currency', currency: 'INR' }).format(t.amount);

        return `
            <div class="flex justify-between items-center glass-card p-3 rounded-xl hover:shadow-lg transition duration-200">
                <div class="flex items-center space-x-3">
                    <i data-lucide="${icon}" class="w-5 h-5 ${color}"></i>
                    <div>
                        <p class="font-medium text-white">${t.title}</p>
                        <p class="text-xs text-slate-400">${t.category} | ${t.date}</p>
                    </div>
                </div>
                <p class="font-semibold ${color}">${sign} ${formattedAmount}</p>
            </div>
        `;
    }).join('');
    
    // Re-render icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// =========================================================================
// TRANSACTION LIST RENDERING
// =========================================================================

/**
 * ফিল্টারিং ও লেনদেনের তালিকা রেন্ডার করে।
 */
function renderTransactions() {
    const listEl = document.getElementById('transactions-list');
    const noTxnMsgEl = document.getElementById('no-transactions-message');
    if (!listEl || !noTxnMsgEl) return;
    
    const filterType = document.getElementById('filter-type').value;
    const filterCategory = document.getElementById('filter-category').value;
    const filterDate = document.getElementById('filter-date').value;

    let filteredTransactions = [...data.transactions];

    // 1. Filter by Type
    if (filterType !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.type === filterType);
    }

    // 2. Filter by Category
    if (filterCategory !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.category === filterCategory);
    }

    // 3. Filter by Date (Month/Year)
    if (filterDate) {
        filteredTransactions = filteredTransactions.filter(t => t.date.startsWith(filterDate));
    }

    // Sort by date (descending)
    filteredTransactions.sort((a, b) => new Date(b.date) - new Date(a.date) || b.timestamp - a.timestamp);

    if (filteredTransactions.length === 0) {
        listEl.innerHTML = '';
        noTxnMsgEl.classList.remove('hidden');
        return;
    }

    noTxnMsgEl.classList.add('hidden');

    listEl.innerHTML = filteredTransactions.map(t => {
        const isIncome = t.type === 'income';
        const color = isIncome ? 'text-green-400' : 'text-red-400';
        const sign = isIncome ? '+' : '-';
        const icon = isIncome ? 'trending-up' : 'trending-down';
        const formattedAmount = new Intl.NumberFormat('bn-BD', { style: 'currency', currency: 'INR' }).format(t.amount);

        return `
            <div class="transaction-item glass-card p-4 rounded-xl hover:shadow-lg transition duration-200 grid grid-cols-1 md:grid-cols-5 gap-2 md:gap-4 items-center">
                <!-- Date (Mobile/Desktop) -->
                <p class="text-xs md:text-base text-slate-400 md:col-span-1">${t.date}</p>
                
                <!-- Title (Mobile/Desktop) -->
                <div class="md:col-span-1">
                     <p class="font-semibold text-white">${t.title}</p>
                     <p class="text-xs md:hidden text-slate-400">${t.category}</p>
                </div>

                <!-- Category (Desktop) -->
                <p class="hidden md:block text-sm text-slate-300 md:col-span-1">${t.category}</p>
                
                <!-- Amount (Mobile/Desktop) -->
                <div class="md:col-span-1 text-right">
                     <p class="font-bold ${color} flex items-center justify-end">
                        <i data-lucide="${icon}" class="w-4 h-4 mr-1"></i>
                        ${sign} ${formattedAmount}
                    </p>
                </div>
                
                <!-- Actions (Mobile/Desktop) -->
                <div class="md:col-span-1 flex space-x-2 justify-end">
                    <button onclick="editTransaction(${t.id})" class="p-2 rounded-full bg-indigo-900/50 hover:bg-indigo-900 transition">
                        <i data-lucide="square-pen" class="w-4 h-4 text-indigo-400"></i>
                    </button>
                    <button onclick="deleteTransaction(${t.id})" class="p-2 rounded-full bg-red-900/50 hover:bg-red-900 transition">
                        <i data-lucide="trash-2" class="w-4 h-4 text-red-400"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    // Re-render icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// =========================================================================
// PROFILE MANAGEMENT
// =========================================================================

/**
 * প্রোফাইল UI আপডেট করে।
 */
function updateProfileUI() {
    const nameDisplay = document.getElementById('profile-name-display');
    const nameInput = document.getElementById('profile-name-input');
    const imgEl = document.getElementById('profile-pic-display');
    
    if (nameDisplay) nameDisplay.textContent = profile.profileName;
    if (nameInput) nameInput.value = profile.profileName;
    
    // Set image source from Base64 or fallback
    if (imgEl) {
        if (profile.profilePhoto) {
            imgEl.src = profile.profilePhoto;
        } else {
            imgEl.src = "https://placehold.co/100x100/94A3B8/FFFFFF?text=ইউজার";
        }
    }
}

/**
 * প্রোফাইল ফর্ম হ্যান্ডেল করে।
 */
function handleProfileSubmit(e) {
    e.preventDefault();
    const nameInput = document.getElementById('profile-name-input');
    const photoInput = document.getElementById('profile-photo-input');

    if (nameInput.value) {
        profile.profileName = nameInput.value;
    }

    if (photoInput.files.length > 0) {
        const file = photoInput.files[0];
        const reader = new FileReader();

        reader.onloadend = function() {
            profile.profilePhoto = reader.result; // Base64 String
            saveData();
            updateProfileUI();
            showNotification("প্রোফাইল সফলভাবে আপডেট হয়েছে।", 'bg-green-600');
            photoInput.value = ''; // Clear file input
        }
        reader.onerror = function() {
            showNotification("ছবি আপলোড করতে ব্যর্থ।", 'bg-red-500');
        }
        reader.readAsDataURL(file);
    } else {
        saveData();
        updateProfileUI();
        showNotification("প্রোফাইল সফলভাবে আপডেট হয়েছে।", 'bg-green-600');
    }
}

/**
 * ডেটা JSON ফাইল হিসেবে এক্সপোর্ট করে।
 */
function exportData() {
    const dataToExport = {
        transactions: data.transactions,
        profile: profile,
        metadata: {
            generated_by: 'Premium Expense Tracker',
            timestamp: new Date().toISOString(),
            version: 1.0
        }
    };
    const jsonString = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expense_tracker_backup_${new Date().toISOString().substring(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification("ডেটা সফলভাবে এক্সপোর্ট হয়েছে।", 'bg-indigo-600');
}

/**
 * JSON ফাইল থেকে ডেটা ইম্পোর্ট করে।
 */
function importData() {
    const fileInput = document.getElementById('import-data-file');
    const file = fileInput.files[0];

    if (!file) {
        showNotification("দয়া করে একটি JSON ফাইল নির্বাচন করুন।", 'bg-red-500');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(event) {
        try {
            const importedData = JSON.parse(event.target.result);

            // Basic validation
            if (importedData.transactions && Array.isArray(importedData.transactions)) {
                data.transactions = importedData.transactions;
                if (importedData.profile) {
                    profile = { ...profile, ...importedData.profile };
                }
                
                saveData();
                updateProfileUI();
                showNotification("ডেটা সফলভাবে ইম্পোর্ট হয়েছে।", 'bg-green-600');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } else {
                showNotification("ফাইল ফরম্যাট ভুল। 'transactions' অ্যারে অনুপস্থিত।", 'bg-red-500');
            }
        } catch (e) {
            console.error("Error parsing imported JSON:", e);
            showNotification("ফাইলটি JSON ফরম্যাটে নেই অথবা ত্রুটিপূর্ণ।", 'bg-red-500');
        }
    };
    reader.readAsText(file);
    fileInput.value = ''; // Clear file input
}