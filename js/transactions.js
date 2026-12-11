// transactions.js
// Runs on transactions.html: the expenses table, the filters, deleting, and fixing categories.

const monthFilter = document.getElementById("month-filter");
const categoryFilter = document.getElementById("category-filter");
const tableBody = document.getElementById("expense-table");
const tableStatus = document.getElementById("table-status");
const emptyMessage = document.getElementById("empty-message");
const tableScroll = document.getElementById("table-scroll");

/* ---------- filters ---------- */

// add one option for each category
function fillCategoryFilter() {
    for (let i = 0; i < categories.length; i++) {
        const option = document.createElement("option");
        option.value = categories[i];
        option.textContent = categories[i];
        categoryFilter.appendChild(option);
    }
}

// add one option for each month that has expenses, newest month first
function fillMonthFilter() {
    const expenses = getExpenses();
    const months = [];
    for (let i = 0; i < expenses.length; i++) {
        const monthKey = expenses[i].date.slice(0, 7);
        if (!months.includes(monthKey)) {
            months.push(monthKey);
        }
    }
    months.sort();
    months.reverse();

    for (let i = 0; i < months.length; i++) {
        const option = document.createElement("option");
        option.value = months[i];
        option.textContent = monthLabel(months[i]);
        monthFilter.appendChild(option);
    }
}

/* ---------- table ---------- */

// the store is optional, so use a placeholder name when it was left empty
function getStoreName(expense) {
    if (expense.store === "") {
        return "Not specified";
    }
    return expense.store;
}

// used by sort() to put the newest date first
function compareDates(a, b) {
    if (a.date < b.date) {
        return 1;
    }
    if (a.date > b.date) {
        return -1;
    }
    return 0;
}

function showTable() {
    const all = getExpenses();
    all.sort(compareDates);

    // keep the expenses that match both filters
    const shown = [];
    let total = 0;
    for (let i = 0; i < all.length; i++) {
        const monthMatches = monthFilter.value === "all" || all[i].date.slice(0, 7) === monthFilter.value;
        const categoryMatches = categoryFilter.value === "all" || all[i].category === categoryFilter.value;
        if (monthMatches && categoryMatches) {
            shown.push(all[i]);
            total = total + all[i].amount;
        }
    }

    // when nothing is saved, show the help message instead of an empty table
    if (all.length === 0) {
        emptyMessage.hidden = false;
        tableScroll.hidden = true;
    } else {
        emptyMessage.hidden = true;
        tableScroll.hidden = false;
    }

    tableBody.innerHTML = "";
    for (let i = 0; i < shown.length; i++) {
        tableBody.appendChild(makeRow(shown[i]));
    }

    if (shown.length === 1) {
        tableStatus.textContent = "Showing 1 expense, " + formatMoney(total) + " in total.";
    } else {
        tableStatus.textContent = "Showing " + shown.length + " expenses, " + formatMoney(total) + " in total.";
    }
}

// build one table row for one expense
function makeRow(expense) {
    const row = document.createElement("tr");

    const storeName = getStoreName(expense);

    const dateCell = document.createElement("td");
    dateCell.textContent = expense.date;
    row.appendChild(dateCell);

    const storeCell = document.createElement("th");
    storeCell.scope = "row";
    storeCell.textContent = storeName;
    row.appendChild(storeCell);

    // category drop-down, so a wrong category can be fixed
    const categoryCell = document.createElement("td");
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Category for " + storeName + " on " + expense.date);
    for (let i = 0; i < categories.length; i++) {
        const option = document.createElement("option");
        option.value = categories[i];
        option.textContent = categories[i];
        select.appendChild(option);
    }
    select.value = expense.category;
    select.addEventListener("change", function () {
        changeCategory(expense.id, select.value);
    });
    categoryCell.appendChild(select);
    row.appendChild(categoryCell);

    const amountCell = document.createElement("td");
    amountCell.className = "amount";
    amountCell.textContent = formatMoney(expense.amount);
    row.appendChild(amountCell);

    const noteCell = document.createElement("td");
    noteCell.textContent = expense.note;
    row.appendChild(noteCell);

    const deleteCell = document.createElement("td");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "danger";
    button.textContent = "Delete";
    // every button says "Delete", so the label tells screen reader users which expense it is
    button.setAttribute("aria-label", "Delete " + storeName + ", " +
        formatMoney(expense.amount) + ", " + expense.date);
    button.addEventListener("click", function () {
        deleteExpense(expense.id);
    });
    deleteCell.appendChild(button);
    row.appendChild(deleteCell);

    return row;
}

/* ---------- changing the data ---------- */

function changeCategory(id, newCategory) {
    const expenses = getExpenses();
    for (let i = 0; i < expenses.length; i++) {
        if (expenses[i].id === id) {
            expenses[i].category = newCategory;
            tableStatus.textContent = "Changed " + getStoreName(expenses[i]) + " to " + newCategory + ".";
        }
    }
    saveExpenses(expenses);
}

function deleteExpense(id) {
    const expenses = getExpenses();
    const kept = [];
    let deletedName = "";
    for (let i = 0; i < expenses.length; i++) {
        if (expenses[i].id === id) {
            deletedName = getStoreName(expenses[i]);
        } else {
            kept.push(expenses[i]);
        }
    }

    const ok = confirm("Delete this expense (" + deletedName + ")?");
    if (!ok) {
        return;
    }

    saveExpenses(kept);
    showTable();
    tableStatus.textContent = "Deleted " + deletedName + ". " + tableStatus.textContent;
    // the button that was clicked is gone, so move keyboard focus to the status text
    tableStatus.focus();
}

/* ---------- start ---------- */

fillCategoryFilter();
fillMonthFilter();
monthFilter.addEventListener("change", showTable);
categoryFilter.addEventListener("change", showTable);
showTable();
