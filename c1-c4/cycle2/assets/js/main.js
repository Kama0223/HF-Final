/**
 * Indigenous Art Atlas - Main Application Logic (no auth/redirects here)
 * Core UI utilities, data helpers, and page interactions.
 */

// Global application state (UI data only — NOT auth)
window.IndigenousArtAtlas = {
  currentUser: null, // unused for auth; left for legacy compatibility
  artworks: [],
  users: [],
  categories: {
    artTypes: [
      { id: 'cave-art', name: 'Cave Art', description: 'Ancient cave paintings and engravings' },
      { id: 'rock-art', name: 'Rock Art', description: 'Petroglyphs and pictographs on rock surfaces' },
      { id: 'mural', name: 'Mural', description: 'Wall paintings and large-scale artworks' },
      { id: 'sculpture', name: 'Sculpture', description: 'Three-dimensional carved or molded artworks' },
      { id: 'textile', name: 'Textile', description: 'Woven fabrics, clothing, and fiber arts' },
      { id: 'pottery', name: 'Pottery', description: 'Ceramic vessels and decorative objects' },
      { id: 'carving', name: 'Carving', description: 'Carved wood, bone, and stone objects' },
      { id: 'painting', name: 'Painting', description: 'Traditional and contemporary paintings' },
      { id: 'installation', name: 'Installation', description: 'Large-scale contemporary art installations' },
      { id: 'other', name: 'Other', description: 'Other forms of indigenous art' }
    ],
    artPeriods: [
      { id: 'ancient', name: 'Ancient', description: 'Pre-1500 CE' },
      { id: 'historical', name: 'Historical', description: '1500-1900 CE' },
      { id: 'modern', name: 'Modern', description: '1900-1980 CE' },
      { id: 'contemporary', name: 'Contemporary', description: '1980-Present' }
    ],
    regions: [
      { id: 'australia', name: 'Australia' },
      { id: 'north-america', name: 'North America' },
      { id: 'south-america', name: 'South America' },
      { id: 'africa', name: 'Africa' },
      { id: 'asia', name: 'Asia' },
      { id: 'europe', name: 'Europe' }
    ]
  },
  currentPage: 'home',
  isLoading: false
};

/* -------------------- API helpers (home page uses these) -------------------- */
const API_BASE = '/src/api';

async function getJSON(url, opts = {}) {
  const r = await fetch(url, { credentials: 'same-origin', ...opts });
  let data = null; try { data = await r.json(); } catch {}
  return { ok: r.ok && data && data.ok !== false, data };
}

function formatThumb(url) {
  if (!url) {
    // SVG fallback
    return 'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="295">
         <rect width="400" height="295" fill="#f3f2e8"/>
         <text x="200" y="150" text-anchor="middle" fill="#7a7a6a"
               font-family="Arial" font-size="14">No Image</text>
       </svg>`
    );
  }
  // If backend returned relative like "uploads/42/img.jpg", serve as /src/uploads/42/img.jpg
  if (!/^https?:\/\//i.test(url) && !url.startsWith('/')) {
    return `/src/${url}`;
  }
  return url;
}

/* -------------------- Utilities -------------------- */
const Utils = {
  generateId: () => Date.now().toString(36) + Math.random().toString(36).slice(2),

  formatDate: (date) => {
    if (!date) return 'Unknown';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  },

  timeAgo: (date) => {
    if (!date) return 'Unknown';
    const now = new Date();
    const past = new Date(date);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 30) return `${diffDays} days ago`;
    return Utils.formatDate(date);
  },

  truncateText: (text, maxLength = 100) => (!text || text.length <= maxLength) ? text : text.slice(0, maxLength) + '...',

  isValidEmail: (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),

  validatePassword: (password) => {
    const errors = [];
    if (password.length < 8) errors.push('Password must be at least 8 characters long');
    if (!/[A-Z]/.test(password)) errors.push('Password must contain at least one uppercase letter');
    if (!/[a-z]/.test(password)) errors.push('Password must contain at least one lowercase letter');
    if (!/[0-9]/.test(password)) errors.push('Password must contain at least one number');
    return errors;
  },

  showNotification: (message, type = 'info', duration = 5000) => {
    const n = document.createElement('div');
    n.className = `notification ${type}`;
    n.innerHTML = `
      <div class="notification-content">
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
        <span>${message}</span>
        <button class="notification-close" onclick="this.closest('.notification').remove()">
          <i class="fas fa-times"></i>
        </button>
      </div>`;
    document.body.appendChild(n);
    setTimeout(() => n.classList.add('show'), 50);
    setTimeout(() => { n.classList.remove('show'); setTimeout(() => n.remove(), 300); }, duration);
  },

  setLoading: (isLoading, element = null) => {
    window.IndigenousArtAtlas.isLoading = isLoading;
    if (element) {
      element.classList.toggle('loading', isLoading);
      const t = element.querySelector('.btn-text');
      const l = element.querySelector('.btn-loading');
      if (t) t.style.display = isLoading ? 'none' : 'inline';
      if (l) l.style.display = isLoading ? 'inline-flex' : 'none';
    }
    document.querySelectorAll('#loading').forEach(el => el.style.display = isLoading ? 'flex' : 'none');
  },

  debounce: (fn, wait) => {
    let to; return (...args) => { clearTimeout(to); to = setTimeout(() => fn(...args), wait); };
  }
};

/* -------------------- Data (demo/local only) -------------------- */
const DataManager = {
  initializeSampleData: () => {
    if (!localStorage.getItem('artworks')) {
      const sampleArtworks = [
        { id:'artwork-1', title:'Ancient Cave Paintings', description:'Prehistoric cave paintings...', artType:'cave-art', period:'ancient', region:'australia', artist:'Unknown', condition:'Well preserved', location:{ description:'Remote cave', coordinates:[-25.27,133.77], sensitive:true }, images:['placeholder-cave-art.jpg'], submittedBy:'user-1', submittedDate:'2024-12-15', status:'approved', approvedDate:'2024-12-16' },
        { id:'artwork-2', title:'Contemporary Textile Art', description:'Modern interpretation of traditional weaving...', artType:'textile', period:'contemporary', region:'north-america', artist:'Maria Strongeagle', condition:'Excellent', location:{ description:'Cultural Center Gallery', coordinates:[35.687,-105.9378], sensitive:false }, images:['placeholder-textile.jpg'], submittedBy:'user-2', submittedDate:'2024-12-10', status:'approved', approvedDate:'2024-12-11' },
        { id:'artwork-3', title:'Traditional Pottery Collection', description:'Collection of traditional ceramic vessels...', artType:'pottery', period:'historical', region:'south-america', artist:'Various artisans', condition:'Good', location:{ description:'Museum of Indigenous Arts, Lima', coordinates:[-12.0464,-77.0428], sensitive:false }, images:['placeholder-pottery.jpg'], submittedBy:'user-3', submittedDate:'2024-12-08', status:'approved', approvedDate:'2024-12-09' }
      ];
      localStorage.setItem('artworks', JSON.stringify(sampleArtworks));
    }
    if (!localStorage.getItem('users')) {
      const sampleUsers = [
        { id:'user-1', username:'culturalexplorer', email:'explorer@example.com', firstName:'Sarah', lastName:'Johnson', userType:'general', joinDate:'2024-10-15', status:'active' },
        { id:'user-2', username:'mariastrongeagle', email:'maria@example.com', firstName:'Maria', lastName:'Strongeagle', userType:'artist', joinDate:'2024-09-22', status:'active', artistBio:'Traditional and contemporary textile arts.' },
        { id:'user-3', username:'museumcurator', email:'curator@example.com', firstName:'David', lastName:'Martinez', userType:'general', joinDate:'2024-11-01', status:'active' }
      ];
      localStorage.setItem('users', JSON.stringify(sampleUsers));
    }
    window.IndigenousArtAtlas.artworks = JSON.parse(localStorage.getItem('artworks') || '[]');
    window.IndigenousArtAtlas.users = JSON.parse(localStorage.getItem('users') || '[]');
  },

  saveArtworks: () => localStorage.setItem('artworks', JSON.stringify(window.IndigenousArtAtlas.artworks)),
  saveUsers:    () => localStorage.setItem('users', JSON.stringify(window.IndigenousArtAtlas.users)),

  getArtworks: (filters = {}) => {
    let arts = window.IndigenousArtAtlas.artworks.filter(a => a.status === 'approved');
    if (filters.search) {
      const s = filters.search.toLowerCase();
      arts = arts.filter(a => a.title.toLowerCase().includes(s) || a.description.toLowerCase().includes(s) || a.artist.toLowerCase().includes(s));
    }
    if (filters.artType) arts = arts.filter(a => a.artType === filters.artType);
    if (filters.period)  arts = arts.filter(a => a.period === filters.period);
    if (filters.region)  arts = arts.filter(a => a.region === filters.region);
    if (filters.sort) {
      arts.sort((a,b) => {
        switch (filters.sort) {
          case 'date-desc': return new Date(b.submittedDate) - new Date(a.submittedDate);
          case 'date-asc':  return new Date(a.submittedDate) - new Date(b.submittedDate);
          case 'title-asc': return a.title.localeCompare(b.title);
          case 'title-desc':return b.title.localeCompare(a.title);
          default: return 0;
        }
      });
    }
    return arts;
  },

  getArtworkById: (id) => window.IndigenousArtAtlas.artworks.find(a => a.id === id),
  getUserSubmissions: (userId) => window.IndigenousArtAtlas.artworks.filter(a => a.submittedBy === userId),

  addArtwork: (artworkData) => {
    const artwork = { id: Utils.generateId(), ...artworkData, submittedDate: new Date().toISOString(), status: 'pending' };
    window.IndigenousArtAtlas.artworks.push(artwork); DataManager.saveArtworks(); return artwork;
  },

  updateArtwork: (id, updates) => {
    const i = window.IndigenousArtAtlas.artworks.findIndex(a => a.id === id);
    if (i === -1) return null;
    window.IndigenousArtAtlas.artworks[i] = { ...window.IndigenousArtAtlas.artworks[i], ...updates };
    DataManager.saveArtworks(); return window.IndigenousArtAtlas.artworks[i];
  },

  deleteArtwork: (id) => {
    const i = window.IndigenousArtAtlas.artworks.findIndex(a => a.id === id);
    if (i === -1) return false;
    window.IndigenousArtAtlas.artworks.splice(i, 1); DataManager.saveArtworks(); return true;
  }
};

/* -------------------- Form validation -------------------- */
const FormValidator = {
  validateRequired: (form, names) => {
    const errors = {}; names.forEach(n => { const f = form.querySelector(`[name="${n}"]`); if (!f || !f.value.trim()) errors[n] = 'This field is required'; });
    return errors;
  },
  validateEmail: (email) => Utils.isValidEmail(email) ? null : 'Please enter a valid email address',
  validatePassword: (password) => { const e = Utils.validatePassword(password); return e.length ? e[0] : null; },
  validatePasswordConfirmation: (p, c) => p === c ? null : 'Passwords do not match',
  showFieldError: (name, msg) => { const el = document.getElementById(`${name}-error`); if (el) { el.textContent = msg; el.classList.add('show'); } },
  clearFieldError: (name) => { const el = document.getElementById(`${name}-error`); if (el) { el.classList.remove('show'); el.textContent = ''; } },
  clearFormErrors: (form) => form.querySelectorAll('.error-message').forEach(el => { el.classList.remove('show'); el.textContent = ''; })
};

/* -------------------- Page Logic (no auth/redirects) -------------------- */
const PageManager = {
  initializePage: () => {
    const current = (location.pathname.split('/').pop() || 'index.html').replace('.html','');
    window.IndigenousArtAtlas.currentPage = current;
    switch (current) {
      case 'index':      PageManager.initializeHomePage(); break;
      case 'browse':     PageManager.initializeBrowsePage(); break;
      case 'art-detail': PageManager.initializeArtDetailPage(); break;
      case 'submit-art': PageManager.initializeSubmitArtPage(); break;
      case 'dashboard':  PageManager.initializeDashboardPage(); break; // content only; auth.js does redirects
      case 'contact':    PageManager.initializeContactPage(); break;
    }
  },

  // ---- HOME: show real approved items from backend ----
  initializeHomePage: async () => {
    // Stats: demo/local numbers for now
    const artworks = DataManager.getArtworks();
    const users = window.IndigenousArtAtlas.users;
    const locations = new Set(artworks.map(a => a.region)).size;
    const el = (id) => document.getElementById(id);
    if (el('total-artworks'))  el('total-artworks').textContent = artworks.length;
    if (el('total-artists'))   el('total-artists').textContent  = users.filter(u => u.userType === 'artist').length;
    if (el('total-locations')) el('total-locations').textContent = locations;

    PageManager.animateCounters();

    // Featured (recent approved) — from backend
    await PageManager.loadFeaturedArtworks();
  },

  loadFeaturedArtworks: async () => {
    const container = document.getElementById('featured-artworks');
    if (!container) return;

    const { ok, data } = await getJSON(`${API_BASE}/items_latest.php?limit=6`);
    if (!ok || !Array.isArray(data?.items) || data.items.length === 0) {
      if (!container.innerHTML.trim()) {
        container.innerHTML = `
          <div class="empty-state">
            <i class="fas fa-image"></i>
            <h3>No approved items yet</h3>
            <p>Check back soon, or submit the first artwork!</p>
          </div>`;
      }
      return;
    }

    container.innerHTML = data.items.map(item => {
      const img = formatThumb(item.thumbnail_url || item.image_url || '');
      const artType = (item.art_type || '').replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
      const period  = (item.period || '').replace(/^./, c => c.toUpperCase());
      const desc    = (item.description || '');
      const short   = desc.length > 140 ? desc.slice(0, 140) + '…' : desc;

      return `
        <div class="featured-card">
          <div class="card-image">
            <img class="fixed-thumb" src="${img}" alt="${item.title || 'Artwork'}" loading="lazy">
          </div>
          <div class="card-content">
            <h3 class="card-title">${item.title || 'Untitled'}</h3>
            <p class="card-description">${short}</p>
            <div class="card-meta">
              ${artType ? `<span class="meta-tag">${artType}</span>` : ''}
              ${period  ? `<span class="meta-tag">${period}</span>`   : ''}
            </div>
            <a href="pages/art-detail.html?id=${item.id}" class="btn btn-outline">View Details</a>
          </div>
        </div>`;
    }).join('');
  },
  // -----------------------------------------------------

  initializeBrowsePage: () => {
    PageManager.initializeFilters();
    PageManager.loadBrowseResults();
    PageManager.initializeViewToggle();
  },

  initializeArtDetailPage: () => {
    const id = new URLSearchParams(location.search).get('id');
    if (!id) { location.href = 'browse.html'; return; }
    const art = DataManager.getArtworkById(id);
    if (!art) { Utils.showNotification('Artwork not found', 'error'); location.href = 'browse.html'; return; }
    PageManager.displayArtworkDetails(art);
  },

  initializeSubmitArtPage: () => {
    // (UI wiring only—actual submit to backend is in submit-art.js)
  },

  initializeDashboardPage: () => {
    // No redirects here; auth.js handles them.
  },

  initializeContactPage: () => { /* UI only */ },

  animateCounters: () => {
    document.querySelectorAll('.stat-number').forEach(counter => {
      const target = parseInt(counter.textContent || '0', 10);
      let current = 0; const inc = Math.max(1, Math.floor(target / 50));
      const t = setInterval(() => { current += inc; if (current >= target) { counter.textContent = target; clearInterval(t); } else { counter.textContent = current; } }, 50);
    });
  },

  loadFeaturedArtworks_DEMO_FALLBACK: () => {
    // (kept only as reference; not used now)
    const container = document.getElementById('featured-artworks'); if (!container) return;
    const artworks = DataManager.getArtworks({ sort: 'date-desc' }).slice(0, 3);
    container.innerHTML = artworks.map(a => `
      <div class="featured-card">
        <div class="card-image"><i class="fas fa-image"></i><p>Image: ${a.title}</p></div>
        <div class="card-content">
          <h3 class="card-title">${a.title}</h3>
          <p class="card-description">${Utils.truncateText(a.description)}</p>
          <div class="card-meta">
            <span class="meta-tag">${a.artType.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
            <span class="meta-tag">${a.period[0].toUpperCase()+a.period.slice(1)}</span>
          </div>
          <a href="art-detail.html?id=${a.id}" class="btn btn-outline">View Details</a>
        </div>
      </div>`).join('');
  },

  initializeFilters: () => {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const clearBtn = document.getElementById('clear-filters');

    if (searchInput && searchBtn) {
      const debounced = Utils.debounce(() => PageManager.loadBrowseResults(), 500);
      searchInput.addEventListener('input', debounced);
      searchBtn.addEventListener('click', () => PageManager.loadBrowseResults());
    }

    ['art-type-filter','period-filter','region-filter','sort-filter'].forEach(id => {
      const el = document.getElementById(id); if (el) el.addEventListener('change', () => PageManager.loadBrowseResults());
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        document.getElementById('search-input').value = '';
        document.getElementById('art-type-filter').value = '';
        document.getElementById('period-filter').value = '';
        document.getElementById('region-filter').value = '';
        document.getElementById('sort-filter').value = 'date-desc';
        PageManager.loadBrowseResults();
      });
    }
  },

  loadBrowseResults: () => {
    Utils.setLoading(true);
    setTimeout(() => {
      const filters = {
        search: document.getElementById('search-input')?.value || '',
        artType: document.getElementById('art-type-filter')?.value || '',
        period:  document.getElementById('period-filter')?.value || '',
        region:  document.getElementById('region-filter')?.value || '',
        sort:    document.getElementById('sort-filter')?.value || 'date-desc'
      };
      const artworks = DataManager.getArtworks(filters);
      const resultsCount = document.getElementById('results-count');
      if (resultsCount) resultsCount.textContent = artworks.length;
      PageManager.displayBrowseResults(artworks);
      Utils.setLoading(false);
    }, 300);
  },

  displayBrowseResults: (artworks) => {
    const container = document.getElementById('grid-container');
    const emptyState = document.getElementById('empty-state');
    if (!container) return;

    if (!artworks.length) {
      container.style.display = 'none';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';
    container.style.display = 'grid';

    container.innerHTML = artworks.map(a => `
      <div class="art-card">
        <div class="card-image"><i class="fas fa-image"></i><p>Image: ${a.title}</p></div>
        <div class="card-content">
          <h3 class="card-title">${a.title}</h3>
          <p class="card-description">${Utils.truncateText(a.description)}</p>
          <div class="card-meta">
            <span class="meta-tag">${a.artType.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
            <span class="meta-tag">${a.period[0].toUpperCase()+a.period.slice(1)}</span>
            <span class="meta-tag">${a.region.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
          </div>
          <div class="card-actions"><a href="art-detail.html?id=${a.id}" class="btn btn-primary">View Details</a></div>
        </div>
      </div>`).join('');
  },

  setActiveView: (view) => {
    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`${view}-view`)?.classList.add('active');
    const grid = document.getElementById('grid-container');
    const map  = document.getElementById('map-container');
    if (view === 'map') {
      if (grid) grid.style.display = 'none';
      if (map) { map.style.display = 'block'; if (window.MapManager && !window.MapManager.browseMap) window.MapManager.initializeBrowseMap(); }
    } else {
      if (map) map.style.display = 'none';
      if (grid) { grid.style.display = 'grid'; grid.className = view === 'list' ? 'results-list' : 'results-grid'; }
    }
  },

  displayArtworkDetails: (art) => {
    document.title = `${art.title} - Indigenous Art Atlas`;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('art-title-breadcrumb', art.title);
    set('art-title', art.title);
    set('art-type', art.artType.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()));
    set('art-period', art.period[0].toUpperCase()+art.period.slice(1));
    set('art-description', art.description);
    set('art-artist', art.artist || 'Unknown');
    set('art-condition', art.condition || 'Not specified');
    set('art-submitter', art.submittedBy || 'Anonymous');
    set('art-date', Utils.formatDate(art.submittedDate));
    set('location-description', art.location.description);

    const sensitive = document.getElementById('location-sensitivity');
    if (art.location.sensitive && sensitive) sensitive.style.display = 'block';

    PageManager.initializeImageGallery(art.images || []);
    if (window.MapManager) window.MapManager.initializeDetailMap(art.location);
    PageManager.loadRelatedArtworks(art);
  },

  initializeImageGallery: (images) => {
    const main = document.getElementById('main-art-image');
    const thumbs = document.getElementById('thumbnail-gallery');
    const cur = document.getElementById('current-image');
    const total = document.getElementById('total-images');
    const prev = document.getElementById('prev-image');
    const next = document.getElementById('next-image');

    let idx = 0;
    if (total) total.textContent = images.length || 1;

    if (!images || !images.length) {
      if (main) {
        main.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="%23f5f5dc"/><text x="200" y="150" text-anchor="middle" fill="%23696969" font-family="Arial" font-size="16">No Image Available</text></svg>';
        main.alt = 'No image available';
      }
      return;
    }

    const update = (i) => {
      idx = i;
      if (main) {
        main.src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="%23f5f5dc"/><text x="200" y="140" text-anchor="middle" fill="%23696969" font-family="Arial" font-size="14">Image: ${images[i]}</text><text x="200" y="160" text-anchor="middle" fill="%23696969" font-family="Arial" font-size="12">(Placeholder)</text></svg>`;
        main.alt = images[i];
      }
      if (cur) cur.textContent = i + 1;
      document.querySelectorAll('.thumbnail').forEach((t, n) => t.classList.toggle('active', n === i));
    };

    if (thumbs && images.length > 1) {
      thumbs.innerHTML = images.map((_, i) => `
        <div class="thumbnail ${i===0 ? 'active' : ''}" onclick="updateImage(${i})">
          <img src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><rect width='80' height='80' fill='%23f5f5dc'/><text x='40' y='45' text-anchor='middle' fill='%23696969' font-family='Arial' font-size='10'>${i+1}</text></svg>" alt="Thumbnail ${i+1}">
        </div>`).join('');
    }

    if (prev) prev.addEventListener('click', () => update(idx > 0 ? idx - 1 : images.length - 1));
    if (next) next.addEventListener('click', () => update(idx < images.length - 1 ? idx + 1 : 0));

    window.updateImage = update;
    update(0);
  },

  loadRelatedArtworks: (art) => {
    const c = document.getElementById('related-artworks'); if (!c) return;
    const rel = DataManager.getArtworks().filter(a => a.id !== art.id && (a.artType === art.artType || a.region === art.region)).slice(0,3);
    if (!rel.length) { c.innerHTML = '<p>No related artworks found.</p>'; return; }
    c.innerHTML = rel.map(a => `
      <div class="art-card">
        <div class="card-image"><i class="fas fa-image"></i><p>Image: ${a.title}</p></div>
        <div class="card-content">
          <h4 class="card-title">${a.title}</h4>
          <p class="card-description">${Utils.truncateText(a.description, 60)}</p>
          <a href="art-detail.html?id=${a.id}" class="btn btn-outline btn-small">View Details</a>
        </div>
      </div>`).join('');
  }
};

/* -------------------- Global handlers (no auth) -------------------- */
window.togglePassword = (id) => {
  const field = document.getElementById(id);
  const toggle = field?.nextElementSibling;
  if (!field) return;
  const toText = field.type === 'password';
  field.type = toText ? 'text' : 'password';
  if (toggle) toggle.innerHTML = `<i class="fas fa-${toText ? 'eye-slash' : 'eye'}"></i>`;
};

window.clearAllFilters = () => {
  document.getElementById('search-input').value = '';
  document.getElementById('art-type-filter').value = '';
  document.getElementById('period-filter').value = '';
  document.getElementById('region-filter').value = '';
  document.getElementById('sort-filter').value = 'date-desc';
  PageManager.loadBrowseResults();
};

window.addToCollection = () => {
  if (!window.__authUser) { Utils.showNotification('Please log in to add items to collections', 'warning'); return; }
  Utils.showNotification('Added to collection', 'success');
};

window.shareArt = () => {
  if (navigator.share) {
    navigator.share({ title: document.getElementById('art-title')?.textContent, text: document.getElementById('art-description')?.textContent, url: location.href });
  } else {
    navigator.clipboard.writeText(location.href);
    Utils.showNotification('Link copied to clipboard', 'success');
  }
};

window.reportContent = () => document.getElementById('report-modal')?.classList.add('show');
window.closeReportModal = () => document.getElementById('report-modal')?.classList.remove('show');

window.toggleFAQ = (btn) => {
  const ans = btn.nextElementSibling;
  const open = ans.classList.contains('show');
  document.querySelectorAll('.faq-answer').forEach(a => a.classList.remove('show'));
  document.querySelectorAll('.faq-question').forEach(q => q.classList.remove('active'));
  if (!open) { ans.classList.add('show'); btn.classList.add('active'); }
};

/* -------------------- Boot -------------------- */
document.addEventListener('DOMContentLoaded', () => {
  // Demo data (safe)
  DataManager.initializeSampleData();

  // DO NOT call AuthManager here (removed). auth.js handles auth and redirects.

  PageManager.initializePage();

  // Header user-menu toggle (UI only)
  const userBtn = document.querySelector('.user-button');
  const menu = document.querySelector('.dropdown-menu');
  if (userBtn && menu) {
    userBtn.addEventListener('click', (e) => { e.stopPropagation(); menu.classList.toggle('show'); });
    document.addEventListener('click', () => menu.classList.remove('show'));
  }

  // Close any modal when clicking outside
  document.addEventListener('click', (e) => { if (e.target.classList?.contains('modal')) e.target.classList.remove('show'); });
  document.querySelectorAll('.modal-close').forEach(b => b.addEventListener('click', () => b.closest('.modal')?.classList.remove('show')));
});

// Export
window.Utils = Utils;
window.DataManager = DataManager;
window.FormValidator = FormValidator;
window.PageManager = PageManager;
