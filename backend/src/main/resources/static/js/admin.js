// Check admin authentication
document.addEventListener('DOMContentLoaded', function() {
    const isAdminLoggedIn = sessionStorage.getItem('isAdminLoggedIn');
    if (!isAdminLoggedIn) {
        window.location.href = 'admin-login.html';
    }
    loadDashboard();
    loadProducts();
    loadOrders();
    loadCoupons();
});

// Section Navigation
function showSection(section) {
    // Update active nav link
    document.querySelectorAll('.admin-nav a').forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Show selected section
    document.querySelectorAll('.admin-section').forEach(s => {
        s.classList.remove('active');
    });
    document.getElementById(section + 'Section').classList.add('active');
    
    // Load section data
    if (section === 'products') loadProducts();
    if (section === 'orders') loadOrders();
    if (section === 'coupons') loadCoupons();
    if (section === 'dashboard') loadDashboard();
}

// Dashboard Functions
async function loadDashboard() {
    try {
        const products = await fetchData('/api/products');
        const orders = await fetchData('/api/orders');
        const users = await fetchData('/api/users');
        
        document.getElementById('totalProducts').textContent = products.length;
        document.getElementById('totalOrders').textContent = orders.length;
        document.getElementById('totalUsers').textContent = users.length;
        
        const revenue = orders
            .filter(o => o.status === 'DELIVERED')
            .reduce((sum, o) => sum + o.total, 0);
        document.getElementById('totalRevenue').textContent = '$' + revenue.toFixed(2);
        
        displayRecentOrders(orders.slice(0, 5));
        displayLowStockProducts(products.filter(p => p.stockQuantity < 10));
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

function displayRecentOrders(orders) {
    const html = orders.map(order => `
        <div class="summary-item">
            <span>Order #${order.id}</span>
            <span>$${order.total}</span>
        </div>
    `).join('');
    document.getElementById('recentOrders').innerHTML = html || '<p>No recent orders</p>';
}

function displayLowStockProducts(products) {
    const html = products.map(product => `
        <div class="summary-item">
            <span>${product.name}</span>
            <span style="color: #e74c3c;">Stock: ${product.stockQuantity}</span>
        </div>
    `).join('');
    document.getElementById('lowStockProducts').innerHTML = html || '<p>No low stock products</p>';
}

// Products Management
async function loadProducts() {
    try {
        const products = await fetchData('/api/products');
        displayProducts(products);
        populateCategoryFilter(products);
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

function displayProducts(products) {
    const tbody = document.getElementById('productsTableBody');
    tbody.innerHTML = products.map(product => `
        <tr>
            <td>${product.id}</td>
            <td><img src="${product.imageUrl || 'https://via.placeholder.com/50'}" class="product-image"></td>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>$${product.price}</td>
            <td>${product.stockQuantity}</td>
            <td>
                <button class="btn-edit" onclick="editProduct(${product.id})">Edit</button>
                <button class="btn-delete" onclick="deleteProduct(${product.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function populateCategoryFilter(products) {
    const categories = [...new Set(products.map(p => p.category))];
    const select = document.getElementById('categoryFilter');
    select.innerHTML = '<option value="">All Categories</option>' + 
        categories.map(c => `<option value="${c}">${c}</option>`).join('');
}

function searchProducts() {
    const searchTerm = document.getElementById('productSearch').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    
    fetchData('/api/products').then(products => {
        const filtered = products.filter(p => 
            (p.name.toLowerCase().includes(searchTerm) || 
             p.description.toLowerCase().includes(searchTerm)) &&
            (category === '' || p.category === category)
        );
        displayProducts(filtered);
    });
}

function filterProducts() {
    searchProducts();
}

function showAddProductModal() {
    document.getElementById('modalTitle').textContent = 'Add New Product';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productModal').style.display = 'block';
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
}

async function saveProduct(event) {
    event.preventDefault();
    
    const product = {
        id: document.getElementById('productId').value,
        name: document.getElementById('productName').value,
        description: document.getElementById('productDescription').value,
        price: parseFloat(document.getElementById('productPrice').value),
        stockQuantity: parseInt(document.getElementById('productStock').value),
        category: document.getElementById('productCategory').value,
        imageUrl: document.getElementById('productImage').value
    };
    
    try {
        const url = product.id ? `/api/products/admin/${product.id}` : '/api/products/admin';
        const method = product.id ? 'PUT' : 'POST';
        
        const response = await fetch(`http://localhost:8080${url}`, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        
        if (response.ok) {
            alert('Product saved successfully!');
            closeProductModal();
            loadProducts();
        }
    } catch (error) {
        console.error('Error saving product:', error);
    }
}

async function editProduct(id) {
    try {
        const response = await fetch(`http://localhost:8080/api/products/${id}`);
        const product = await response.json();
        
        document.getElementById('modalTitle').textContent = 'Edit Product';
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productStock').value = product.stockQuantity;
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productImage').value = product.imageUrl || '';
        
        document.getElementById('productModal').style.display = 'block';
    } catch (error) {
        console.error('Error loading product:', error);
    }
}

async function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        try {
            await fetch(`http://localhost:8080/api/products/admin/${id}`, {
                method: 'DELETE'
            });
            loadProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
        }
    }
}

// Orders Management
async function loadOrders() {
    try {
        const orders = await fetchData('/api/orders');
        displayOrders(orders);
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

function displayOrders(orders) {
    const tbody = document.getElementById('ordersTableBody');
    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>#${order.id}</td>
            <td>${order.shippingAddress?.fullName || 'N/A'}</td>
            <td>${new Date(order.orderDate).toLocaleDateString()}</td>
            <td>$${order.total}</td>
            <td>
                <span class="status-badge status-${order.status.toLowerCase()}">
                    ${order.status}
                </span>
            </td>
            <td>
                <select onchange="updateOrderStatus(${order.id}, this.value)">
                    <option value="PENDING" ${order.status === 'PENDING' ? 'selected' : ''}>Pending</option>
                    <option value="PROCESSING" ${order.status === 'PROCESSING' ? 'selected' : ''}>Processing</option>
                    <option value="SHIPPED" ${order.status === 'SHIPPED' ? 'selected' : ''}>Shipped</option>
                    <option value="DELIVERED" ${order.status === 'DELIVERED' ? 'selected' : ''}>Delivered</option>
                    <option value="CANCELLED" ${order.status === 'CANCELLED' ? 'selected' : ''}>Cancelled</option>
                </select>
            </td>
        </tr>
    `).join('');
}

function filterOrders() {
    const status = document.getElementById('orderStatusFilter').value;
    fetchData('/api/orders').then(orders => {
        const filtered = status ? orders.filter(o => o.status === status) : orders;
        displayOrders(filtered);
    });
}

async function updateOrderStatus(orderId, status) {
    try {
        await fetch(`http://localhost:8080/api/orders/${orderId}/status?status=${status}`, {
            method: 'PUT'
        });
        loadOrders();
    } catch (error) {
        console.error('Error updating order status:', error);
    }
}

// Coupons Management
async function loadCoupons() {
    try {
        const coupons = await fetchData('/api/coupons');
        displayCoupons(coupons);
    } catch (error) {
        console.error('Error loading coupons:', error);
    }
}

function displayCoupons(coupons) {
    const tbody = document.getElementById('couponsTableBody');
    tbody.innerHTML = coupons.map(coupon => {
        const now = new Date();
        const validFrom = new Date(coupon.validFrom);
        const validTo = new Date(coupon.validTo);
        const isValid = now >= validFrom && now <= validTo;
        
        return `
        <tr>
            <td><strong>${coupon.code}</strong></td>
            <td>${coupon.discountValue}${coupon.discountType === 'PERCENTAGE' ? '%' : '$'}</td>
            <td>${coupon.discountType}</td>
            <td>$${coupon.minPurchase}</td>
            <td>${new Date(coupon.validFrom).toLocaleDateString()}</td>
            <td>${new Date(coupon.validTo).toLocaleDateString()}</td>
            <td>
                <span class="status-badge ${isValid ? 'status-delivered' : 'status-cancelled'}">
                    ${isValid ? 'Active' : 'Expired'}
                </span>
            </td>
            <td>
                <button class="btn-edit" onclick="editCoupon(${coupon.id})">Edit</button>
                <button class="btn-delete" onclick="deleteCoupon(${coupon.id})">Delete</button>
            </td>
        </tr>
    `}).join('');
}

function showAddCouponModal() {
    document.getElementById('couponForm').reset();
    document.getElementById('couponId').value = '';
    
    // Set default dates
    const today = new Date().toISOString().split('T')[0];
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const nextMonthStr = nextMonth.toISOString().split('T')[0];
    
    document.getElementById('validFrom').value = today;
    document.getElementById('validTo').value = nextMonthStr;
    
    document.getElementById('couponModal').style.display = 'block';
}

function closeCouponModal() {
    document.getElementById('couponModal').style.display = 'none';
}

async function saveCoupon(event) {
    event.preventDefault();
    
    const coupon = {
        id: document.getElementById('couponId').value,
        code: document.getElementById('couponCode').value.toUpperCase(),
        discountType: document.getElementById('discountType').value,
        discountValue: parseFloat(document.getElementById('discountValue').value),
        minPurchase: parseFloat(document.getElementById('minPurchase').value),
        validFrom: document.getElementById('validFrom').value,
        validTo: document.getElementById('validTo').value,
        usageLimit: parseInt(document.getElementById('usageLimit').value),
        usedCount: 0
    };
    
    try {
        const url = coupon.id ? `/api/coupons/${coupon.id}` : '/api/coupons';
        const method = coupon.id ? 'PUT' : 'POST';
        
        const response = await fetch(`http://localhost:8080${url}`, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(coupon)
        });
        
        if (response.ok) {
            alert('Coupon saved successfully!');
            closeCouponModal();
            loadCoupons();
        }
    } catch (error) {
        console.error('Error saving coupon:', error);
    }
}

async function editCoupon(id) {
    try {
        const response = await fetch(`http://localhost:8080/api/coupons/${id}`);
        const coupon = await response.json();
        
        document.getElementById('couponId').value = coupon.id;
        document.getElementById('couponCode').value = coupon.code;
        document.getElementById('discountType').value = coupon.discountType;
        document.getElementById('discountValue').value = coupon.discountValue;
        document.getElementById('minPurchase').value = coupon.minPurchase;
        document.getElementById('validFrom').value = coupon.validFrom.split('T')[0];
        document.getElementById('validTo').value = coupon.validTo.split('T')[0];
        document.getElementById('usageLimit').value = coupon.usageLimit;
        
        document.getElementById('couponModal').style.display = 'block';
    } catch (error) {
        console.error('Error loading coupon:', error);
    }
}

async function deleteCoupon(id) {
    if (confirm('Are you sure you want to delete this coupon?')) {
        try {
            await fetch(`http://localhost:8080/api/coupons/${id}`, {
                method: 'DELETE'
            });
            loadCoupons();
        } catch (error) {
            console.error('Error deleting coupon:', error);
        }
    }
}

// Utility Functions
async function fetchData(endpoint) {
    const response = await fetch(`http://localhost:8080${endpoint}`);
    return await response.json();
}

function logout() {
    sessionStorage.removeItem('isAdminLoggedIn');
    window.location.href = 'admin-login.html';
}

// Close modals when clicking outside
window.onclick = function(event) {
    const productModal = document.getElementById('productModal');
    const couponModal = document.getElementById('couponModal');
    
    if (event.target === productModal) {
        productModal.style.display = 'none';
    }
    if (event.target === couponModal) {
        couponModal.style.display = 'none';
    }
}