# Zenith Ethelon

A modern, full-stack e-commerce platform built with Node.js/Express for the backend and vanilla HTML/CSS/JavaScript for the frontend.

## Features

- **Product Management**: Browse, search, and filter products by category and price
- **Shopping Cart**: Add, update, and remove items from cart
- **User Authentication**: Secure registration and login with JWT tokens
- **Order Management**: Complete checkout process with order tracking
- **Responsive Design**: Mobile-friendly interface with modern UI

## Project Structure

```
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── models/         # MongoDB schemas
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Auth and validation
│   │   └── server.js       # Express app entry
│   └── tests/              # API tests
│
├── frontend/               # Static frontend
│   ├── css/               # Stylesheets
│   ├── js/                # JavaScript files
│   ├── index.html         # Home page
│   ├── products.html      # Products listing
│   ├── cart.html          # Shopping cart
│   └── login.html         # Authentication
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your configuration:
   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/zenith-ethelon
   JWT_SECRET=your-secret-key
   ```

5. Seed the database (optional):
   ```bash
   node src/utils/seed.js
   ```

6. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup

The frontend is a static website. You can serve it using any static file server:

```bash
# Using Python
cd frontend
python -m http.server 8080

# Using Node.js serve
npx serve frontend

# Or simply open index.html in a browser
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update profile (protected)

### Products
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get product details
- `GET /api/products/categories` - Get product categories
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Cart
- `GET /api/cart` - Get user cart (protected)
- `POST /api/cart` - Add to cart (protected)
- `PUT /api/cart/:productId` - Update cart item (protected)
- `DELETE /api/cart/:productId` - Remove from cart (protected)

### Orders
- `GET /api/orders` - Get user orders (protected)
- `GET /api/orders/:id` - Get order details (protected)
- `POST /api/orders` - Create order (protected)
- `PUT /api/orders/:id/cancel` - Cancel order (protected)

## Testing

Run the test suite:

```bash
cd backend
npm test
```

## Tech Stack

**Backend:**
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

**Frontend:**
- HTML5
- CSS3 (Custom properties, Flexbox, Grid)
- Vanilla JavaScript (ES6+)
- Responsive design

## License

MIT License
