// Virtual Fitting Room App - Main JavaScript File

class VirtualFittingRoom {
    constructor() {
        this.measurements = {};
        this.catalog = [];
        this.savedOutfits = [];
        this.wishlist = [];
        this.cart = [];
        this.currentOutfit = [];
        this.simpleFlow = {
            user: null,
            avatar: { type: null, data: null },
            savedLooks: []
        };
        this.accessibilityOptions = {
            highContrast: false,
            largeText: false,
            screenReader: false
        };
        
        this.init();
    }

    init() {
        this.loadSampleData();
        this.bindEvents();
        this.renderCatalog();
        this.renderTrends();
        this.loadSavedData();
        this.initRpm();
        this.initFlowPages();
    }

    bindEvents() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateToSection(link.getAttribute('href'));
            });
        });

        // Hero actions
        document.getElementById('startFittingBtn').addEventListener('click', () => {
            this.navigateToSection('#measurements');
        });

        document.getElementById('browseCatalogBtn').addEventListener('click', () => {
            this.navigateToSection('#catalog');
        });

        // Measurements
        document.getElementById('saveMeasurementsBtn').addEventListener('click', () => {
            this.saveMeasurements();
        });

        // Catalog filters
        document.getElementById('categoryFilter').addEventListener('change', () => {
            this.filterCatalog();
        });

        document.getElementById('brandFilter').addEventListener('change', () => {
            this.filterCatalog();
        });

        document.getElementById('occasionFilter').addEventListener('change', () => {
            this.filterCatalog();
        });

        document.getElementById('sizeFilter').addEventListener('change', () => {
            this.filterCatalog();
        });

        // Outfit controls
        document.getElementById('saveOutfitBtn').addEventListener('click', () => {
            this.saveOutfit();
        });

        document.getElementById('shareOutfitBtn').addEventListener('click', () => {
            this.shareOutfit();
        });

        document.getElementById('clearOutfitBtn').addEventListener('click', () => {
            this.clearOutfit();
        });

        // Wishlist and cart
        document.getElementById('wishlistBtn').addEventListener('click', () => {
            this.toggleWishlist();
        });

        document.getElementById('cartBtn').addEventListener('click', () => {
            this.toggleCart();
        });

        // Accessibility
        document.getElementById('accessibilityBtn').addEventListener('click', () => {
            this.toggleAccessibilityPanel();
        });

        // Ready Player Me open
        const rpmBtn = document.getElementById('openRpmBtn');
        if (rpmBtn) {
            rpmBtn.addEventListener('click', () => this.openRpm());
        }

        // Camera trial controls
        const camBtn = document.getElementById('toggleCamBtn');
        const snapBtn = document.getElementById('snapshotBtn');
        const resetBtn = document.getElementById('resetViewerBtn');
        if (camBtn) camBtn.addEventListener('click', () => this.toggleCamera());
        if (snapBtn) snapBtn.addEventListener('click', () => this.takeSnapshot());
        if (resetBtn) resetBtn.addEventListener('click', () => this.resetViewer());

        // Accessibility options
        document.getElementById('highContrast').addEventListener('change', (e) => {
            this.toggleAccessibility('highContrast', e.target.checked);
        });

        document.getElementById('largeText').addEventListener('change', (e) => {
            this.toggleAccessibility('largeText', e.target.checked);
        });

        document.getElementById('screenReader').addEventListener('change', (e) => {
            this.toggleAccessibility('screenReader', e.target.checked);
        });

        // Modal
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal();
            }
        });
    }

    // SPA flow
    initFlowPages() {
        // Navigation bindings
        const byId = (id) => document.getElementById(id);
        const show = (id) => this.showPage(id);

        const bind = (id, evt, fn) => { const el = byId(id); if (el) el.addEventListener(evt, fn); };

        bind('btnGetStarted', 'click', () => show('page-login'));
        bind('btnLogin', 'click', () => show('page-choice'));
        bind('btnEnterMeasurements', 'click', () => show('page-measurements'));
        bind('btnUseCamera', 'click', () => show('page-camera'));
        bind('btnCreateAvatarFromMeasurements', 'click', () => this.createAvatarFromMeasurements());
        bind('btnUseUploadedPhoto', 'click', () => this.useUploadedPhoto());
        bind('btnSaveLook', 'click', () => this.saveLook());

        // Back buttons
        document.querySelectorAll('[data-back]').forEach(btn => {
            btn.addEventListener('click', () => window.history.back());
        });

        // Basic outfits list load
        this.loadOutfitsJson();

        // Camera preview
        const input = byId('cameraInput');
        if (input) {
            input.addEventListener('change', (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const url = URL.createObjectURL(file);
                const prev = byId('cameraPreview');
                prev.innerHTML = '';
                const img = document.createElement('img');
                img.src = url;
                prev.appendChild(img);
                this.simpleFlow.avatar = { type: 'photo', data: url };
            });
        }

        // Start at home page (keep original hero too)
        this.showPage('page-home');
    }

    showPage(id) {
        document.querySelectorAll('.app-page').forEach(p => p.classList.remove('active'));
        const el = document.getElementById(id);
        if (el) el.classList.add('active');
    }

    createAvatarFromMeasurements() {
        const getVal = (id) => parseFloat(document.getElementById(id).value);
        const height = getVal('mHeight');
        const chest = getVal('mChest');
        const waist = getVal('mWaist');
        const hips = getVal('mHips');
        if (!height || !chest || !waist || !hips) {
            this.showMessage('Please fill all measurements.', 'error');
            return;
        }

        // Save JSON
        this.simpleFlow.avatar = {
            type: 'measurements',
            data: { height, chest, waist, hips }
        };

        // Draw simple avatar on the outfit stage
        this.renderSimpleAvatar();
        this.showPage('page-outfits');
    }

    useUploadedPhoto() {
        // Ensure avatar is set
        if (this.simpleFlow.avatar?.type !== 'photo') {
            this.showMessage('Please upload a photo first.', 'error');
            return;
        }
        this.renderSimpleAvatar();
        this.showPage('page-outfits');
    }

    renderSimpleAvatar() {
        const stageAvatar = document.getElementById('simpleAvatar');
        stageAvatar.innerHTML = '';
        const overlay = document.getElementById('outfitOverlay');
        overlay.innerHTML = '';

        const av = this.simpleFlow.avatar;
        if (!av) return;

        if (av.type === 'photo') {
            // Use photo inside a rounded frame
            const img = document.createElement('img');
            img.src = av.data;
            img.alt = 'Uploaded avatar';
            img.style.width = '100%';
            img.style.height = '100%';
            img.style.objectFit = 'cover';
            img.style.borderRadius = '60px 60px 30px 30px';
            stageAvatar.appendChild(img);
        } else if (av.type === 'measurements') {
            // Scale simple avatar based on ratios
            const baseH = 280; // px baseline
            const scale = (av.data.height || 170) / 170;
            stageAvatar.style.height = `${baseH * scale}px`;
            stageAvatar.style.width = `${160 * ((av.data.hips || 95) / 95 * 0.5 + (av.data.chest || 90) / 90 * 0.5)}px`;
        }
    }

    async loadOutfitsJson() {
        try {
            const res = await fetch('outfits.json');
            const outfits = await res.json();
            const list = document.getElementById('outfitList');
            list.innerHTML = '';
            outfits.forEach(o => {
                const item = document.createElement('div');
                item.className = 'outfit-item';
                item.innerHTML = `<span class="outfit-swatch" style="background:${o.swatch || 'linear-gradient(135deg,#f093fb,#f5576c)'}"></span><div><div style="font-weight:600;">${o.name}</div><div style="font-size:12px;color:#666;">${o.category}</div></div>`;
                item.addEventListener('click', () => this.applyOutfit(o));
                list.appendChild(item);
            });

            // Size toggle
            const toggle = document.getElementById('sizeToggle');
            if (toggle) toggle.addEventListener('change', () => this.refreshOutfitSize());
        } catch (e) {
            console.warn('Failed to load outfits.json', e);
        }
    }

    applyOutfit(outfit) {
        this.simpleFlow.currentOutfit = outfit;
        const overlay = document.getElementById('outfitOverlay');
        overlay.innerHTML = '';
        const g = document.createElement('div');
        g.className = 'outfit-graphic';
        g.textContent = outfit.icon || '👗';
        overlay.appendChild(g);
        this.refreshOutfitSize();
    }

    refreshOutfitSize() {
        const overlay = document.getElementById('outfitOverlay');
        const bigger = document.getElementById('sizeToggle')?.checked;
        overlay.style.transform = bigger ? 'scale(1.08)' : 'scale(1)';
    }

    saveLook() {
        if (!this.simpleFlow.currentOutfit) {
            this.showMessage('Select an outfit first.', 'error');
            return;
        }
        this.simpleFlow.savedLooks.push({
            when: new Date().toISOString(),
            outfit: this.simpleFlow.currentOutfit,
            avatar: this.simpleFlow.avatar
        });
        this.showMessage('Look saved!', 'success');
        // Persist to localStorage as well
        localStorage.setItem('savedLooksSimple', JSON.stringify(this.simpleFlow.savedLooks));
    }

    // Ready Player Me integration
    initRpm() {
        this.rpm = {
            frame: document.getElementById('rpmFrame'),
            container: document.getElementById('rpmContainer'),
            placeholder: document.getElementById('rpmPlaceholder'),
            viewerUrl: 'https://demo.readyplayer.me/avatar?frameApi',
            currentAvatarUrl: null
        };

        if (!this.rpm.frame) return;

        // Auto-load the creator so it always shows
        try {
            this.rpm.frame.src = this.rpm.viewerUrl;
            this.rpm.frame.hidden = false;
            if (this.rpm.placeholder) this.rpm.placeholder.style.display = 'none';
        } catch (_) {}

        window.addEventListener('message', (event) => {
            const allowed = ['readyplayer.me'];
            if (!allowed.some(host => (event.origin || '').includes(host))) return;

            let data = event.data;
            if (typeof data === 'string') {
                try { data = JSON.parse(data); } catch (_) { /* ignore */ }
            }
            if (!data || data.source !== 'readyplayerme') return;

            if (data.eventName === 'v1.frame.ready') {
                this.rpm.frame.contentWindow.postMessage(JSON.stringify({
                    target: 'readyplayerme',
                    type: 'subscribe',
                    eventName: 'v1.avatar.exported'
                }), '*');
            }

            if (data.eventName === 'v1.avatar.exported') {
                this.rpm.currentAvatarUrl = data.data?.url || null;
                // Keep the creator loaded to avoid 404 from avatar-viewer
                this.rpm.frame.hidden = false;
                if (this.rpm.placeholder) this.rpm.placeholder.style.display = 'none';
            }
        });
    }

    openRpm() {
        if (!this.rpm?.frame) return;
        this.rpm.frame.src = this.rpm.viewerUrl;
        this.rpm.frame.hidden = false;
        if (this.rpm.placeholder) this.rpm.placeholder.style.display = 'none';
    }

    async toggleCamera() {
        try {
            const video = document.getElementById('trialVideo');
            if (!video) return;
            if (!this._camStream) {
                this._camStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
                video.srcObject = this._camStream;
                video.hidden = false;
            } else {
                // Stop
                this._camStream.getTracks().forEach(t => t.stop());
                this._camStream = null;
                video.srcObject = null;
                video.hidden = true;
            }
        } catch (err) {
            this.showMessage('Camera access denied. Please allow camera permissions.', 'error');
        }
    }

    takeSnapshot() {
        const video = document.getElementById('trialVideo');
        if (!video || video.hidden) {
            this.showMessage('Turn on the camera first.', 'info');
            return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = 'avatar-trial.png';
        a.click();
        this.showMessage('Snapshot downloaded.', 'success');
    }

    resetViewer() {
        if (!this.rpm?.frame) return;
        this.rpm.frame.src = '';
        this.rpm.frame.hidden = true;
        if (this.rpm.placeholder) this.rpm.placeholder.style.display = '';
    }

    navigateToSection(sectionId) {
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[href="${sectionId}"]`).classList.add('active');

        // Scroll to section
        const section = document.querySelector(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
    }

    loadSampleData() {
        // Sample catalog data
        this.catalog = [
            {
                id: 1,
                title: "Classic White T-Shirt",
                brand: "Nike",
                category: "tops",
                occasion: "casual",
                size: "M",
                price: 29.99,
                image: "👕",
                description: "Comfortable cotton t-shirt perfect for everyday wear",
                colors: ["white", "black", "navy"],
                sizes: ["S", "M", "L", "XL", "XXL"],
                gender: "boys"
            },
            {
                id: 2,
                title: "Denim Jeans",
                brand: "Levi's",
                category: "bottoms",
                occasion: "casual",
                size: "L",
                price: 79.99,
                image: "👖",
                description: "Classic blue denim jeans with a comfortable fit",
                colors: ["blue", "black", "light blue"],
                sizes: ["S", "M", "L", "XL", "XXL"],
                gender: "boys"
            },
            {
                id: 3,
                title: "Summer Dress",
                brand: "Zara",
                category: "dresses",
                occasion: "party",
                size: "S",
                price: 49.99,
                image: "👗",
                description: "Elegant summer dress perfect for special occasions",
                colors: ["floral", "black", "red"],
                sizes: ["S", "M", "L", "XL", "XXL"],
                gender: "girls"
            },
            {
                id: 4,
                title: "Blazer",
                brand: "H&M",
                category: "outerwear",
                occasion: "work",
                size: "M",
                price: 89.99,
                image: "👔",
                description: "Professional blazer for business meetings",
                colors: ["navy", "black", "gray"],
                sizes: ["S", "M", "L", "XL", "XXL"],
                gender: "boys"
            },
            {
                id: 5,
                title: "Sneakers",
                brand: "Adidas",
                category: "accessories",
                occasion: "sport",
                size: "M",
                price: 99.99,
                image: "👟",
                description: "Comfortable running shoes for active lifestyle",
                colors: ["white", "black", "blue"],
                sizes: ["S", "M", "L", "XL", "XXL"],
                gender: "boys"
            },
            {
                id: 6,
                title: "Hoodie",
                brand: "Uniqlo",
                category: "tops",
                occasion: "casual",
                size: "L",
                price: 39.99,
                image: "🧥",
                description: "Cozy hoodie for relaxed days",
                colors: ["gray", "black", "navy"],
                sizes: ["S", "M", "L", "XL", "XXL"],
                gender: "girls"
            },
            {
                id: 7,
                title: "Floral Party Dress",
                brand: "H&M",
                category: "dresses",
                occasion: "party",
                size: "M",
                price: 59.99,
                image: "👗",
                description: "Playful floral dress for parties",
                colors: ["floral", "pink"],
                sizes: ["S", "M", "L", "XL", "XXL"],
                gender: "girls"
            },
            {
                id: 8,
                title: "Formal Shirt",
                brand: "Zara",
                category: "tops",
                occasion: "formal",
                size: "M",
                price: 45.99,
                image: "👔",
                description: "Crisp formal shirt",
                colors: ["white", "blue"],
                sizes: ["S", "M", "L", "XL", "XXL"],
                gender: "boys"
            }
        ];

        // Sample trend data
        this.trends = [
            {
                title: "Sustainable Fashion",
                description: "Eco-friendly clothing options are trending this season",
                image: "🌱",
                category: "sustainability"
            },
            {
                title: "Vintage Revival",
                description: "90s fashion is making a comeback with modern twists",
                image: "✨",
                category: "vintage"
            },
            {
                title: "Athleisure",
                description: "Comfortable yet stylish workout-to-street wear",
                image: "🏃‍♀️",
                category: "athleisure"
            }
        ];
    }

    saveMeasurements() {
        const measurementInputs = ['height', 'weight', 'chest', 'waist', 'hips', 'inseam'];
        const measurements = {};
        let isValid = true;

        measurementInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            const value = parseFloat(input.value);
            
            if (value && value > 0) {
                measurements[inputId] = value;
            } else {
                isValid = false;
                input.style.borderColor = '#ff4757';
            }
        });

        if (isValid) {
            this.measurements = measurements;
            this.updateAvatar();
            this.showMessage('Measurements saved successfully!', 'success');
            
            // Reset border colors
            measurementInputs.forEach(inputId => {
                document.getElementById(inputId).style.borderColor = '#e1e5e9';
            });
        } else {
            this.showMessage('Please fill in all measurement fields with valid numbers.', 'error');
        }
    }

    updateAvatar() {
        // Update avatar based on measurements
        const avatar = document.getElementById('virtualAvatar');
        const outfitAvatar = document.getElementById('outfitAvatar');

        const baseHeight = 170; // cm
        const baseAvatarHeight = 300; // px
        const baseAvatarWidth = 200; // px

        const height = this.measurements.height || baseHeight;
        const chest = this.measurements.chest || 90;
        const waist = this.measurements.waist || 75;
        const hips = this.measurements.hips || 95;

        const heightRatio = height / baseHeight;
        const newHeight = baseAvatarHeight * heightRatio;
        const newWidth = baseAvatarWidth * (hips / 95 * 0.5 + chest / 90 * 0.5);
        avatar.style.height = `${newHeight}px`;
        outfitAvatar.style.height = `${newHeight}px`;
        avatar.style.width = `${newWidth}px`;
        outfitAvatar.style.width = `${newWidth}px`;

        // Proportion calculations (simple linear scaling around baseline)
        const chestRatio = chest / 90;  // baseline 90cm
        const waistRatio = waist / 75;  // baseline 75cm
        const hipsRatio = hips / 95;    // baseline 95cm

        // Helper to set widths on both avatars
        const setSegmentWidth = (selector, basePercent) => {
            const seg1 = avatar.querySelector(selector);
            const seg2 = outfitAvatar.querySelector(selector);
            if (!seg1 || !seg2) return;
            seg1.style.width = basePercent;
            seg2.style.width = basePercent;
        };

        // Compute percent widths with clamping
        const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

        const torsoWidth = clamp(60 * chestRatio, 40, 85); // %
        const waistWidth = clamp(50 * waistRatio, 35, 75);
        const hipsWidth = clamp(70 * hipsRatio, 45, 95);
        const legsWidth = clamp((waistWidth + hipsWidth) / 2 * 0.8, 30, 70);

        setSegmentWidth('.body-torso', torsoWidth + '%');
        setSegmentWidth('.body-waist', waistWidth + '%');
        setSegmentWidth('.body-hips', hipsWidth + '%');
        setSegmentWidth('.body-legs', legsWidth + '%');

        // Persist immediately so reloads keep the avatar shape
        this.saveData();
    }

    // Generate a social-media-style face using DiceBear and inject into avatar
    updateAvatarFace() {
        const seed = `${Math.round(this.measurements.height || 170)}-${Math.round(this.measurements.chest || 90)}-${Math.round(this.measurements.waist || 75)}-${Math.round(this.measurements.hips || 95)}`;
        const style = 'adventurer'; // playful cartoon style
        const url = `https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(seed)}&backgroundType=gradientLinear&skinColor=variant01&mouth=smile01&eyebrows=variant04&eyes=variant10`;

        const virtualFace = document.getElementById('virtualAvatarFace');
        const outfitFace = document.getElementById('outfitAvatarFace');
        if (!virtualFace || !outfitFace) return;

        // Fetch SVG once, reuse
        fetch(url)
            .then(r => r.text())
            .then(svg => {
                virtualFace.innerHTML = svg;
                outfitFace.innerHTML = svg;
            })
            .catch(() => {
                // Fallback simple face
                const fallback = '<div style="width:80px;height:80px;border-radius:50%;background:#ffd1a6;border:3px solid #333;display:flex;align-items:center;justify-content:center;font-size:32px;">🙂</div>';
                virtualFace.innerHTML = fallback;
                outfitFace.innerHTML = fallback;
            });
    }

    renderCatalog() {
        const catalogGrid = document.getElementById('catalogGrid');
        catalogGrid.innerHTML = '';

        this.catalog.forEach(item => {
            const itemElement = this.createCatalogItem(item);
            catalogGrid.appendChild(itemElement);
        });
    }

    createCatalogItem(item) {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'catalog-item';
        itemDiv.innerHTML = `
            <div class="item-image">${item.image}</div>
            <div class="item-details">
                <h3 class="item-title">${item.title}</h3>
                <p class="item-brand">${item.brand}</p>
                <p class="item-price">$${item.price}</p>
                <div class="item-actions">
                    <button class="btn btn-primary btn-small" onclick="app.tryOnItem(${item.id})">
                        <i class="fas fa-magic"></i>
                        Try On
                    </button>
                    <button class="btn btn-secondary btn-small" onclick="app.addToWishlist(${item.id})">
                        <i class="fas fa-heart"></i>
                    </button>
                    <button class="btn btn-outline btn-small" onclick="app.addToCart(${item.id})">
                        <i class="fas fa-shopping-cart"></i>
                    </button>
                </div>
            </div>
        `;
        return itemDiv;
    }

    tryOnItem(itemId) {
        const item = this.catalog.find(i => i.id === itemId);
        if (!item) return;

        // Add item to current outfit
        this.currentOutfit.push(item);
        this.updateOutfitDisplay();
        this.showMessage(`${item.title} added to outfit!`, 'success');
    }

    updateOutfitDisplay() {
        const outfitClothes = document.getElementById('outfitClothes');
        const avatarClothes = document.getElementById('avatarClothes');
        
        // Clear existing clothes
        outfitClothes.innerHTML = '';
        avatarClothes.innerHTML = '';

        // Add current outfit items with simple layering rules by category
        const categoryToZ = { tops: 20, dresses: 20, outerwear: 25, bottoms: 15, accessories: 30 };

        this.currentOutfit.forEach(item => {
            const clothesElement = document.createElement('div');
            clothesElement.className = 'clothing-item';
            clothesElement.innerHTML = item.image;
            clothesElement.style.position = 'absolute';
            clothesElement.style.left = '0';
            clothesElement.style.width = '100%';
            clothesElement.style.display = 'flex';
            clothesElement.style.alignItems = 'center';
            clothesElement.style.justifyContent = 'center';
            clothesElement.style.fontSize = '2rem';
            clothesElement.style.zIndex = String(categoryToZ[item.category] || 10);

            // Vertical placement based on category
            if (item.category === 'tops' || item.category === 'outerwear') {
                clothesElement.style.top = '8%';
                clothesElement.style.height = '40%';
            } else if (item.category === 'bottoms') {
                clothesElement.style.top = '55%';
                clothesElement.style.height = '35%';
            } else if (item.category === 'dresses') {
                clothesElement.style.top = '20%';
                clothesElement.style.height = '70%';
            } else {
                clothesElement.style.top = '0';
                clothesElement.style.height = '100%';
            }

            outfitClothes.appendChild(clothesElement.cloneNode(true));
            avatarClothes.appendChild(clothesElement.cloneNode(true));
        });
    }

    addToWishlist(itemId) {
        const item = this.catalog.find(i => i.id === itemId);
        if (!item) return;

        if (!this.wishlist.find(i => i.id === itemId)) {
            this.wishlist.push(item);
            this.updateWishlistCount();
            this.showMessage(`${item.title} added to wishlist!`, 'success');
        } else {
            this.showMessage(`${item.title} is already in your wishlist!`, 'info');
        }
    }

    addToCart(itemId) {
        const item = this.catalog.find(i => i.id === itemId);
        if (!item) return;

        this.cart.push(item);
        this.updateCartCount();
        this.showMessage(`${item.title} added to cart!`, 'success');
    }

    updateWishlistCount() {
        document.getElementById('wishlistCount').textContent = this.wishlist.length;
    }

    updateCartCount() {
        document.getElementById('cartCount').textContent = this.cart.length;
    }

    saveOutfit() {
        if (this.currentOutfit.length === 0) {
            this.showMessage('Please add some items to your outfit first!', 'error');
            return;
        }

        const outfitName = prompt('Enter a name for this outfit:');
        if (!outfitName) return;

        const outfit = {
            id: Date.now(),
            name: outfitName,
            items: [...this.currentOutfit],
            createdAt: new Date().toISOString()
        };

        this.savedOutfits.push(outfit);
        this.renderSavedOutfits();
        this.showMessage('Outfit saved successfully!', 'success');
    }

    renderSavedOutfits() {
        const outfitsGrid = document.getElementById('outfitsGrid');
        outfitsGrid.innerHTML = '';

        this.savedOutfits.forEach(outfit => {
            const outfitCard = document.createElement('div');
            outfitCard.className = 'outfit-card';
            outfitCard.innerHTML = `
                <h4>${outfit.name}</h4>
                <div class="outfit-preview">
                    ${outfit.items.map(item => item.image).join(' ')}
                </div>
                <div class="outfit-actions">
                    <button class="btn btn-primary btn-small" onclick="app.loadOutfit(${outfit.id})">
                        Load
                    </button>
                    <button class="btn btn-outline btn-small" onclick="app.deleteOutfit(${outfit.id})">
                        Delete
                    </button>
                </div>
            `;
            outfitsGrid.appendChild(outfitCard);
        });
    }

    loadOutfit(outfitId) {
        const outfit = this.savedOutfits.find(o => o.id === outfitId);
        if (!outfit) return;

        this.currentOutfit = [...outfit.items];
        this.updateOutfitDisplay();
        this.showMessage(`Loaded outfit: ${outfit.name}`, 'success');
    }

    deleteOutfit(outfitId) {
        if (confirm('Are you sure you want to delete this outfit?')) {
            this.savedOutfits = this.savedOutfits.filter(o => o.id !== outfitId);
            this.renderSavedOutfits();
            this.showMessage('Outfit deleted successfully!', 'success');
        }
    }

    shareOutfit() {
        if (this.currentOutfit.length === 0) {
            this.showMessage('Please add some items to your outfit first!', 'error');
            return;
        }

        const outfitText = `Check out my virtual outfit: ${this.currentOutfit.map(item => item.title).join(', ')}`;
        
        if (navigator.share) {
            navigator.share({
                title: 'My Virtual Outfit',
                text: outfitText,
                url: window.location.href
            });
        } else {
            // Fallback to clipboard
            navigator.clipboard.writeText(outfitText).then(() => {
                this.showMessage('Outfit details copied to clipboard!', 'success');
            });
        }
    }

    clearOutfit() {
        if (this.currentOutfit.length === 0) {
            this.showMessage('Your outfit is already empty!', 'info');
            return;
        }

        if (confirm('Are you sure you want to clear your current outfit?')) {
            this.currentOutfit = [];
            this.updateOutfitDisplay();
            this.showMessage('Outfit cleared!', 'success');
        }
    }

    filterCatalog() {
        const category = document.getElementById('categoryFilter').value;
        const brand = document.getElementById('brandFilter').value;
        const occasion = document.getElementById('occasionFilter').value;
        const size = document.getElementById('sizeFilter').value;

        let filteredCatalog = this.catalog;

        if (category !== 'all') {
            filteredCatalog = filteredCatalog.filter(item => item.category === category);
        }

        if (brand !== 'all') {
            filteredCatalog = filteredCatalog.filter(item => item.brand.toLowerCase() === brand);
        }

        if (occasion !== 'all') {
            filteredCatalog = filteredCatalog.filter(item => item.occasion === occasion);
        }

        if (size !== 'all') {
            filteredCatalog = filteredCatalog.filter(item => item.size === size);
        }

        this.renderFilteredCatalog(filteredCatalog);
    }

    renderFilteredCatalog(filteredCatalog) {
        const catalogGrid = document.getElementById('catalogGrid');
        catalogGrid.innerHTML = '';

        if (filteredCatalog.length === 0) {
            catalogGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 2rem;">No items found matching your criteria.</p>';
            return;
        }

        filteredCatalog.forEach(item => {
            const itemElement = this.createCatalogItem(item);
            catalogGrid.appendChild(itemElement);
        });
    }

    renderTrends() {
        const trendCards = document.getElementById('trendCards');
        trendCards.innerHTML = '';

        this.trends.forEach(trend => {
            const trendCard = document.createElement('div');
            trendCard.className = 'trend-card';
            trendCard.innerHTML = `
                <div style="font-size: 3rem; margin-bottom: 1rem;">${trend.image}</div>
                <h3>${trend.title}</h3>
                <p>${trend.description}</p>
                <button class="btn btn-primary" onclick="app.exploreTrend('${trend.category}')">
                    Explore Trend
                </button>
            `;
            trendCards.appendChild(trendCard);
        });
    }

    exploreTrend(category) {
        // Filter catalog by trend category
        const trendItems = this.catalog.filter(item => {
            // Simple category mapping for demo
            if (category === 'sustainability') return item.brand === 'Uniqlo';
            if (category === 'vintage') return item.category === 'dresses';
            if (category === 'athleisure') return item.category === 'tops' || item.category === 'accessories';
            return false;
        });

        this.renderFilteredCatalog(trendItems);
        this.navigateToSection('#catalog');
    }

    toggleWishlist() {
        // In a real app, this would open a wishlist modal/sidebar
        this.showMessage(`You have ${this.wishlist.length} items in your wishlist!`, 'info');
    }

    toggleCart() {
        // In a real app, this would open a cart modal/sidebar
        this.showMessage(`You have ${this.cart.length} items in your cart!`, 'info');
    }

    toggleAccessibilityPanel() {
        const panel = document.getElementById('accessibilityPanel');
        panel.classList.toggle('open');
    }

    toggleAccessibility(option, enabled) {
        this.accessibilityOptions[option] = enabled;
        
        if (option === 'highContrast') {
            document.body.classList.toggle('high-contrast', enabled);
        } else if (option === 'largeText') {
            document.body.classList.toggle('large-text', enabled);
        } else if (option === 'screenReader') {
            // Add screen reader specific features
            const elements = document.querySelectorAll('[data-sr-text]');
            elements.forEach(el => {
                el.classList.toggle('sr-only', !enabled);
            });
        }
    }

    closeModal() {
        document.getElementById('itemModal').style.display = 'none';
    }

    showMessage(text, type = 'info') {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());

        // Create new message
        const message = document.createElement('div');
        message.className = `message ${type}`;
        message.textContent = text;
        
        // Add to top of main content
        const mainContent = document.querySelector('.main-content');
        mainContent.insertBefore(message, mainContent.firstChild);

        // Auto remove after 3 seconds
        setTimeout(() => {
            message.remove();
        }, 3000);
    }

    loadSavedData() {
        // Load saved data from localStorage
        const savedMeasurements = localStorage.getItem('virtualFittingMeasurements');
        if (savedMeasurements) {
            this.measurements = JSON.parse(savedMeasurements);
            this.populateMeasurementsForm();
        }

        const savedOutfits = localStorage.getItem('virtualFittingOutfits');
        if (savedOutfits) {
            this.savedOutfits = JSON.parse(savedOutfits);
            this.renderSavedOutfits();
        }

        const savedWishlist = localStorage.getItem('virtualFittingWishlist');
        if (savedWishlist) {
            this.wishlist = JSON.parse(savedWishlist);
            this.updateWishlistCount();
        }

        const savedCart = localStorage.getItem('virtualFittingCart');
        if (savedCart) {
            this.cart = JSON.parse(savedCart);
            this.updateCartCount();
        }
    }

    populateMeasurementsForm() {
        Object.keys(this.measurements).forEach(key => {
            const input = document.getElementById(key);
            if (input) {
                input.value = this.measurements[key];
            }
        });
        this.updateAvatar();
    }

    saveData() {
        // Save data to localStorage
        localStorage.setItem('virtualFittingMeasurements', JSON.stringify(this.measurements));
        localStorage.setItem('virtualFittingOutfits', JSON.stringify(this.savedOutfits));
        localStorage.setItem('virtualFittingWishlist', JSON.stringify(this.wishlist));
        localStorage.setItem('virtualFittingCart', JSON.stringify(this.cart));
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new VirtualFittingRoom();
    // Hide splash after animations complete
    const splash = document.getElementById('splash');
    if (splash) {
        setTimeout(() => splash.remove(), 1600);
    }
    
    // Save data periodically
    setInterval(() => {
        window.app.saveData();
    }, 30000); // Save every 30 seconds
});

// Add some sample saved outfits on first load
if (!localStorage.getItem('virtualFittingOutfits')) {
    setTimeout(() => {
        const sampleOutfit = {
            id: 1,
            name: "Casual Friday",
            items: [
                { id: 1, title: "Classic White T-Shirt", brand: "Nike", image: "👕" },
                { id: 2, title: "Denim Jeans", brand: "Levi's", image: "👖" }
            ],
            createdAt: new Date().toISOString()
        };
        
        if (window.app) {
            window.app.savedOutfits.push(sampleOutfit);
            window.app.renderSavedOutfits();
        }
    }, 1000);
}
