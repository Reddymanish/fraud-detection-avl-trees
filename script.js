class AVLNode {
    constructor(txnId, userId, amount) {
        this.txnId = txnId;
        this.userId = userId;
        this.amount = amount;
        this.height = 1;
        this.left = null;
        this.right = null;
    }
}

// AVL Tree Implementation
class AVLTree {
    constructor() {
        this.root = null;
    }

    // Get height of node
    getHeight(node) {
        return node ? node.height : 0;
    }

    // Get balance factor
    getBalance(node) {
        return node ? this.getHeight(node.left) - this.getHeight(node.right) : 0;
    }

    // Update height of node
    updateHeight(node) {
        if (node) {
            node.height = 1 + Math.max(this.getHeight(node.left), this.getHeight(node.right));
        }
    }

    // Right rotate
    rightRotate(y) {
        const x = y.left;
        const T2 = x.right;

        // Perform rotation
        x.right = y;
        y.left = T2;

        // Update heights
        this.updateHeight(y);
        this.updateHeight(x);

        return x;
    }

    // Left rotate
    leftRotate(x) {
        const y = x.right;
        const T2 = y.left;

        // Perform rotation
        y.left = x;
        x.right = T2;

        // Update heights
        this.updateHeight(x);
        this.updateHeight(y);

        return y;
    }

    // Insert a transaction
    insert(txnId, userId, amount) {
        this.root = this.insertNode(this.root, txnId, userId, amount);
    }

    insertNode(node, txnId, userId, amount) {
        // Standard BST insertion
        if (!node) {
            return new AVLNode(txnId, userId, amount);
        }

        if (txnId < node.txnId) {
            node.left = this.insertNode(node.left, txnId, userId, amount);
        } else if (txnId > node.txnId) {
            node.right = this.insertNode(node.right, txnId, userId, amount);
        } else {
            // Duplicate transaction ID not allowed
            return node;
        }

        // Update height
        this.updateHeight(node);

        // Get balance factor
        const balance = this.getBalance(node);

        // Left Left Case
        if (balance > 1 && txnId < node.left.txnId) {
            return this.rightRotate(node);
        }

        // Right Right Case
        if (balance < -1 && txnId > node.right.txnId) {
            return this.leftRotate(node);
        }

        // Left Right Case
        if (balance > 1 && txnId > node.left.txnId) {
            node.left = this.leftRotate(node.left);
            return this.rightRotate(node);
        }

        // Right Left Case
        if (balance < -1 && txnId < node.right.txnId) {
            node.right = this.rightRotate(node.right);
            return this.leftRotate(node);
        }

        return node;
    }

    // In-order traversal to get sorted transactions
    inOrderTraversal() {
        const result = [];
        this.inOrder(this.root, result);
        return result;
    }

    inOrder(node, result) {
        if (node) {
            this.inOrder(node.left, result);
            result.push({
                txnId: node.txnId,
                userId: node.userId,
                amount: node.amount
            });
            this.inOrder(node.right, result);
        }
    }

    // Clear all data
    clear() {
        this.root = null;
    }
}

// Global variables
let avlTree = new AVLTree();
let fraudThreshold = 1000;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    hideForm();
    showMessage('Application loaded successfully. Use the menu to manage transactions.', 'info');
});

// Show insert transaction form
function showInsertForm() {
    hideForm();
    document.getElementById('insertForm').style.display = 'block';
    document.getElementById('txnId').focus();
}

// Show fraud detection form
function showFraudDetection() {
    hideForm();
    document.getElementById('fraudForm').style.display = 'block';
    document.getElementById('threshold').focus();
}

// Hide all forms
function hideForm() {
    document.getElementById('insertForm').style.display = 'none';
    document.getElementById('fraudForm').style.display = 'none';
}

// Insert a new transaction
function insertTransaction(event) {
    event.preventDefault();
    
    const txnId = document.getElementById('txnId').value.trim();
    const userId = document.getElementById('userId').value.trim();
    const amount = parseFloat(document.getElementById('amount').value);

    // Validation
    if (!txnId || !userId || isNaN(amount) || amount < 0) {
        showMessage('Please fill in all fields with valid data.', 'error');
        return;
    }

    // Check if transaction ID already exists
    const existingTransactions = avlTree.inOrderTraversal();
    if (existingTransactions.some(t => t.txnId === txnId)) {
        showMessage('Transaction ID already exists. Please use a unique ID.', 'error');
        return;
    }

    // Insert into AVL tree
    avlTree.insert(txnId, userId, amount);
    
    // Clear form
    document.getElementById('txnId').value = '';
    document.getElementById('userId').value = '';
    document.getElementById('amount').value = '';
    
    showMessage(`Transaction ${txnId} added successfully!`, 'success');
    hideForm();
    updateVisualization()
}

// Draw AVL tree on canvas
function drawTree() {
    const canvas = document.getElementById('avlCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    function drawNode(node, x, y, levelGap) {
        if (!node) return;

        // Node circle
        const isFraud = node.amount > fraudThreshold;
        ctx.beginPath();
        ctx.arc(x, y, 25, 0, 2 * Math.PI);
        ctx.fillStyle = isFraud ? '#ff6666' : '#66ccff'; // Red for fraud, blue for normal
        ctx.fill();
        ctx.stroke();

        // Node label
        ctx.fillStyle = '#000';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(node.txnId, x, y - 5);
        ctx.fillText(`$${node.amount}`, x, y + 10);

        // Draw children with connecting lines
        if (node.left) {
            ctx.beginPath();
            ctx.moveTo(x, y + 25);
            ctx.lineTo(x - levelGap, y + 80 - 25);
            ctx.stroke();
            drawNode(node.left, x - levelGap, y + 80, levelGap / 1.5);
        }
        if (node.right) {
            ctx.beginPath();
            ctx.moveTo(x, y + 25);
            ctx.lineTo(x + levelGap, y + 80 - 25);
            ctx.stroke();
            drawNode(node.right, x + levelGap, y + 80, levelGap / 1.5);
        }
    }

    drawNode(avlTree.root, canvas.width / 2, 50, 150);
}

// Hook visualization after updates
function updateVisualization() {
    drawTree();
}

// Modify insertTransaction, displayAllTransactions, detectFraud, clearData
// Add updateVisualization() at the end of each


// Display all transactions
function displayAllTransactions() {
    hideForm();
    document.getElementById('fraudAlerts').style.display = 'none';
    
    const transactions = avlTree.inOrderTraversal();
    const resultsDiv = document.getElementById('results');
    
    if (transactions.length === 0) {
        resultsDiv.innerHTML = '<p class="status-message info">No transactions found. Add some transactions first.</p>';
        return;
    }

    let html = '<h4>All Transactions (Sorted by Transaction ID)</h4>';
    html += '<table class="transaction-table">';
    html += '<thead><tr><th>Transaction ID</th><th>User ID</th><th>Amount ($)</th></tr></thead>';
    html += '<tbody>';
    
    transactions.forEach(transaction => {
        html += `<tr>
            <td>${transaction.txnId}</td>
            <td>${transaction.userId}</td>
            <td>$${transaction.amount.toFixed(2)}</td>
        </tr>`;
    });
    
    html += '</tbody></table>';
    html += `<p class="status-message info">Total transactions: ${transactions.length}</p>`;
    
    resultsDiv.innerHTML = html;
    updateVisualization()
}

// Detect fraud based on threshold
function detectFraud(event) {
    event.preventDefault();
    
    const threshold = parseFloat(document.getElementById('threshold').value);
    
    if (isNaN(threshold) || threshold < 0) {
        showMessage('Please enter a valid threshold amount.', 'error');
        return;
    }
    
    fraudThreshold = threshold;
    hideForm();
    
    const transactions = avlTree.inOrderTraversal();
    const fraudulentTransactions = transactions.filter(t => t.amount > threshold);
    
    const resultsDiv = document.getElementById('results');
    const fraudAlertsDiv = document.getElementById('fraudAlerts');
    const fraudResultsDiv = document.getElementById('fraudResults');
    
    if (transactions.length === 0) {
        resultsDiv.innerHTML = '<p class="status-message info">No transactions found. Add some transactions first.</p>';
        fraudAlertsDiv.style.display = 'none';
        return;
    }

    // Display all transactions with fraud highlighting
    let html = `<h4>Fraud Detection Results (Threshold: $${threshold.toFixed(2)})</h4>`;
    html += '<table class="transaction-table">';
    html += '<thead><tr><th>Transaction ID</th><th>User ID</th><th>Amount ($)</th><th>Status</th></tr></thead>';
    html += '<tbody>';
    
    transactions.forEach(transaction => {
        const isFraud = transaction.amount > threshold;
        const rowClass = isFraud ? 'fraud-row' : '';
        const status = isFraud ? 'FRAUD' : 'Normal';
        
        html += `<tr class="${rowClass}">
            <td>${transaction.txnId}</td>
            <td>${transaction.userId}</td>
            <td>$${transaction.amount.toFixed(2)}</td>
            <td>${status}</td>
        </tr>`;
    });
    
    html += '</tbody></table>';
    
    resultsDiv.innerHTML = html;
    
    // Show fraud alerts if any
    if (fraudulentTransactions.length > 0) {
        fraudAlertsDiv.style.display = 'block';
        let alertHtml = `<p><strong>${fraudulentTransactions.length} suspicious transaction${fraudulentTransactions.length !== 1 ? 's' : ''} detected!</strong></p>`;
        alertHtml += '<ul>';
        
        fraudulentTransactions.forEach(transaction => {
            alertHtml += `<li>Transaction ${transaction.txnId}: $${transaction.amount.toFixed(2)} (User: ${transaction.userId})</li>`;
        });
        
        alertHtml += '</ul>';
        fraudResultsDiv.innerHTML = alertHtml;
    } else {
        fraudAlertsDiv.style.display = 'none';
        showMessage('No fraudulent transactions detected!', 'success');
    }
    updateVisualization()
}

// Clear all data
function clearData() {
    if (confirm('Are you sure you want to clear all transaction data? This action cannot be undone.')) {
        avlTree.clear();
        document.getElementById('results').innerHTML = '';
        document.getElementById('fraudAlerts').style.display = 'none';
        hideForm();
        showMessage('All transaction data has been cleared.', 'warning');
    }
    updateVisualization()
}

// Show status message
function showMessage(message, type) {
    const resultsDiv = document.getElementById('results');
    const messageHtml = `<p class="status-message ${type}">${message}</p>`;
    
    if (resultsDiv.innerHTML.trim() === '') {
        resultsDiv.innerHTML = messageHtml;
    } else {
        resultsDiv.innerHTML = messageHtml + resultsDiv.innerHTML;
    }
    
    // Auto-remove success/info messages after 5 seconds
    if (type === 'success' || type === 'info') {
        setTimeout(() => {
            const messages = document.querySelectorAll('.status-message.' + type);
            if (messages.length > 0) {
                messages[0].remove();
            }
        }, 5000);
    }
}