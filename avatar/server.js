// Virtual Fitting Room Backend API
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// Data storage (in production, use a real database)
const dataFile = path.join(__dirname, 'data.json');

// Initialize data file if it doesn't exist
if (!fs.existsSync(dataFile)) {
    const initialData = {
        users: [],
        measurements: {},
        outfits: [],
        wishlists: {},
        carts: {},
        feedback: []
    };
    fs.writeFileSync(dataFile, JSON.stringify(initialData, null, 2));
}

// Helper function to read data
function readData() {
    try {
        const data = fs.readFileSync(dataFile, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading data:', error);
        return { users: [], measurements: {}, outfits: [], wishlists: {}, carts: {}, feedback: [] };
    }
}

// Helper function to write data
function writeData(data) {
    try {
        fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing data:', error);
        return false;
    }
}

// Routes

// Get all users
app.get('/api/users', (req, res) => {
    const data = readData();
    res.json(data.users);
});

// Create or update user
app.post('/api/users', (req, res) => {
    const data = readData();
    const { id, name, email, preferences } = req.body;
    
    const existingUserIndex = data.users.findIndex(user => user.id === id);
    
    if (existingUserIndex >= 0) {
        data.users[existingUserIndex] = { id, name, email, preferences, updatedAt: new Date().toISOString() };
    } else {
        data.users.push({ id, name, email, preferences, createdAt: new Date().toISOString() });
    }
    
    if (writeData(data)) {
        res.json({ success: true, message: 'User saved successfully' });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save user' });
    }
});

// Get user measurements
app.get('/api/users/:userId/measurements', (req, res) => {
    const data = readData();
    const measurements = data.measurements[req.params.userId] || {};
    res.json(measurements);
});

// Save user measurements
app.post('/api/users/:userId/measurements', (req, res) => {
    const data = readData();
    const measurements = req.body;
    
    data.measurements[req.params.userId] = {
        ...measurements,
        updatedAt: new Date().toISOString()
    };
    
    if (writeData(data)) {
        res.json({ success: true, message: 'Measurements saved successfully' });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save measurements' });
    }
});

// Get user outfits
app.get('/api/users/:userId/outfits', (req, res) => {
    const data = readData();
    const userOutfits = data.outfits.filter(outfit => outfit.userId === req.params.userId);
    res.json(userOutfits);
});

// Save user outfit
app.post('/api/users/:userId/outfits', (req, res) => {
    const data = readData();
    const outfit = {
        id: Date.now().toString(),
        userId: req.params.userId,
        ...req.body,
        createdAt: new Date().toISOString()
    };
    
    data.outfits.push(outfit);
    
    if (writeData(data)) {
        res.json({ success: true, outfit });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save outfit' });
    }
});

// Update outfit
app.put('/api/users/:userId/outfits/:outfitId', (req, res) => {
    const data = readData();
    const outfitIndex = data.outfits.findIndex(outfit => 
        outfit.id === req.params.outfitId && outfit.userId === req.params.userId
    );
    
    if (outfitIndex >= 0) {
        data.outfits[outfitIndex] = {
            ...data.outfits[outfitIndex],
            ...req.body,
            updatedAt: new Date().toISOString()
        };
        
        if (writeData(data)) {
            res.json({ success: true, outfit: data.outfits[outfitIndex] });
        } else {
            res.status(500).json({ success: false, message: 'Failed to update outfit' });
        }
    } else {
        res.status(404).json({ success: false, message: 'Outfit not found' });
    }
});

// Delete outfit
app.delete('/api/users/:userId/outfits/:outfitId', (req, res) => {
    const data = readData();
    const outfitIndex = data.outfits.findIndex(outfit => 
        outfit.id === req.params.outfitId && outfit.userId === req.params.userId
    );
    
    if (outfitIndex >= 0) {
        data.outfits.splice(outfitIndex, 1);
        
        if (writeData(data)) {
            res.json({ success: true, message: 'Outfit deleted successfully' });
        } else {
            res.status(500).json({ success: false, message: 'Failed to delete outfit' });
        }
    } else {
        res.status(404).json({ success: false, message: 'Outfit not found' });
    }
});

// Get user wishlist
app.get('/api/users/:userId/wishlist', (req, res) => {
    const data = readData();
    const wishlist = data.wishlists[req.params.userId] || [];
    res.json(wishlist);
});

// Add item to wishlist
app.post('/api/users/:userId/wishlist', (req, res) => {
    const data = readData();
    const { itemId } = req.body;
    
    if (!data.wishlists[req.params.userId]) {
        data.wishlists[req.params.userId] = [];
    }
    
    if (!data.wishlists[req.params.userId].includes(itemId)) {
        data.wishlists[req.params.userId].push(itemId);
        
        if (writeData(data)) {
            res.json({ success: true, message: 'Item added to wishlist' });
        } else {
            res.status(500).json({ success: false, message: 'Failed to add to wishlist' });
        }
    } else {
        res.json({ success: true, message: 'Item already in wishlist' });
    }
});

// Remove item from wishlist
app.delete('/api/users/:userId/wishlist/:itemId', (req, res) => {
    const data = readData();
    
    if (data.wishlists[req.params.userId]) {
        data.wishlists[req.params.userId] = data.wishlists[req.params.userId].filter(
            id => id !== req.params.itemId
        );
        
        if (writeData(data)) {
            res.json({ success: true, message: 'Item removed from wishlist' });
        } else {
            res.status(500).json({ success: false, message: 'Failed to remove from wishlist' });
        }
    } else {
        res.status(404).json({ success: false, message: 'Wishlist not found' });
    }
});

// Get user cart
app.get('/api/users/:userId/cart', (req, res) => {
    const data = readData();
    const cart = data.carts[req.params.userId] || [];
    res.json(cart);
});

// Add item to cart
app.post('/api/users/:userId/cart', (req, res) => {
    const data = readData();
    const cartItem = req.body;
    
    if (!data.carts[req.params.userId]) {
        data.carts[req.params.userId] = [];
    }
    
    data.carts[req.params.userId].push({
        ...cartItem,
        addedAt: new Date().toISOString()
    });
    
    if (writeData(data)) {
        res.json({ success: true, message: 'Item added to cart' });
    } else {
        res.status(500).json({ success: false, message: 'Failed to add to cart' });
    }
});

// Remove item from cart
app.delete('/api/users/:userId/cart/:itemId', (req, res) => {
    const data = readData();
    
    if (data.carts[req.params.userId]) {
        data.carts[req.params.userId] = data.carts[req.params.userId].filter(
            item => item.id !== req.params.itemId
        );
        
        if (writeData(data)) {
            res.json({ success: true, message: 'Item removed from cart' });
        } else {
            res.status(500).json({ success: false, message: 'Failed to remove from cart' });
        }
    } else {
        res.status(404).json({ success: false, message: 'Cart not found' });
    }
});

// Submit feedback
app.post('/api/feedback', (req, res) => {
    const data = readData();
    const feedback = {
        id: Date.now().toString(),
        ...req.body,
        createdAt: new Date().toISOString()
    };
    
    data.feedback.push(feedback);
    
    if (writeData(data)) {
        res.json({ success: true, message: 'Feedback submitted successfully' });
    } else {
        res.status(500).json({ success: false, message: 'Failed to submit feedback' });
    }
});

// Get feedback analytics
app.get('/api/analytics/feedback', (req, res) => {
    const data = readData();
    const feedback = data.feedback;
    
    const analytics = {
        total: feedback.length,
        averageRating: feedback.reduce((sum, f) => sum + (f.rating || 0), 0) / feedback.length || 0,
        categories: feedback.reduce((acc, f) => {
            acc[f.category] = (acc[f.category] || 0) + 1;
            return acc;
        }, {}),
        recent: feedback.slice(-10)
    };
    
    res.json(analytics);
});

// Get outfit recommendations
app.get('/api/users/:userId/recommendations', (req, res) => {
    const data = readData();
    const userMeasurements = data.measurements[req.params.userId] || {};
    const userOutfits = data.outfits.filter(outfit => outfit.userId === req.params.userId);
    
    // Simple recommendation logic based on user's past outfits and measurements
    const recommendations = {
        basedOnMeasurements: generateSizeRecommendations(userMeasurements),
        basedOnHistory: generateStyleRecommendations(userOutfits),
        trending: getTrendingItems()
    };
    
    res.json(recommendations);
});

// Helper functions
function generateSizeRecommendations(measurements) {
    // Simple size recommendation logic
    const recommendations = [];
    
    if (measurements.chest && measurements.waist) {
        const chestWaistRatio = measurements.chest / measurements.waist;
        if (chestWaistRatio > 1.1) {
            recommendations.push('Athletic fit shirts and jackets');
        } else if (chestWaistRatio < 0.9) {
            recommendations.push('Slim fit or tailored clothing');
        } else {
            recommendations.push('Regular fit clothing');
        }
    }
    
    return recommendations;
}

function generateStyleRecommendations(outfits) {
    // Analyze user's outfit history for style preferences
    const styleCounts = {};
    outfits.forEach(outfit => {
        outfit.items?.forEach(item => {
            styleCounts[item.category] = (styleCounts[item.category] || 0) + 1;
        });
    });
    
    const topStyles = Object.entries(styleCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([style]) => style);
    
    return topStyles;
}

function getTrendingItems() {
    // Mock trending items
    return [
        'Sustainable fashion pieces',
        'Vintage-inspired accessories',
        'Athleisure wear',
        'Minimalist designs',
        'Bold patterns and colors'
    ];
}

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Virtual Fitting Room API server running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT} to use the app`);
});

module.exports = app;
