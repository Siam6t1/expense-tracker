// =========================================================================
// CHART.JS RENDERING
// =========================================================================

let monthlyChartInstance = null;
let categoryChartInstance = null;

/**
 * চার্ট ডেটা তৈরি করে এবং চার্ট রেন্ডার করে।
 */
function renderCharts() {
    const textColor = '#e2e8f0'; // Slate-200
    const primaryColor = '#6366f1'; // Indigo-500

    // ----------------------------------------------------
    // A. Pie Chart: Category-wise Expense Summary
    // ----------------------------------------------------
    if (categoryChartInstance) categoryChartInstance.destroy();

    const expenseData = data.transactions.filter(t => t.type === 'expense');
    const categoryMap = expenseData.reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
    }, {});

    const pieLabels = Object.keys(categoryMap);
    const pieData = Object.values(categoryMap);

    // Generate consistent, random pastel colors for categories
    const backgroundColors = pieLabels.map((_, i) => {
        const hue = (i * 137.508) % 360; // Golden angle approximation
        return `hsl(${hue}, 70%, 50%)`;
    });

    const categoryCanvas = document.getElementById('category-chart');
    if (categoryCanvas) {
        const categoryCtx = categoryCanvas.getContext('2d');
        categoryChartInstance = new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: pieLabels,
                datasets: [{
                    data: pieData,
                    backgroundColor: backgroundColors,
                    hoverOffset: 8,
                    borderColor: '#1e293b',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: textColor,
                            font: {
                                size: 10
                            }
                        }
                    },
                    title: {
                        display: true,
                        text: 'ক্যাটাগরি-ভিত্তিক খরচ',
                        color: textColor
                    }
                },
                layout: {
                    padding: {
                        left: 0,
                        right: 0,
                        top: 0,
                        bottom: 0
                    }
                }
            }
        });
    }

    // ----------------------------------------------------
    // B. Line Chart: Monthly Expense Trend
    // ----------------------------------------------------
    if (monthlyChartInstance) monthlyChartInstance.destroy();

    const monthlyMap = expenseData.reduce((acc, t) => {
        const monthYear = t.date.substring(0, 7); // YYYY-MM
        acc[monthYear] = (acc[monthYear] || 0) + t.amount;
        return acc;
    }, {});

    const sortedMonths = Object.keys(monthlyMap).sort();
    const monthlyLabels = sortedMonths.map(my => {
        const [year, month] = my.split('-');
        return `${month}/${year}`; // MM/YYYY format
    });
    const monthlyData = sortedMonths.map(month => monthlyMap[month]);

    const monthlyCanvas = document.getElementById('monthly-chart');
    if (monthlyCanvas) {
        const monthlyCtx = monthlyCanvas.getContext('2d');
        monthlyChartInstance = new Chart(monthlyCtx, {
            type: 'line',
            data: {
                labels: monthlyLabels,
                datasets: [{
                    label: 'মাসিক মোট খরচ',
                    data: monthlyData,
                    borderColor: primaryColor,
                    backgroundColor: 'rgba(99, 102, 241, 0.2)',
                    tension: 0.4,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    fill: true,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: textColor }
                    },
                    title: {
                        display: true,
                        text: 'মাসিক খরচের ট্রেন্ড',
                        color: textColor
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: textColor }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: textColor }
                    }
                }
            }
        });
    }
}