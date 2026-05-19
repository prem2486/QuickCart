// Get product ID from URL
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

// Load product details
async function loadProductDetails() {
    try {
        const response = await fetch(`http://localhost:8080/api/products/${productId}`);
        const product = await response.json();
        
        displayProductDetails(product);
        loadRelatedProducts(product.category, product.id);
        updateCartCount();
    } catch (error) {
        console.error('Error loading product:', error);
    }
}

function displayProductDetails(product) {
    const container = document.getElementById('productDetails');
    document.getElementById('productCategory').textContent = product.category;
    
    const stockStatus = product.stockQuantity > 0 
        ? `<span class="in-stock">In Stock (${product.stockQuantity} available)</span>`
        : '<span class="out-of-stock">Out of Stock</span>';
    
    container.innerHTML = `
        <div class="product-image">
            <img src="${product.imageUrl || 'https://via.placeholder.com/400'}" alt="${product.name}">
        </div>
        <div class="product-info">
            <h2>${product.name}</h2>
            <div class="product-category">Category: ${product.category}</div>
            <div class="product-price">$${product.price}</div>
            <div class="product-description">${product.description}</div>
            <div class="product-stock">${stockStatus}</div>
            <div class="quantity-selector">
                <label for="quantity">Quantity:</label>
                <input type="number" id="quantity" min="1" max="${product.stockQuantity}" value="1" ${product.stockQuantity === 0 ? 'disabled' : ''}>
            </div>
            <button class="add-to-cart-btn" onclick="addToCart(${product.id})" ${product.stockQuantity === 0 ? 'disabled' : ''}>
                Add to Cart
            </button>
        </div>
    `;
}

async function loadRelatedProducts(category, currentProductId) {
    try {
        const response = await fetch(`http://localhost:8080/api/products/category/${category}`);
        const products = await response.json();
        
        const relatedProducts = products.filter(p => p.id !== currentProductId).slice(0, 4);
        displayRelatedProducts(relatedProducts);
    } catch (error) {
        console.error('Error loading related products:', error);
    }
}

function displayRelatedProducts(products) {
    const container = document.getElementById('relatedProducts');
    
    if (products.length === 0) {
        container.innerHTML = '<p>No related products found.</p>';
        return;
    }
    
    container.innerHTML = products.map(product => `
        <div class="product-card" onclick="viewProduct(${product.id})">
            <img src="${product.imageUrl || 'https://via.placeholder.com/200'}" alt="${product.name}">
            <div class="product-info">
                <h4>${product.name}</h4>
                <div class="price">$${product.price}</div>
            </div>
        </div>
    `).join('');
}

function viewProduct(id) {
    window.location.href = `product-details.html?id=${id}`;
}

async function addToCart(productId) {
    const quantity = parseInt(document.getElementById('quantity').value);
    
    // Get existing cart from localStorage
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if product already in cart
    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        // Fetch product details to get price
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
    
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Show success message
    alert('✅ Product added to cart!');
    
    // Update cart count
    updateCartCount();
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = totalItems;
}

// Check authentication
document.addEventListener('DOMContentLoaded', function() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
        window.location.href = 'login.html';
    }
    loadProductDetails();
});

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', function(e) {
    e.preventDefault();
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('userEmail');
    window.location.href = 'login.html';
});

// Load reviews when page loads
async function loadReviews() {
    try {
        const [reviews, summary] = await Promise.all([
            fetch(`http://localhost:8080/api/reviews/product/${productId}`).then(r => r.json()),
            fetch(`http://localhost:8080/api/reviews/product/${productId}/summary`).then(r => r.json())
        ]);
        
        displayRatingSummary(summary);
        displayReviews(reviews);
    } catch (error) {
        console.error('Error loading reviews:', error);
    }
}

function displayRatingSummary(summary) {
    document.getElementById('avgRating').textContent = summary.averageRating.toFixed(1);
    document.getElementById('reviewCount').textContent = `(${summary.reviewCount} reviews)`;
    
    const stars = '★'.repeat(Math.round(summary.averageRating)) + 
                  '☆'.repeat(5 - Math.round(summary.averageRating));
    document.getElementById('avgStars').textContent = stars;
}

function displayReviews(reviews) {
    const container = document.getElementById('reviewsList');
    
    if (reviews.length === 0) {
        container.innerHTML = '<p class="no-reviews">No reviews yet. Be the first to review!</p>';
        return;
    }
    
    container.innerHTML = reviews.map(review => {
        const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
        const date = new Date(review.createdAt).toLocaleDateString();
        
        return `
            <div class="review-card">
                <div class="review-header">
                    <span class="reviewer-name">${review.userName}</span>
                    <span class="review-date">${date}</span>
                </div>
                <div class="review-rating">${stars}</div>
                <div class="review-comment">${review.comment}</div>
            </div>
        `;
    }).join('');
}

function showReviewModal() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
        alert('Please login to write a review');
        window.location.href = 'login.html';
        return;
    }
    document.getElementById('reviewModal').style.display = 'block';
}

function closeReviewModal() {
    document.getElementById('reviewModal').style.display = 'none';
    document.getElementById('reviewForm').reset();
}

async function submitReview(event) {
    event.preventDefault();
    
    const rating = document.querySelector('input[name="rating"]:checked').value;
    const comment = document.getElementById('reviewComment').value;
    const userName = sessionStorage.getItem('userEmail').split('@')[0];
    
    const review = {
        productId: parseInt(productId),
        userEmail: sessionStorage.getItem('userEmail'),
        userName: userName,
        rating: parseInt(rating),
        comment: comment
    };
    
    try {
        const response = await fetch('http://localhost:8080/api/reviews', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(review)
        });
        
        if (response.ok) {
            alert('Review submitted successfully!');
            closeReviewModal();
            loadReviews(); // Reload reviews
        } else {
            const error = await response.text();
            alert('Error: ' + error);
        }
    } catch (error) {
        console.error('Error submitting review:', error);
    }
}

// Call loadReviews in your existing DOMContentLoaded
document.addEventListener('DOMContentLoaded', function() {
    // ... existing code ...
    loadReviews();
});