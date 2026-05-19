const userEmail = sessionStorage.getItem('userEmail');

document.addEventListener('DOMContentLoaded', function() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
        window.location.href = 'login.html';
    }
    loadOrderHistory();
    updateCartCount();
});

async function loadOrderHistory() {
    try {
        const response = await fetch(`http://localhost:8080/api/orders/user/${userEmail}`);
        const orders = await response.json();
        displayOrders(orders);
    } catch (error) {
        console.error('Error loading orders:', error);
        document.getElementById('ordersList').innerHTML = '<p class="error">Error loading orders</p>';
    }
}

function displayOrders(orders) {
    const container = document.getElementById('ordersList');
    
    if (orders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>You haven't placed any orders yet.</p>
                <a href="products.html" class="start-shopping">Start Shopping</a>
            </div>
        `;
        return;
    }
    
    container.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <span class="order-id">Order #${order.id}</span>
                    <span class="order-date">${new Date(order.orderDate).toLocaleDateString()}</span>
                </div>
                <span class="order-status status-${order.status}">${order.status}</span>
            </div>
            
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <img src="${item.imageUrl || 'https://via.placeholder.com/80'}" alt="${item.productName}">
                        <div class="item-details">
                            <h4>${item.productName}</h4>
                            <div class="item-price">$${item.price}</div>
                        </div>
                        <div class="item-quantity">Qty: ${item.quantity}</div>
                        <div class="item-subtotal">$${item.subtotal}</div>
                    </div>
                `).join('')}
            </div>
            
            <div class="order-footer">
                <span class="order-total">Total: $${order.total}</span>
                <button class="view-details-btn" onclick="viewOrderDetails(${order.id})">View Details</button>
            </div>
        </div>
    `).join('');
}

function filterOrders() {
    const filter = document.getElementById('orderFilter').value;
    
    fetch(`http://localhost:8080/api/orders/user/${userEmail}`)
        .then(res => res.json())
        .then(orders => {
            const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);
            displayOrders(filtered);
        });
}

async function viewOrderDetails(orderId) {
    try {
        const response = await fetch(`http://localhost:8080/api/orders/${orderId}`);
        const order = await response.json();
        
        const detailsHtml = `
            <h3>Order #${order.id}</h3>
            <p><strong>Date:</strong> ${new Date(order.orderDate).toLocaleString()}</p>
            <p><strong>Status:</strong> <span class="order-status status-${order.status}">${order.status}</span></p>
            
            <div class="shipping-info">
                <h4>Shipping Address</h4>
                <p>${order.shippingAddress.fullName}</p>
                <p>${order.shippingAddress.address}</p>
                <p>${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}</p>
                <p>Phone: ${order.shippingAddress.phone}</p>
            </div>
            
            <div class="payment-info">
                <h4>Payment Method</h4>
                <p>${order.paymentMethod === 'cash' ? 'Cash on Delivery' : 'Card Payment'}</p>
            </div>
            
            <h4>Order Items</h4>
            ${order.items.map(item => `
                <div style="display: flex; justify-content: space-between; padding: 5px 0;">
                    <span>${item.productName} x ${item.quantity}</span>
                    <span>$${item.subtotal}</span>
                </div>
            `).join('')}
            
            <div class="order-summary">
                <div class="summary-row">
                    <span>Subtotal:</span>
                    <span>$${order.subtotal}</span>
                </div>
                <div class="summary-row">
                    <span>Shipping:</span>
                    <span>$${order.shipping}</span>
                </div>
                <div class="summary-row">
                    <span>Tax:</span>
                    <span>$${order.tax}</span>
                </div>
                <div class="summary-row total">
                    <span>Total:</span>
                    <span>$${order.total}</span>
                </div>
            </div>
            
            <button class="reorder-btn" onclick="reorder(${order.id})">Reorder Items</button>
        `;
        
        document.getElementById('orderDetails').innerHTML = detailsHtml;
        document.getElementById('orderModal').style.display = 'block';
    } catch (error) {
        console.error('Error loading order details:', error);
    }
}

function closeOrderModal() {
    document.getElementById('orderModal').style.display = 'none';
}

async function reorder(orderId) {
    try {
        const response = await fetch(`http://localhost:8080/api/orders/${orderId}`);
        const order = await response.json();
        
        // Add items to cart
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        order.items.forEach(item => {
            const existingItem = cart.find(i => i.productId === item.productId);
            if (existingItem) {
                existingItem.quantity += item.quantity;
            } else {
                cart.push({
                    productId: item.productId,
                    name: item.productName,
                    price: item.price,
                    quantity: item.quantity,
                    imageUrl: item.imageUrl
                });
            }
        });
        
        localStorage.setItem('cart', JSON.stringify(cart));
        alert('Items added to cart!');
        window.location.href = 'cart.html';
    } catch (error) {
        console.error('Error reordering:', error);
    }
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = totalItems;
}

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', function(e) {
    e.preventDefault();
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('userEmail');
    window.location.href = 'login.html';
});