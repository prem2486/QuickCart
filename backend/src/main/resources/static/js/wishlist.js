const userEmail = sessionStorage.getItem('userEmail');

document.addEventListener('DOMContentLoaded', function() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
        window.location.href = 'login.html';
    }
    loadWishlist();
    updateCartCount();
});

async function loadWishlist() {
    try {
        const response = await fetch(`http://localhost:8080/api/wishlist/${userEmail}`);
        const products = await response.json();
        displayWishlist(products);
    } catch (error) {
        console.error('Error loading wishlist:', error);
    }
}

function displayWishlist(products) {
    const container = document.getElementById('wishlistContainer');
    
    if (products.length === 0) {
        container.innerHTML = `
            <div class="empty-wishlist">
                <p>Your wishlist is empty</p>
                <a href="products.html" class="start-shopping">Start Shopping</a>
            </div>
        `;
        return;
    }
    
    container.innerHTML = products.map(product => `
        <div class="wishlist-card">
            <button class="remove-wishlist" onclick="removeFromWishlist(${product.id})" title="Remove from wishlist">✕</button>
            <img src="${product.imageUrl || 'https://via.placeholder.com/280'}" alt="${product.name}">
            <div class="wishlist-info">
                <h3>${product.name}</h3>
                <div class="wishlist-category">${product.category}</div>
                <div class="wishlist-price">$${product.price}</div>
                <div class="wishlist-actions">
                    <button class="add-to-cart-wishlist" onclick="addToCart(${product.id})">
                        Add to Cart
                    </button>
                    <a href="product-details.html?id=${product.id}" class="view-product">View</a>
                </div>
            </div>
        </div>
    `).join('');
}

async function removeFromWishlist(productId) {
    try {
        const response = await fetch(
            `http://localhost:8080/api/wishlist/remove?userEmail=${userEmail}&productId=${productId}`,
            { method: 'DELETE' }
        );
        
        if (response.ok) {
            loadWishlist(); // Reload wishlist
        }
    } catch (error) {
        console.error('Error removing from wishlist:', error);
    }
}

async function addToCart(productId) {
    const quantity = 1;
    
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        const response = await fetch(`http://localhost:8080/api/products/${productId}`);
        const product = await response.json();
        
        cart.push({
            productId: productId,
            name: product.name,
            price: product.price,
            quantity: quantity,
            imageUrl: product.imageUrl
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    alert('✅ Product added to cart!');
    updateCartCount();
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