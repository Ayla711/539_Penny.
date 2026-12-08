// data.js
// Shared data and helper functions. This file is loaded on every page.

// the spending categories used across the site
const categories = [
    "Housing",
    "Groceries",
    "Dining",
    "Transportation",
    "Shopping",
    "Entertainment",
    "Other"
];

// keyword rules: if the store name contains the keyword,
// the site suggests the category next to it
const keywordRules = {
    "rent": "Housing",
    "apartment": "Housing",
    "dte": "Housing",
    "xfinity": "Housing",
    "kroger": "Groceries",
    "trader joe": "Groceries",
    "meijer": "Groceries",
    "whole foods": "Groceries",
    "h mart": "Groceries",
    "costco": "Groceries",
    "chipotle": "Dining",
    "panda express": "Dining",
    "starbucks": "Dining",
    "sweetwaters": "Dining",
    "mcdonald": "Dining",
    "doordash": "Dining",
    "cafe": "Dining",
    "restaurant": "Dining",
    "uber": "Transportation",
    "lyft": "Transportation",
    "theride": "Transportation",
    "amtrak": "Transportation",
    "delta": "Transportation",
    "amazon": "Shopping",
    "target": "Shopping",
    "uniqlo": "Shopping",
    "nike": "Shopping",
    "netflix": "Entertainment",
    "spotify": "Entertainment",
    "amc": "Entertainment",
    "steam": "Entertainment",
    "theater": "Entertainment"
};

// backup exchange rate, used when the online rate has never loaded
const backupRate = 7.1;

/* ---------- saving and loading with localStorage ---------- */

// localStorage can only save text, so the list is turned into
// a JSON string when saving and back into an array when loading
function getExpenses() {
    const saved = localStorage.getItem("expenses");
    if (saved === null) {
        return [];
    }
    return JSON.parse(saved);
}

function saveExpenses(expenses) {
    localStorage.setItem("expenses", JSON.stringify(expenses));
}

function getBudgets() {
    const saved = localStorage.getItem("budgets");
    if (saved === null) {
        return {};
    }
    return JSON.parse(saved);
}

function saveBudgets(budgets) {
    localStorage.setItem("budgets", JSON.stringify(budgets));
}

/* ---------- currency ---------- */

function getCurrency() {
    const saved = localStorage.getItem("currency");
    if (saved === "CNY") {
        return "CNY";
    }
    return "USD";
}

function getRate() {
    const saved = localStorage.getItem("rate");
    if (saved === null) {
        return backupRate;
    }
    return Number(saved);
}

// all amounts are saved in US dollars.
// convert() changes a dollar amount into the currency the user picked.
function convert(amount) {
    if (getCurrency() === "CNY") {
        return amount * getRate();
    }
    return amount;
}

// formatMoney(12.5) gives "$12.50" or "¥88.75"
function formatMoney(amount) {
    if (getCurrency() === "CNY") {
        return "¥" + convert(amount).toFixed(2);
    }
    return "$" + amount.toFixed(2);
}

/* ---------- categories ---------- */

// look for a keyword inside the store name and return the matching category.
// returns "" when no keyword matches.
function suggestCategory(store) {
    const name = store.toLowerCase();
    for (const keyword in keywordRules) {
        if (name.includes(keyword)) {
            return keywordRules[keyword];
        }
    }
    return "";
}

/* ---------- dates ---------- */

function twoDigits(number) {
    if (number < 10) {
        return "0" + number;
    }
    return "" + number;
}

// getMonthKey(date) gives text like "2026-12"
function getMonthKey(date) {
    return date.getFullYear() + "-" + twoDigits(date.getMonth() + 1);
}

// todayString() gives text like "2026-12-07"
function todayString() {
    const today = new Date();
    return getMonthKey(today) + "-" + twoDigits(today.getDate());
}

// monthLabel("2026-12") gives "Dec 2026"
function monthLabel(monthKey) {
    const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const parts = monthKey.split("-");
    return names[Number(parts[1]) - 1] + " " + parts[0];
}

/* ---------- footer ---------- */

// show the current year in the footer
const yearSpan = document.getElementById("year");
yearSpan.textContent = new Date().getFullYear();
