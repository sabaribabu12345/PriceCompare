/**
 * PriceCompare Frontend JavaScript
 * Handles search functionality, API communication, and UI updates
 */

// Global variables
let currentResults = [];
let isSortedByPrice = false;

// DOM elements
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const loadingIndicator = document.getElementById('loadingIndicator');
const errorAlert = document.getElementById('errorAlert');
const errorMessage = document.getElementById('errorMessage');
const resultsSection = document.getElementById('resultsSection');
const resultsTitle = document.getElementById('resultsTitle');
const resultsTableBody = document.getElementById('resultsTableBody');
const noResults = document.getElementById('noResults');
const sortByPriceBtn = document.getElementById('sortByPrice');

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Search form submission
    searchForm.addEventListener('submit', handleSearch);
    
    // Sort by price button
    sortByPriceBtn.addEventListener('click', handleSortByPrice);
    
    // Focus search input on page load
    searchInput.focus();
    
    // Handle Enter key in search input
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSearch(e);
        }
    });
});

/**
 * Handle search form submission
 */
async function handleSearch(event) {
    event.preventDefault();
    
    const query = searchInput.value.trim();
    
    if (!query) {
        showError('Please enter a search term');
        return;
    }
    
    // Show loading state
    showLoading();
    hideError();
    hideResults();
    
    try {
        // Make API call to backend
        const response = await fetch(`/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Search failed');
        }
        
        // Store results and display them
        currentResults = data.products || [];
        displayResults(currentResults, query);
        
    } catch (error) {
        console.error('Search error:', error);
        showError(`Search failed: ${error.message}`);
    } finally {
        hideLoading();
    }
}

/**
 * Handle sort by price button click
 */
function handleSortByPrice() {
    if (currentResults.length === 0) return;
    
    // Toggle sort order
    isSortedByPrice = !isSortedByPrice;
    
    // Sort the results
    const sortedResults = [...currentResults].sort((a, b) => {
        const priceA = parsePrice(a.price);
        const priceB = parsePrice(b.price);
        
        return isSortedByPrice ? priceA - priceB : priceB - priceA;
    });
    
    // Update button appearance
    if (isSortedByPrice) {
        sortByPriceBtn.classList.add('btn-sort-active');
        sortByPriceBtn.innerHTML = '<i class="fas fa-sort-amount-up me-1"></i>Price: Low to High';
    } else {
        sortByPriceBtn.classList.remove('btn-sort-active');
        sortByPriceBtn.innerHTML = '<i class="fas fa-sort-amount-down me-1"></i>Price: High to Low';
    }
    
    // Re-render results
    renderResults(sortedResults);
}

/**
 * Parse price string to number for sorting
 */
function parsePrice(priceString) {
    try {
        return parseFloat(priceString.replace(/[$,]/g, ''));
    } catch (error) {
        return 0;
    }
}

/**
 * Display search results
 */
function displayResults(products, query) {
    if (products.length === 0) {
        showNoResults();
        return;
    }
    
    // Update results title
    resultsTitle.textContent = `Found ${products.length} result${products.length !== 1 ? 's' : ''} for "${query}"`;
    
    // Reset sort state
    isSortedByPrice = false;
    sortByPriceBtn.classList.remove('btn-sort-active');
    sortByPriceBtn.innerHTML = '<i class="fas fa-sort-amount-up me-1"></i>Sort by Price';
    
    // Render results
    renderResults(products);
    
    // Show results section
    showResults();
}

/**
 * Render products in the table
 */
function renderResults(products) {
    resultsTableBody.innerHTML = '';
    
    products.forEach((product, index) => {
        const row = createProductRow(product, index);
        resultsTableBody.appendChild(row);
    });
}

/**
 * Create a table row for a product
 */
function createProductRow(product, index) {
    const row = document.createElement('tr');
    row.className = 'result-row';
    row.style.animationDelay = `${index * 0.1}s`;
    
    // Store name with badge styling
    const storeClass = `store-${product.store.toLowerCase()}`;
    const storeBadge = `<span class="store-badge ${storeClass}">${escapeHtml(product.store)}</span>`;
    
    // Rating with stars
    const rating = parseFloat(product.rating);
    const starsHtml = generateStars(rating);
    
    // Truncate long product names and summaries for better display
    const truncatedName = truncateText(product.name, 60);
    const truncatedSummary = truncateText(product.summary, 80);
    
    row.innerHTML = `
        <td>${storeBadge}</td>
        <td>
            <div class="product-name" title="${escapeHtml(product.name)}">
                ${escapeHtml(truncatedName)}
            </div>
        </td>
        <td>
            <span class="price">${escapeHtml(product.price)}</span>
        </td>
        <td>
            <div class="rating" title="${rating} out of 5 stars">
                ${starsHtml}
                <small class="text-muted ms-1">(${product.rating})</small>
            </div>
        </td>
        <td>
            <div class="summary" title="${escapeHtml(product.summary)}">
                ${escapeHtml(truncatedSummary)}
            </div>
        </td>
        <td>
            <a href="${escapeHtml(product.link)}" 
               target="_blank" 
               rel="noopener noreferrer"
               class="btn btn-success btn-buy btn-sm">
                <i class="fas fa-external-link-alt me-1"></i>
                Buy Now
            </a>
        </td>
    `;
    
    return row;
}

/**
 * Generate star rating HTML
 */
function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    let starsHtml = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
        starsHtml += '<i class="fas fa-star"></i>';
    }
    
    // Half star
    if (hasHalfStar) {
        starsHtml += '<i class="fas fa-star-half-alt"></i>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        starsHtml += '<i class="far fa-star"></i>';
    }
    
    return starsHtml;
}

/**
 * Truncate text to specified length
 */
function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Show loading indicator
 */
function showLoading() {
    loadingIndicator.style.display = 'block';
}

/**
 * Hide loading indicator
 */
function hideLoading() {
    loadingIndicator.style.display = 'none';
}

/**
 * Show error message
 */
function showError(message) {
    errorMessage.textContent = message;
    errorAlert.classList.remove('d-none');
    
    // Auto-hide error after 5 seconds
    setTimeout(() => {
        hideError();
    }, 5000);
}

/**
 * Hide error message
 */
function hideError() {
    errorAlert.classList.add('d-none');
}

/**
 * Show results section
 */
function showResults() {
    resultsSection.style.display = 'block';
    noResults.style.display = 'none';
}

/**
 * Hide results section
 */
function hideResults() {
    resultsSection.style.display = 'none';
}

/**
 * Show no results message
 */
function showNoResults() {
    resultsSection.style.display = 'block';
    noResults.style.display = 'block';
}

/**
 * Utility function to get URL parameters
 */
function getUrlParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

// Initialize app with URL parameters if present
document.addEventListener('DOMContentLoaded', function() {
    const queryParam = getUrlParameter('q');
    if (queryParam) {
        searchInput.value = queryParam;
        handleSearch(new Event('submit'));
    }
});
