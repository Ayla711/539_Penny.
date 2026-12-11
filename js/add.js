// add.js
// add.html: form, category suggestion, form checks

const form = document.getElementById("expense-form");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const storeInput = document.getElementById("store");
const categorySelect = document.getElementById("category");
const noteInput = document.getElementById("note");
const categoryHint = document.getElementById("category-hint");
const formMessage = document.getElementById("form-message");

// true after the user picks a category themselves
let pickedByHand = false;

// category suggestion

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

// form checks

// show or clear one field's error, return true if there is one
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
    // don't reload the page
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

    // focus the first field with an error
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

    // save the new expense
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

    // store is optional
    let message = "Saved: $" + amount.toFixed(2);
    if (store !== "") {
        message = message + " at " + store;
    }
    message = message + " (" + categorySelect.value + ").";
    formMessage.textContent = message;

    // reset for the next expense
    form.reset();
    dateInput.value = todayString();
    categoryHint.textContent = "";
    pickedByHand = false;
    amountInput.focus();
}

// start
fillCategories();
dateInput.value = todayString();

storeInput.addEventListener("input", suggestFromStore);
categorySelect.addEventListener("change", function () {
    pickedByHand = true;
    categoryHint.textContent = "";
});
form.addEventListener("submit", saveForm);
