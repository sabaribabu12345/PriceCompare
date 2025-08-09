import os
import logging
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from api_integrations import search_all_stores

# Configure logging for debugging
logging.basicConfig(level=logging.DEBUG)

# Create Flask app
app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET", "dev-secret-key-change-in-production")

# Enable CORS for all routes
CORS(app)

@app.route('/')
def index():
    """Render the main page with search interface."""
    return render_template('index.html')

@app.route('/search')
def search():
    """
    Search endpoint that queries all three stores (Amazon, Walmart, eBay).
    
    Query parameter:
    - q: Product search query
    
    Returns:
    JSON response with aggregated product data from all stores
    """
    try:
        # Get search query from URL parameters
        query = request.args.get('q', '').strip()
        
        if not query:
            return jsonify({
                'error': 'Search query is required',
                'products': []
            }), 400
        
        logging.info(f"Searching for: {query}")
        
        # Call API integrations to get results from all stores
        products = search_all_stores(query)
        
        # Sort products by price (ascending) - convert price string to float for sorting
        def get_price_value(product):
            try:
                # Remove $ and convert to float
                price_str = product['price'].replace('$', '').replace(',', '')
                return float(price_str)
            except (ValueError, AttributeError):
                return float('inf')  # Put invalid prices at the end
        
        products.sort(key=get_price_value)
        
        logging.info(f"Found {len(products)} products")
        
        return jsonify({
            'success': True,
            'products': products,
            'query': query
        })
        
    except Exception as e:
        logging.error(f"Search error: {str(e)}")
        return jsonify({
            'error': f'Search failed: {str(e)}',
            'products': []
        }), 500

@app.route('/health')
def health_check():
    """Health check endpoint for monitoring."""
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
