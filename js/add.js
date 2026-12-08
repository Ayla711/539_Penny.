// add.js
// Runs on add.html: the Add Expense form, the category suggestion, and the form checks.

const form = document.getElementById("expense-form");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const storeInput = document.getElementById("store");
const categorySelect = document.getElementById("category");
const noteInput = document.getElementById("note");
const categoryHint = document.getElementById("category-hint");
const formMessage = document.getElementById("form-message");

// becomes true when the user picks a category by hand,
// so the suggestion does not overwrite their choice
let pickedByHand = false;

/* ---------- category suggestion ---------- */

function fillCategories() {
    for (let i = 0; i < categories.length; i++) {
        const option = document.createElement("option");
        option.value = categories[i];
        option.textContent = categories[i];
        categorySelect.appendChild(option);
    }
}

// runs every time the store name changes
function suggestFromStore() {
    if (pickedByHand) {
        return;
    }
    const suggestion = suggestCategory(storeInput.value);
    if (suggestion !== "") {
        categorySelect.value = suggestion;
        categoryHint.textContent = "Suggested category: " + suggestion + ". You can change it.";
    } else {
        categorySelect.value = "";
        categoryHint.textContent = "";
    }
}

/* ---------- form checks ---------- */

// show or clear the error message for one field.
// returns true when there is an error.
function checkField(input, errorId, hasError, message) {
    const errorText = document.getElementById(errorId);
    if (hasError) {
        errorText.textContent = message;
        input.setAttribute("aria-invalid", "true");
        return true;
    }
    errorText.textContent = "";
    input.removeAttribute("aria-invalid");
    return false;
}

function saveForm(event) {
    // stop the page from reloading when the form is sent
    event.preventDefault();
    formMessage.textContent = "";

    const amount = Number(amountInput.value);
    const store = storeInput.value.trim();

    const amountBad = checkField(amountInput, "amount-error",
        amountInput.value === "" || amount <= 0,
        "Enter an amount greater than 0, like 12.50.");
    const dateBad = checkField(dateInput, "date-error",
        dateInput.value === "",
        "Choose the date of the expense.");
    const categoryBad = checkField(categorySelect, "category-error",
        categorySelect.value === "",
        "Choose a category.");

    // move to the first field that has an error
    if (amountBad) {
        amountInput.focus();
        return;
    }
    if (dateBad) {
        dateInput.focus();
        return;
    }
 
    if (categoryBad) {
        categorySelect.focus();
        return;
    }

    // everything is fine, so save the new expense
    const expenses = getExpenses();
    expenses.push({
        id: Date.now(),
        date: dateInput.value,
        store: store,
        category: categorySelect.value,
        amount: Number(amount.toFixed(2)),
        note: noteInput.value.trim()
    });
    saveExpenses(expenses);

    // build the message piece by piece. The store is optional,
    // so " at Kroger" is only added when a store was typed in.
    let message = "Saved: $" + amount.toFixed(2);
    if (store !== "") {
        message = message + " at " + store;
    }
    message = message + " (" + categorySelect.value + ").";
    formMessage.textContent = message;

    // get the form ready for the next expense
    form.reset();
    dateInput.value = todayString();
    categoryHint.textContent = "";
    pickedByHand = false;
    amountInput.focus();
}

/* ---------- start ---------- */

fillCategories();
dateInput.value = todayString();

storeInput.addEventListener("input", suggestFromStore);
categorySelect.addEventListener("change", function () {
    pickedByHand = true;
    categoryHint.textContent = "";
});
form.addEventListener("submit", saveForm);
