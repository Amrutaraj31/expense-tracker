
const transactionForm = document.getElementById('transactionForm');
const transactionList = document.getElementById('transactionList');
const totalIncomeElem = document.getElementById('totalIncome');
const totalExpensesElem = document.getElementById('totalExpenses');
const netIncomeElem = document.getElementById('netIncome');
const filterCategory = document.getElementById('filterCategory');
const exportButton = document.getElementById('exportButton');
const importButton = document.getElementById('importButton');
const importFile = document.getElementById('importFile');
const expenseChart = document.getElementById('expenseChart');

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

function updateSummary() {
  let totalIncome = 0;
  let totalExpenses = 0;

  transactions.forEach(transaction => {
    if (transaction.type === 'income') {
      totalIncome += transaction.amount;
    } else if (transaction.type === 'expense') {
      totalExpenses += transaction.amount;
    }
  });

  const netIncome = totalIncome - totalExpenses;

  totalIncomeElem.textContent = totalIncome.toFixed(2);
  totalExpensesElem.textContent = totalExpenses.toFixed(2);
  netIncomeElem.textContent = netIncome.toFixed(2);
}


function renderTransactions() {
  transactionList.innerHTML = '';
  const filteredCategory = filterCategory.value;

  const filteredTransactions = transactions.filter(transaction => 
    filteredCategory === '' || transaction.category === filteredCategory
  );

  filteredTransactions.forEach((transaction, index) => {
    const li = document.createElement('li');
    li.classList.add(transaction.type === 'income' ? 'income' : 'expense');
    
    li.innerHTML = `
      <span>${transaction.date} - ${transaction.description} - ${transaction.category} - $${transaction.amount.toFixed(2)}</span>
      <button onclick="editTransaction(${index})">Edit</button>
      <button onclick="deleteTransaction(${index})">Delete</button>
    `;
    
    transactionList.appendChild(li);
  });
}

function addTransaction(event) {
  event.preventDefault();
  
  const date = document.getElementById('date').value;
  const description = document.getElementById('description').value;
  const amount = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;
  const type = amount >= 0 ? 'income' : 'expense';  // Income if positive, expense if negative

  if (description && category && !isNaN(amount)) {
    const transaction = { date, description, amount, category, type };
    
    transactions.push(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));

    transactionForm.reset();
    
    renderTransactions();
    updateSummary();
  } else {
    alert('Please enter valid data!');
  }
}

function deleteTransaction(index) {
  transactions.splice(index, 1);
  localStorage.setItem('transactions', JSON.stringify(transactions));
  
  renderTransactions();
  updateSummary();
}

function editTransaction(index) {
  const transaction = transactions[index];
  
  document.getElementById('date').value = transaction.date;
  document.getElementById('description').value = transaction.description;
  document.getElementById('amount').value = transaction.amount;
  document.getElementById('category').value = transaction.category;

  deleteTransaction(index);
}

function filterTransactions() {
  renderTransactions();
}

function renderChart() {
  const expenseData = transactions.filter(transaction => transaction.type === 'expense');
  
  const categories = ['Food', 'Transportation', 'Entertainment', 'Other'];
  const categoryTotals = categories.map(category => {
    return expenseData
      .filter(transaction => transaction.category === category)
      .reduce((total, transaction) => total + transaction.amount, 0);
  });

  const ctx = expenseChart.getContext('2d');
  
  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: categories,
      datasets: [{
        label: 'Expense Distribution',
        data: categoryTotals,
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true
    }
  });
}

exportButton.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(transactions, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'transactions.json';
  link.click();
});

importButton.addEventListener('click', () => {
  const file = importFile.files[0];
  if (!file) {
    alert('Please select a file to import.');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(event) {
    const importedTransactions = JSON.parse(event.target.result);
    transactions = importedTransactions;
    localStorage.setItem('transactions', JSON.stringify(transactions));
    renderTransactions();
    updateSummary();
  };
  
  reader.readAsText(file);
});

transactionForm.addEventListener('submit', addTransaction);

renderTransactions();
updateSummary();


function addTransaction(event) {
  event.preventDefault();

  const date = document.getElementById('date').value;
  const description = document.getElementById('description').value;
  const amount = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;
  const type = document.getElementById('type').value; // use selected type

  if (date && description && !isNaN(amount) && category && type) {
    const transaction = { date, description, amount, category, type };

    transactions.push(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));

    transactionForm.reset();
    renderTransactions();
    updateSummary();
  } else {
    alert('Please enter valid data!');
  }
}
