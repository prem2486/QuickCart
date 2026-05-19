let currentView = 'grid';
let currentPage = 1;
const itemsPerPage = 12;

document.addEventListener('DOMContentLoaded', function() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
        window.location.href = 'login.html';
    }
    
    // Get search query from URL
    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.get('q') || '';
    document.getElementById('searchInput').value = query;
    
    loadCategories();
    loadPriceRange();
    performSearch();
    updateCartCount();
});

async function loadCategories() {
    try {
        const response = await fetch('http://localhost:8080/api/products/categories');
        const categories = await response.json();
        
        const container = document.getElementById('categoryFilters');
        container.innerHTML = categories.map(category => `
            <label class="category-checkbox">
                <input type="checkbox" value="${category}" onchange="applyFilters()">
                <span>${category}</span>
            </label>
        `).join('');
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

async function loadPriceRange() {
    try {
        const response = await fetch('http://localhost:8080/api/products/price-range');
        const range = await response.json();
        
        document.getElementById('minPrice').max = range.max;
        document.getElementById('maxPrice').max = range.max;
        document.getElementById('minPrice').value = range.min;
        document.getElementById('maxPrice').value = range.max;
        document.getElementById('minPriceInput').value = range.min;
        document.getElementById('maxPriceInput').value = range.max;
        
        // Add event listeners for price sliders
        setupPriceSliders();
    } catch (error) {
        console.error('Error loading price range:', error);
    }
}

function setupPriceSliders() {
    const minSlider = document.getElementById('minPrice');
    const maxSlider = document.getElementById('maxPrice');
    const minInput = document.getElementById('minPriceInput');
    const maxInput = document.getElementById('maxPriceInput');
    
    function updateMin() {
        if (parseInt(minSlider.value) > parseInt(maxSlider.value)) {
            minSlider.value = maxSlider.value;
        }
        minInput.value = minSlider.value;
        applyFilters();
    }
    
    function updateMax() {
        if (parseInt(maxSlider.value) < parseInt(minSlider.value)) {
            maxSlider.value = minSlider.value;
        }
        maxInput.value = maxSlider.value;
        applyFilters();
    }
    
    minSlider.addEventListener('input', updateMin);
    maxSlider.addEventListener('input', updateMax);
    
    minInput.addEventListener('change', function() {
        minSlider.value = this.value;
        updateMin();
    });
    
    maxInput.addEventListener('change', function() {
        maxSlider.value = this.value;
        updateMax();
    });
}

async function performSearch() {
    const query = document.getElementById('searchInput').value;
    
    // Update URL with search query
    const url = new URL(window.location);
    url.searchParams.set('q', query);
    window.history.pushState({}, '', url);
    
    await applyFilters();
}

async function applyFilters() {
    const query = document.getElementById('searchInput').value;
    
    // Get selected categories
    const selectedCategories = [];
    document.querySelectorAll('#categoryFilters input:checked').forEach(cb => {
        selectedCategories.push(cb.value);
    });
    
    const minPrice = document.getElementById('minPriceInput').value;
    const maxPrice = document.getElementById('maxPriceInput').value;
    const sort = document.getElementById('sortBy').value;
    
    // Build URL with filters
    let url = `http://localhost:8080/api/products/search?q=${encodeURIComponent(query)}`;
    
    if (selectedCategories.length > 0) {
        url += `&category=${encodeURIComponent(selectedCategories[0])}`;
        // Note: For multiple categories, you'd need to modify the backend
    }
    
    if (minPrice) url += `&minPrice=${minPrice}`;
    if (maxPrice) url += `&maxPrice=${maxPrice}`;
    if (sort && sort !== 'relevance') url += `&sort=${sort}`;
    
    try {
        const response = await fetch(url);
        const products = await response.json();
        
        document.getElementById('resultsCount').textContent = 
            `Found ${products.length} product${products.length !== 1 ? 's' : ''}`;
        
        displayResults(products);
    } catch (error) {
        console.error('Error searching products:', error);
    }
}

function displayResults(products) {
    const container = document.getElementById('searchResults');
    
    if (products.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <p>No products found matching your criteria.</p>
                <button class="clear-filters-btn" onclick="clearFilters()">Clear Filters</button>
            </div>
        `;
        return;
    }
    
    // Apply pagination
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedProducts = products.slice(start, end);
    
    if (currentView === 'grid') {
        container.className = 'products-grid';
        container.innerHTML = paginatedProducts.map(product => `
            <div class="product-card" onclick="viewProduct(${product.id})">
                <img src="${product.imageUrl || 'https://via.placeholder.com/250'}" alt="${product.name}">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <div class="product-category">${product.category}</div>
                    <div class="product-price">$${product.price}</div>
                    <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id})">
                        Add to Cart
                    </button>
                </div>
            </div>
        `).join('');
    } else {
        container.className = 'products-list';
        container.innerHTML = paginatedProducts.map(product => `
            <div class="product-card" onclick="viewProduct(${product.id})">
                <img src="${product.imageUrl || 'https://via.placeholder/250'}" alt="${product.name}">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <div class="product-category">Category: ${product.category}</div>
                    <div class="product-description">${product.description.substring(0, 100)}...</div>
                    <div class="product-price">$${product.price}</div>
                </div>
                <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        `).join('');
    }
    
    displayPagination(products.length);
}

function displayPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const container = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let buttons = '';
    for (let i = 1; i <= totalPages; i++) {
        buttons += `<button class="${i === currentPage ? 'active' : ''}" 
                          onclick="goToPage(${i})">${i}</button>`;
    }
    
    container.innerHTML = buttons;
}

function goToPage(page) {
    currentPage = page;
    applyFilters();
}

function setView(view) {
    currentView = view;
    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    applyFilters();
}

function clearFilters() {
    document.querySelectorAll('#categoryFilters input').forEach(cb => cb.checked = false);
    loadPriceRange(); // Reset price range
    document.getElementById('sortBy').value = 'relevance';
    applyFilters();
}

function viewProduct(id) {
    window.location.href = `product-details.html?id=${id}`;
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