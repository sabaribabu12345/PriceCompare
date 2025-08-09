# PriceCompare Application

## Overview

PriceCompare is a web-based price comparison tool that aggregates product data from multiple e-commerce platforms (Amazon, Walmart, and eBay) to help users find the best deals. The application features a clean, responsive interface with real-time search capabilities and affiliate tracking integration. Built with Flask as the backend API and vanilla JavaScript for the frontend, it provides a streamlined experience for comparing prices across major online retailers.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Technology Stack**: Vanilla JavaScript, Bootstrap 5 with dark theme, Font Awesome icons
- **Design Pattern**: Single Page Application (SPA) with dynamic content loading
- **UI Framework**: Bootstrap 5 for responsive design and component styling
- **State Management**: Simple global variables for managing search results and sorting state
- **API Communication**: Fetch API for asynchronous requests to backend search endpoint

### Backend Architecture
- **Framework**: Flask web framework with CORS enabled for cross-origin requests
- **API Design**: RESTful endpoint structure with `/search` route for product queries
- **Error Handling**: Comprehensive logging and graceful error responses with fallback to mock data
- **Environment Configuration**: Environment variables for API keys and sensitive configuration
- **Modular Structure**: Separated API integrations into dedicated module for maintainability

### Data Integration Layer
- **API Aggregation**: Centralized function (`search_all_stores`) that orchestrates calls to multiple e-commerce APIs
- **Data Standardization**: Uniform product data structure across different vendor APIs
- **Fallback Strategy**: Mock data implementation when API keys are unavailable for development/testing

### Authentication & Authorization
- **API Authentication**: Environment-based API key management for external service authentication
- **Session Management**: Flask session configuration with configurable secret key
- **Affiliate Tracking**: Integrated affiliate IDs for revenue tracking across all supported platforms

## External Dependencies

### E-commerce APIs
- **Amazon Product Advertising API**: Product search and pricing data with affiliate tracking
- **Walmart API**: Product catalog integration with pricing information
- **eBay API**: Marketplace product data and pricing aggregation

### Frontend Libraries
- **Bootstrap 5**: UI framework with Replit dark theme customization
- **Font Awesome 6.4.0**: Icon library for enhanced user interface elements

### Backend Dependencies
- **Flask**: Core web framework for API development
- **Flask-CORS**: Cross-origin resource sharing support for frontend-backend communication
- **Requests**: HTTP library for external API communications

### Development & Deployment
- **Environment Variables**: Configuration management for API keys and affiliate IDs
- **Logging**: Python logging framework for debugging and monitoring
- **Replit Integration**: Optimized for Replit hosting environment with appropriate configurations