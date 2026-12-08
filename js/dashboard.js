// dashboard.js
// Runs on index.html: time period, currency switch, charts, summaries, budgets, sample data.

const periodSelect = document.getElementById("period");
const usdRadio = document.getElementById("currency-usd");
const cnyRadio = document.getElementById("currency-cny");
const rateText = document.getElementById("rate-text");
const budgetList = document.getElementById("budget-list");
const dataMessage = document.getElementById("data-message");

// one color for each category, in the same order as the categories list
const chartColors = ["#50382F", "#5F7735", "#AD4836", "#F0C9A8", "#7E9A4A", "#7A5A4C", "#C9B8A8"];

// the two Chart.js charts are kept here so they can be replaced when the data changes
let categoryChart = null;
let monthChart = null;

/* ---------- time period ---------- */

// make a list of month keys for the chosen period, oldest first.
// "Last 3 months" in December 2026 gives ["2026-10", "2026-11", "2026-12"]
function getPeriodMonths() {
    const howMany = Number(periodSelect.value);
    const today = new Date();
    const months = [];
    for (let i = howMany - 1; i >= 0; i--) {
        const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
        months.push(getMonthKey(monthDate));
    }
    return months;
}

// keep only the expenses that fall in the chosen months
function getPeriodExpenses(months) {
    const all = getExpenses();
    const result = [];
    for (let i = 0; i < all.length; i++) {
        const monthKey = all[i].date.slice(0, 7);
        if (months.includes(monthKey)) {
            result.push(all[i]);
        }
    }
    return result;
}

/* ---------- drawing the page ---------- */

function updateDashboard() {
    const months = getPeriodMonths();
    const expenses = getPeriodExpenses(months);
    const periodName = periodSelect.options[periodSelect.selectedIndex].text.toLowerCase();

    // add up the total and the total for each category
    let total = 0;
    const categoryTotals = [];
    for (let i = 0; i < categories.length; i++) {
        categoryTotals.push(0);
    }
    for (let i = 0; i < expenses.length; i++) {
        total = total + expenses[i].amount;
        const position = categories.indexOf(expenses[i].category);
        categoryTotals[position] = categoryTotals[position] + expenses[i].amount;
    }

    // find the biggest category
    let topIndex = 0;
    for (let i = 1; i < categoryTotals.length; i++) {
        if (categoryTotals[i] > categoryTotals[topIndex]) {
            topIndex = i;
        }
    }

    // summary cards
    document.getElementById("total-spent").textContent = formatMoney(total);
    document.getElementById("expense-count").textContent = expenses.length;
    if (total > 0) {
        document.getElementById("top-category").textContent = categories[topIndex];
    } else {
        document.getElementById("top-category").textContent = "None";
    }

    updateCategorySection(categoryTotals, total, topIndex, periodName);
    updateMonthSection(months, expenses);
    updateBudgets();
}

function updateCategorySection(categoryTotals, total, topIndex, periodName) {
    // written summary
    const summary = document.getElementById("category-summary");
    if (total === 0) {
        summary.textContent = "No expenses in this time period yet.";
    } else {
        const topPercent = Math.round(categoryTotals[topIndex] / total * 100);
        summary.textContent = "For " + periodName + ", you spent " + formatMoney(total) +
            " in total. Your biggest category was " + categories[topIndex] + " at " +
            formatMoney(categoryTotals[topIndex]) + ", which is " + topPercent + "% of your spending.";
    }

    // table with the same numbers as the chart
    const tableBody = document.getElementById("category-table");
    tableBody.innerHTML = "";
    for (let i = 0; i < categories.length; i++) {
        let percent = 0;
        if (total > 0) {
            percent = Math.round(categoryTotals[i] / total * 100);
        }

        const row = document.createElement("tr");

        const nameCell = document.createElement("th");
        nameCell.scope = "row";
        nameCell.textContent = categories[i];
        row.appendChild(nameCell);

        const amountCell = document.createElement("td");
        amountCell.className = "amount";
        amountCell.textContent = formatMoney(categoryTotals[i]);
        row.appendChild(amountCell);

        const percentCell = document.createElement("td");
        percentCell.className = "amount";
        percentCell.textContent = percent + "%";
        row.appendChild(percentCell);

        tableBody.appendChild(row);
    }

    // chart amounts in the chosen currency
    const chartAmounts = [];
    for (let i = 0; i < categoryTotals.length; i++) {
        chartAmounts.push(Number(convert(categoryTotals[i]).toFixed(2)));
    }

    // remove the old chart before drawing a new one
    if (categoryChart !== null) {
        categoryChart.destroy();
    }
    categoryChart = new Chart(document.getElementById("category-chart"), {
        type: "doughnut",
        data: {
            labels: categories,
            datasets: [{
                label: "Spent (" + getCurrency() + ")",
                data: chartAmounts,
                backgroundColor: chartColors,
                borderColor: "#ffffff",
                borderWidth: 2
            }]
        }
    });
}

function updateMonthSection(months, expenses) {
    // add up the total for each month
    const monthTotals = [];
    const monthNames = [];
    for (let i = 0; i < months.length; i++) {
        monthTotals.push(0);
        monthNames.push(monthLabel(months[i]));
    }
    for (let i = 0; i < expenses.length; i++) {
        const position = months.indexOf(expenses[i].date.slice(0, 7));
        monthTotals[position] = monthTotals[position] + expenses[i].amount;
    }

    // written summary
    const summary = document.getElementById("month-summary");
    if (expenses.length === 0) {
        summary.textContent = "No expenses in this time period yet.";
    } else {
        const last = months.length - 1;
        let text = "You have spent " + formatMoney(monthTotals[last]) + " so far in " + monthNames[last] + ".";

        if (months.length > 1) {
            const difference = monthTotals[last] - monthTotals[last - 1];
            if (difference > 0) {
                text = text + " That is " + formatMoney(difference) + " more than " + monthNames[last - 1] + ".";
            } else if (difference < 0) {
                text = text + " That is " + formatMoney(-difference) + " less than " + monthNames[last - 1] + ".";
            } else {
                text = text + " That is the same as " + monthNames[last - 1] + ".";
            }

            text = text + " Month by month: ";
            for (let i = 0; i < months.length; i++) {
                text = text + monthNames[i] + " " + formatMoney(monthTotals[i]);
                if (i < last) {
                    text = text + ", ";
                } else {
                    text = text + ".";
                }
            }
        }
        summary.textContent = text;
    }

    const chartAmounts = [];
    for (let i = 0; i < monthTotals.length; i++) {
        chartAmounts.push(Number(convert(monthTotals[i]).toFixed(2)));
    }

    if (monthChart !== null) {
        monthChart.destroy();
    }
    monthChart = new Chart(document.getElementById("month-chart"), {
        type: "bar",
        data: {
            labels: monthNames,
            datasets: [{
                label: "Total spent (" + getCurrency() + ")",
                data: chartAmounts,
                backgroundColor: "#5F7735"
            }]
        },
        options: {
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

/* ---------- budgets ---------- */

// build one row for each category. This runs only once when the page loads,
// so the inputs are not replaced while someone is typing in them.
function buildBudgetRows() {
    const budgets = getBudgets();

    for (let i = 0; i < categories.length; i++) {
        const category = categories[i];

        const row = document.createElement("div");
        row.className = "budget-row";

        const label = document.createElement("label");
        label.htmlFor = "budget-" + category;
        label.textContent = category + " budget (USD)";
        row.appendChild(label);

        const input = document.createElement("input");
        input.type = "number";
        input.id = "budget-" + category;
        input.min = "0";
        input.step = "1";
        if (budgets[category] !== undefined) {
            input.value = budgets[category];
        }
        input.addEventListener("change", function () {
            saveBudgetInput(category, input.value);
        });
        row.appendChild(input);

        const bar = document.createElement("progress");
        bar.id = "progress-" + category;
        bar.max = 100;
        bar.value = 0;
        bar.setAttribute("aria-label", category + " budget used");
        row.appendChild(bar);

        const status = document.createElement("p");
        status.id = "status-" + category;
        row.appendChild(status);

        budgetList.appendChild(row);
    }
}

function saveBudgetInput(category, value) {
    const budgets = getBudgets();
    if (value === "" || Number(value) <= 0) {
        delete budgets[category];
    } else {
        budgets[category] = Number(value);
    }
    saveBudgets(budgets);
    updateBudgets();
}

// budgets always compare against the current month
function updateBudgets() {
    const budgets = getBudgets();
    const all = getExpenses();
    const thisMonth = getMonthKey(new Date());

    for (let i = 0; i < categories.length; i++) {
        const category = categories[i];

        let spent = 0;
        for (let j = 0; j < all.length; j++) {
            if (all[j].category === category && all[j].date.slice(0, 7) === thisMonth) {
                spent = spent + all[j].amount;
            }
        }

        const bar = document.getElementById("progress-" + category);
        const status = document.getElementById("status-" + category);
        const budget = budgets[category];

        if (budget === undefined) {
            bar.value = 0;
            status.className = "";
            status.textContent = formatMoney(spent) + " spent this month. No budget set.";
        } else if (spent > budget) {
            // the text says "Over budget", so the warning does not depend on color alone
            bar.value = 100;
            status.className = "over";
            status.textContent = "Over budget by " + formatMoney(spent - budget) + ". " +
                formatMoney(spent) + " spent of " + formatMoney(budget) + ".";
        } else {
            const percent = Math.round(spent / budget * 100);
            bar.value = percent;
            status.className = "";
            status.textContent = formatMoney(spent) + " spent of " + formatMoney(budget) +
                " (" + percent + "%). " + formatMoney(budget - spent) + " left.";
        }
    }
}

/* ---------- currency switch ---------- */

function showRateText(extra) {
    rateText.textContent = "1 US dollar = " + getRate().toFixed(2) + " Chinese yuan. " + extra;
}

// get today's rate from a free online source
function loadRate() {
    fetch("https://open.er-api.com/v6/latest/USD")
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            localStorage.setItem("rate", data.rates.CNY);
            showRateText("Rate updated " + data.time_last_update_utc.slice(5, 16) + ".");
            updateDashboard();
        })
        .catch(function () {
            // the source did not load, so keep using the saved or backup rate
            showRateText("Could not load today's rate, so this is a backup rate.");
        });
}

function changeCurrency() {
    if (cnyRadio.checked) {
        localStorage.setItem("currency", "CNY");
    } else {
        localStorage.setItem("currency", "USD");
    }
    updateDashboard();
}

/* ---------- sample data ---------- */

function loadSampleData() {
    if (getExpenses().length > 0) {
        const ok = confirm("This will replace the expenses you have now with the sample data. Continue?");
        if (!ok) {
            return;
        }
    }

    // give every sample expense an id number
    const expenses = [];
    for (let i = 0; i < sampleExpenses.length; i++) {
        const expense = sampleExpenses[i];
        expenses.push({
            id: i + 1,
            date: expense.date,
            store: expense.store,
            category: expense.category,
            amount: expense.amount,
            note: expense.note
        });
    }
    saveExpenses(expenses);
    saveBudgets(sampleBudgets);

    // show the sample budgets in the inputs
    for (let i = 0; i < categories.length; i++) {
        document.getElementById("budget-" + categories[i]).value = sampleBudgets[categories[i]];
    }

    updateDashboard();
    dataMessage.textContent = "Loaded " + expenses.length + " sample expenses and sample budgets.";
}

function clearAllData() {
    const ok = confirm("Delete all expenses and budgets saved in this browser? This cannot be undone.");
    if (!ok) {
        return;
    }
    saveExpenses([]);
    saveBudgets({});
    for (let i = 0; i < categories.length; i++) {
        document.getElementById("budget-" + categories[i]).value = "";
    }
    updateDashboard();
    dataMessage.textContent = "All expenses and budgets were deleted.";
}

/* ---------- start ---------- */

if (getCurrency() === "CNY") {
    cnyRadio.checked = true;
} else {
    usdRadio.checked = true;
}

periodSelect.addEventListener("change", updateDashboard);
usdRadio.addEventListener("change", changeCurrency);
cnyRadio.addEventListener("change", changeCurrency);
document.getElementById("load-sample").addEventListener("click", loadSampleData);
document.getElementById("clear-all").addEventListener("click", clearAllData);

buildBudgetRows();
updateDashboard();
loadRate();
