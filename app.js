// simple in-memory store — swap localStorage in later if needed
let transactions = JSON.parse(localStorage.getItem('et_transactions') || '[]');

function save() {
  localStorage.setItem('et_transactions', JSON.stringify(transactions));
}

function addTransaction() {
  const desc = document.getElementById('desc').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);
  const type = document.getElementById('type').value;
  const category = document.getElementById('category').value;

  if (!desc) {
    alert('Please enter a description.');
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    alert('Enter a valid amount.');
    return;
  }

  const txn = {
    id: Date.now(),
    desc,
    amount,
    type,
    category,
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  };

  transactions.unshift(txn);
  save();
  renderList();
  updateSummary();

  // clear inputs
  document.getElementById('desc').value = '';
  document.getElementById('amount').value = '';
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  save();
  renderList();
  updateSummary();
}

function renderList() {
  const filter = document.getElementById('filter-type').value;
  const list = document.getElementById('transaction-list');
  const emptyMsg = document.getElementById('empty-msg');

  const filtered = filter === 'all'
    ? transactions
    : transactions.filter(t => t.type === filter);

  list.innerHTML = '';

  if (filtered.length === 0) {
    emptyMsg.style.display = 'block';
    return;
  }

  emptyMsg.style.display = 'none';

  filtered.forEach(txn => {
    const li = document.createElement('li');
    li.className = txn.type;
    li.innerHTML = `
      <div class="txn-left">
        <span class="txn-desc">${txn.desc}</span>
        <span class="txn-meta">${txn.category} &bull; ${txn.date}</span>
      </div>
      <div class="txn-right">
        <span class="txn-amount">${txn.type === 'income' ? '+' : '-'}₹${txn.amount.toFixed(2)}</span>
        <button class="del-btn" title="Delete" onclick="deleteTransaction(${txn.id})">✕</button>
      </div>
    `;
    list.appendChild(li);
  });
}

function updateSummary() {
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;

  document.getElementById('total-income').textContent = `+₹${income.toFixed(2)}`;
  document.getElementById('total-expense').textContent = `-₹${expense.toFixed(2)}`;

  const balEl = document.getElementById('balance');
  balEl.textContent = `₹${balance.toFixed(2)}`;
  balEl.style.color = balance < 0 ? '#f87171' : '#fff';
}

// kick things off on page load
renderList();
updateSummary();
