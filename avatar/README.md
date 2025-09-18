# Virtual Fitting Room Web App

A forward-thinking virtual fitting room web application that allows users to "try on" clothes through interactive overlays. The platform accepts measurement inputs, offers a virtual avatar, and seamlessly browses catalogs by brand, style, or occasion.

## Features

### Frontend Features
- ✅ **Measurement Entry Forms** - Input and validate body measurements for accurate fitting
- ✅ **Virtual Avatar System** - Interactive avatar that adjusts based on user measurements
- ✅ **Catalog Browsing** - Browse and filter clothing items by brand, style, occasion, and size
- ✅ **Outfit Builder** - Assemble and visualize complete outfits on the virtual avatar
- ✅ **Wish List & Cart** - Save favorite items and manage shopping cart
- ✅ **Style Recommendations** - AI-powered style suggestions based on measurements and preferences
- ✅ **Social Sharing** - Share outfit combinations with friends for feedback
- ✅ **Accessibility Options** - High contrast mode, large text, and screen reader support
- ✅ **Mobile Responsive** - Optimized experience across all device sizes

### Backend Features
- ✅ **User Profile Management** - Store user profiles and preferences
- ✅ **Measurement Storage** - Persistent storage of body measurements
- ✅ **Outfit Management** - Save, load, and organize personal outfits
- ✅ **Wish List & Cart API** - Backend support for wish list and shopping cart
- ✅ **Feedback Collection** - Collect and analyze user feedback
- ✅ **Recommendation Engine** - Generate personalized style recommendations
- ✅ **Analytics Dashboard** - Track user engagement and feedback trends

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. **Clone or download the project files**
   ```bash
   # If using git
   git clone <repository-url>
   cd virtual-fitting-room
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` to use the application

### Development Mode
For development with auto-restart:
```bash
npm run dev
```

## Usage

### 1. Enter Your Measurements
- Navigate to the "Measurements" section
- Input your height, weight, chest, waist, hips, and inseam measurements
- The virtual avatar will adjust based on your measurements

### 2. Browse the Catalog
- Use filters to find items by category, brand, occasion, or size
- Click "Try On" to add items to your virtual outfit
- Add items to your wish list or cart for later

### 3. Build Outfits
- Combine different clothing items to create complete outfits
- Save your favorite combinations
- Share outfits with friends for feedback

### 4. Get Recommendations
- View trending fashion items
- Get personalized recommendations based on your measurements and style history
- Explore different fashion categories

### 5. Accessibility Features
- Click the accessibility button to enable:
  - High contrast mode for better visibility
  - Large text for easier reading
  - Screen reader mode for assistive technologies

## API Endpoints

### User Management
- `GET /api/users` - Get all users
- `POST /api/users` - Create or update user profile

### Measurements
- `GET /api/users/:userId/measurements` - Get user measurements
- `POST /api/users/:userId/measurements` - Save user measurements

### Outfits
- `GET /api/users/:userId/outfits` - Get user's saved outfits
- `POST /api/users/:userId/outfits` - Save new outfit
- `PUT /api/users/:userId/outfits/:outfitId` - Update outfit
- `DELETE /api/users/:userId/outfits/:outfitId` - Delete outfit

### Wish List & Cart
- `GET /api/users/:userId/wishlist` - Get user's wish list
- `POST /api/users/:userId/wishlist` - Add item to wish list
- `DELETE /api/users/:userId/wishlist/:itemId` - Remove item from wish list
- `GET /api/users/:userId/cart` - Get user's cart
- `POST /api/users/:userId/cart` - Add item to cart
- `DELETE /api/users/:userId/cart/:itemId` - Remove item from cart

### Analytics & Recommendations
- `GET /api/users/:userId/recommendations` - Get personalized recommendations
- `POST /api/feedback` - Submit user feedback
- `GET /api/analytics/feedback` - Get feedback analytics

## Technology Stack

### Frontend
- **HTML5** - Semantic markup structure
- **CSS3** - Modern styling with Flexbox and Grid
- **JavaScript (ES6+)** - Interactive functionality and API integration
- **Font Awesome** - Icons and visual elements
- **Google Fonts** - Typography (Inter font family)

### Backend
- **Node.js** - Server runtime
- **Express.js** - Web framework
- **CORS** - Cross-origin resource sharing
- **Body Parser** - Request body parsing
- **File System** - Data persistence (JSON files)

## Project Structure

```
virtual-fitting-room/
├── index.html          # Main HTML file
├── styles.css          # CSS styles and responsive design
├── script.js           # Frontend JavaScript functionality
├── server.js           # Backend API server
├── package.json        # Node.js dependencies and scripts
├── README.md           # Project documentation
└── data.json           # Data storage (created automatically)
```

## Customization

### Adding New Clothing Items
Edit the `catalog` array in `script.js` to add new items:

```javascript
{
    id: 7,
    title: "New Item Name",
    brand: "Brand Name",
    category: "tops", // tops, bottoms, dresses, outerwear, accessories
    occasion: "casual", // casual, formal, work, party, sport
    size: "M",
    price: 49.99,
    image: "👔", // Emoji or image URL
    description: "Item description",
    colors: ["red", "blue"],
    sizes: ["S", "M", "L"]
}
```

### Styling Customization
Modify `styles.css` to change colors, fonts, or layout:

```css
:root {
    --primary-color: #667eea;
    --secondary-color: #764ba2;
    --accent-color: #ff6b6b;
}
```

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Future Enhancements

- [ ] 3D avatar rendering with WebGL
- [ ] AI-powered size recommendations
- [ ] Virtual reality support
- [ ] Social features and user profiles
- [ ] Integration with real e-commerce platforms
- [ ] Advanced analytics and insights
- [ ] Multi-language support
- [ ] Advanced accessibility features

## Support

For support or questions, please open an issue in the repository or contact the development team.

---

**Virtual Fitting Room** - Bringing the future of fashion shopping to your screen! 👗✨
