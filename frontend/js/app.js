// API Configuration - uses relative URLs when no API_BASE_URL is specified
const API_BASE_URL = window.API_BASE_URL || '/api';

// State Management
const state = {
  user: null,
  cart: { items: [] },
  products: [],
  categories: []
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
});

async function initializeApp() {
  // Check for stored user
  const storedUser = localStorage.getItem('user');
  const storedToken = localStorage.getItem('token');
  
  if (storedUser && storedToken) {
    state.user = JSON.parse(storedUser);
    updateAuthUI();
  }
  
  // Initialize components based on page
  const page = window.location.pathname;
  
  if (page === '/' || page === '/index.html') {
    await loadFeaturedProducts();
    await loadCategories();
  } else if (page === '/products.html') {
    await loadProducts();
  } else if (page === '/cart.html') {
    await loadCart();
  }
  
  // Initialize event listeners
  initializeEventListeners();
  updateCartCount();
}

// Event Listeners
function initializeEventListeners() {
  // Mobile menu
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
    });
  }
  
  // Search
  const searchBtn = document.getElementById('searchBtn');
  const searchModal = document.getElementById('searchModal');
  const searchClose = document.getElementById('searchClose');
  const searchInput = document.getElementById('searchInput');
  
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      searchModal.classList.add('active');
      searchInput.focus();
    });
  }
  
  if (searchClose) {
    searchClose.addEventListener('click', () => {
      searchModal.classList.remove('active');
    });
  }
  
  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) {
        searchModal.classList.remove('active');
      }
    });
  }
  
  if (searchInput) {
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        searchProducts(e.target.value);
      }, 300);
    });
  }
  
  // Newsletter form
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showNotification('Thank you for subscribing!', 'success');
      newsletterForm.reset();
    });
  }
}

// API Functions
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    },
    ...options
  };
  
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Request failed');
    }
    
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Product Functions
async function loadFeaturedProducts() {
  const container = document.getElementById('featuredProducts');
  if (!container) return;
  
  try {
    const response = await apiRequest('/products?featured=true&limit=8');
    state.products = response.data.products;
    renderProducts(container, state.products);
  } catch (error) {
    container.innerHTML = '<p class="loading-spinner">Unable to load products. Please try again later.</p>';
  }
}

async function loadProducts() {
  const container = document.getElementById('productsGrid');
  if (!container) return;
  
  const urlParams = new URLSearchParams(window.location.search);
  const category = urlParams.get('category');
  const search = urlParams.get('search');
  
  try {
    let endpoint = '/products?limit=20';
    if (category) endpoint += `&category=${encodeURIComponent(category)}`;
    if (search) endpoint += `&search=${encodeURIComponent(search)}`;
    
    const response = await apiRequest(endpoint);
    state.products = response.data.products;
    renderProducts(container, state.products);
  } catch (error) {
    container.innerHTML = '<p class="loading-spinner">Unable to load products. Please try again later.</p>';
  }
}

async function loadCategories() {
  const container = document.getElementById('categoriesGrid');
  if (!container) return;
  
  try {
    const response = await apiRequest('/products/categories');
    state.categories = response.data.categories;
    renderCategories(container, state.categories);
  } catch (error) {
    console.error('Error loading categories:', error);
  }
}

async function searchProducts(query) {
  const container = document.getElementById('searchResults');
  if (!container || !query.trim()) {
    if (container) container.innerHTML = '';
    return;
  }
  
  try {
    const response = await apiRequest(`/products?search=${encodeURIComponent(query)}&limit=5`);
    renderSearchResults(container, response.data.products);
  } catch (error) {
    container.innerHTML = '<p>Error searching products</p>';
  }
}

// Render Functions
function renderProducts(container, products) {
  if (!products || products.length === 0) {
    container.innerHTML = '<p class="loading-spinner">No products found.</p>';
    return;
  }
  
  container.innerHTML = products.map(product => `
    <div class="product-card" data-id="${product._id}">
      <div class="product-image">
        <img src="${product.imageUrl || 'https://via.placeholder.com/300x240'}" alt="${escapeHtml(product.name)}">
        ${product.featured ? '<span class="product-badge">Featured</span>' : ''}
        <div class="product-actions">
          <button class="product-action-btn" onclick="quickView('${product._id}')" aria-label="Quick view">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          </button>
          <button class="product-action-btn" onclick="addToWishlist('${product._id}')" aria-label="Add to wishlist">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
        </div>
      </div>
      <div class="product-info">
        <p class="product-category">${escapeHtml(product.category)}</p>
        <h3 class="product-name">${escapeHtml(product.name)}</h3>
        <div class="product-rating">
          <div class="stars">${renderStars(product.rating?.average || 0)}</div>
          <span class="rating-count">(${product.rating?.count || 0})</span>
        </div>
        <div class="product-footer">
          <span class="product-price">$${product.price.toFixed(2)}</span>
          <button class="add-to-cart-btn" onclick="addToCart('${product._id}')">Add to Cart</button>
        </div>
      </div>
    </div>
  `).join('');
}

function renderStars(rating) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
  
  let stars = '';
  
  for (let i = 0; i < fullStars; i++) {
    stars += '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';
  }
  
  if (halfStar) {
    stars += '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><defs><linearGradient id="half"><stop offset="50%" stop-color="currentColor"/><stop offset="50%" stop-color="transparent"/></linearGradient></defs><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="url(#half)" stroke="currentColor" stroke-width="1"></polygon></svg>';
  }
  
  for (let i = 0; i < emptyStars; i++) {
    stars += '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';
  }
  
  return stars;
}

function renderCategories(container, categories) {
  const categoryColors = [
    'linear-gradient(135deg, #6366f1, #818cf8)',
    'linear-gradient(135deg, #0ea5e9, #38bdf8)',
    'linear-gradient(135deg, #10b981, #34d399)',
    'linear-gradient(135deg, #f59e0b, #fbbf24)',
    'linear-gradient(135deg, #ef4444, #f87171)',
    'linear-gradient(135deg, #8b5cf6, #a78bfa)'
  ];
  
  container.innerHTML = categories.map((category, index) => `
    <a href="/products.html?category=${encodeURIComponent(category)}" class="category-card" style="background: ${categoryColors[index % categoryColors.length]}">
      <div class="category-content">
        <h3 class="category-name">${escapeHtml(category)}</h3>
        <p class="category-count">Shop Now</p>
      </div>
    </a>
  `).join('');
}

function renderSearchResults(container, products) {
  if (!products || products.length === 0) {
    container.innerHTML = '<p style="padding: 20px; text-align: center; color: var(--text-secondary);">No products found</p>';
    return;
  }
  
  container.innerHTML = products.map(product => `
    <a href="/product.html?id=${product._id}" class="search-result-item" style="display: flex; gap: 12px; padding: 12px; border-bottom: 1px solid var(--border-color);">
      <img src="${product.imageUrl || 'https://via.placeholder.com/60'}" alt="${escapeHtml(product.name)}" style="width: 60px; height: 60px; object-fit: cover; border-radius: var(--radius-sm);">
      <div>
        <p style="font-weight: 500; margin-bottom: 4px;">${escapeHtml(product.name)}</p>
        <p style="color: var(--primary-color); font-weight: 600;">$${product.price.toFixed(2)}</p>
      </div>
    </a>
  `).join('');
}

// Cart Functions
async function loadCart() {
  const container = document.getElementById('cartItems');
  if (!container) return;
  
  // For now, use local storage cart since we may not have authentication
  const localCart = JSON.parse(localStorage.getItem('cart') || '{"items":[]}');
  state.cart = localCart;
  renderCart(container);
}

function renderCart(container) {
  if (!state.cart.items || state.cart.items.length === 0) {
    container.innerHTML = `
      <div class="empty-cart" style="text-align: center; padding: 48px;">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" stroke-width="1.5">
          <circle cx="8" cy="21" r="1"></circle>
          <circle cx="19" cy="21" r="1"></circle>
          <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path>
        </svg>
        <h3 style="margin: 24px 0 8px; color: var(--text-primary);">Your cart is empty</h3>
        <p style="color: var(--text-secondary); margin-bottom: 24px;">Add items to start shopping</p>
        <a href="/products.html" class="btn btn-primary">Browse Products</a>
      </div>
    `;
    updateCartSummary(0);
    return;
  }
  
  let subtotal = 0;
  
  container.innerHTML = state.cart.items.map(item => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;
    
    return `
      <div class="cart-item" style="display: flex; gap: 16px; padding: 20px; border-bottom: 1px solid var(--border-color);">
        <img src="${item.imageUrl || 'https://via.placeholder.com/100'}" alt="${escapeHtml(item.name)}" style="width: 100px; height: 100px; object-fit: cover; border-radius: var(--radius-md);">
        <div style="flex: 1;">
          <h4 style="font-weight: 500; margin-bottom: 8px;">${escapeHtml(item.name)}</h4>
          <p style="color: var(--primary-color); font-weight: 600; margin-bottom: 12px;">$${item.price.toFixed(2)}</p>
          <div style="display: flex; align-items: center; gap: 12px;">
            <button onclick="updateCartQuantity('${item.productId}', ${item.quantity - 1})" class="btn btn-sm btn-outline">-</button>
            <span>${item.quantity}</span>
            <button onclick="updateCartQuantity('${item.productId}', ${item.quantity + 1})" class="btn btn-sm btn-outline">+</button>
            <button onclick="removeFromCart('${item.productId}')" style="margin-left: auto; color: var(--error-color);">Remove</button>
          </div>
        </div>
        <div style="text-align: right;">
          <p style="font-weight: 600; font-size: 18px;">$${itemTotal.toFixed(2)}</p>
        </div>
      </div>
    `;
  }).join('');
  
  updateCartSummary(subtotal);
}

function updateCartSummary(subtotal) {
  const summaryContainer = document.getElementById('cartSummary');
  if (!summaryContainer) return;
  
  const shipping = subtotal > 100 ? 0 : 10;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;
  
  summaryContainer.innerHTML = `
    <div style="padding: 24px; background: var(--bg-secondary); border-radius: var(--radius-lg);">
      <h3 style="margin-bottom: 20px; font-size: 20px;">Order Summary</h3>
      <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
        <span style="color: var(--text-secondary);">Subtotal</span>
        <span>$${subtotal.toFixed(2)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
        <span style="color: var(--text-secondary);">Shipping</span>
        <span>${shipping === 0 ? 'Free' : '$' + shipping.toFixed(2)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
        <span style="color: var(--text-secondary);">Tax (8%)</span>
        <span>$${tax.toFixed(2)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; padding-top: 20px; border-top: 1px solid var(--border-color); font-size: 18px; font-weight: 600;">
        <span>Total</span>
        <span style="color: var(--primary-color);">$${total.toFixed(2)}</span>
      </div>
      <button class="btn btn-primary btn-lg" style="width: 100%; margin-top: 24px;" onclick="checkout()">
        Proceed to Checkout
      </button>
      ${subtotal < 100 ? '<p style="text-align: center; margin-top: 12px; font-size: 13px; color: var(--text-secondary);">Add $' + (100 - subtotal).toFixed(2) + ' more for free shipping</p>' : ''}
    </div>
  `;
}

async function addToCart(productId) {
  // Find product in loaded products or fetch it
  let product = state.products.find(p => p._id === productId);
  
  if (!product) {
    try {
      const response = await apiRequest(`/products/${productId}`);
      product = response.data.product;
    } catch (error) {
      showNotification('Failed to add to cart', 'error');
      return;
    }
  }
  
  // Use local storage for cart
  const cart = JSON.parse(localStorage.getItem('cart') || '{"items":[]}');
  
  const existingItem = cart.items.find(item => item.productId === productId);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.items.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: 1
    });
  }
  
  localStorage.setItem('cart', JSON.stringify(cart));
  state.cart = cart;
  updateCartCount();
  showNotification('Added to cart!', 'success');
}

function updateCartQuantity(productId, quantity) {
  if (quantity < 1) {
    removeFromCart(productId);
    return;
  }
  
  const cart = JSON.parse(localStorage.getItem('cart') || '{"items":[]}');
  const item = cart.items.find(item => item.productId === productId);
  
  if (item) {
    item.quantity = quantity;
    localStorage.setItem('cart', JSON.stringify(cart));
    state.cart = cart;
    updateCartCount();
    
    const container = document.getElementById('cartItems');
    if (container) renderCart(container);
  }
}

function removeFromCart(productId) {
  const cart = JSON.parse(localStorage.getItem('cart') || '{"items":[]}');
  cart.items = cart.items.filter(item => item.productId !== productId);
  localStorage.setItem('cart', JSON.stringify(cart));
  state.cart = cart;
  updateCartCount();
  
  const container = document.getElementById('cartItems');
  if (container) renderCart(container);
  showNotification('Item removed from cart', 'success');
}

function updateCartCount() {
  const countElement = document.getElementById('cartCount');
  if (!countElement) return;
  
  const cart = JSON.parse(localStorage.getItem('cart') || '{"items":[]}');
  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  countElement.textContent = count;
  countElement.style.display = count > 0 ? 'flex' : 'none';
}

function checkout() {
  if (!state.user) {
    showNotification('Please login to checkout', 'error');
    window.location.href = '/login.html?redirect=/checkout.html';
    return;
  }
  window.location.href = '/checkout.html';
}

// Auth Functions
async function login(email, password) {
  try {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    
    state.user = response.data.user;
    localStorage.setItem('user', JSON.stringify(response.data.user));
    localStorage.setItem('token', response.data.token);
    
    updateAuthUI();
    showNotification('Login successful!', 'success');
    
    // Redirect to previous page or home
    const redirect = new URLSearchParams(window.location.search).get('redirect');
    window.location.href = redirect || '/';
  } catch (error) {
    showNotification(error.message || 'Login failed', 'error');
  }
}

async function register(userData) {
  try {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    
    state.user = response.data.user;
    localStorage.setItem('user', JSON.stringify(response.data.user));
    localStorage.setItem('token', response.data.token);
    
    updateAuthUI();
    showNotification('Registration successful!', 'success');
    window.location.href = '/';
  } catch (error) {
    showNotification(error.message || 'Registration failed', 'error');
  }
}

function logout() {
  state.user = null;
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  updateAuthUI();
  showNotification('Logged out successfully', 'success');
  window.location.href = '/';
}

function updateAuthUI() {
  const authBtn = document.getElementById('authBtn');
  if (!authBtn) return;
  
  if (state.user) {
    authBtn.textContent = 'Account';
    authBtn.href = '/account.html';
  } else {
    authBtn.textContent = 'Login';
    authBtn.href = '/login.html';
  }
}

// Quick View (placeholder)
function quickView(productId) {
  showNotification('Quick view coming soon!', 'success');
}

// Wishlist (placeholder)
function addToWishlist(productId) {
  showNotification('Added to wishlist!', 'success');
}

// Utility Functions
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showNotification(message, type = 'success') {
  // Remove existing notification
  const existing = document.querySelector('.notification');
  if (existing) existing.remove();
  
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    padding: 16px 24px;
    background: ${type === 'success' ? '#10b981' : '#ef4444'};
    color: white;
    border-radius: 8px;
    font-weight: 500;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    z-index: 9999;
    animation: slideIn 0.3s ease;
  `;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add animation keyframes
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
`;
document.head.appendChild(style);
