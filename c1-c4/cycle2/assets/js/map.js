/**
 * Indigenous Art Atlas - Home Map (index.html)
 * Minimal, self-contained Leaflet logic for the homepage map only.
 * Requires Leaflet JS to be loaded on the page:
 * <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
 */

(function () {
    // Guard: require Leaflet
    if (typeof window.L === "undefined") {
      console.error("[Map] Leaflet is not loaded. Include the Leaflet JS script.");
      return;
    }
  
    // --- Small helpers (no external deps) ---
    const truncateText = (text, max = 80) => {
      if (!text) return "";
      return text.length > max ? text.slice(0, max - 1) + "…" : text;
    };
  
    const titleCase = (str) =>
      (str || "")
        .replace(/-/g, " ")
        .replace(/\b\w/g, (l) => l.toUpperCase());
  
    // --- MapManager (home/index only) ---
    const MapManager = {
      mainMap: null,
  
      // Map defaults
      defaultCenter: [-25, 135], // Australia focus (adjust as needed)
      defaultZoom: 3,
  
      // Marker styles
      markers: {
        ancient: { color: "#8B4513", icon: "fas fa-mountain" },
        contemporary: { color: "#DAA520", icon: "fas fa-palette" },
        sensitive: { color: "#FF8C00", icon: "fas fa-shield-alt" },
      },
  
      // Initialize the homepage map
      initializeMainMap() {
        const el = document.getElementById("main-map");
        if (!el) return;
  
        this.mainMap = L.map(el).setView(this.defaultCenter, this.defaultZoom);
  
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
          maxZoom: 18,
        }).addTo(this.mainMap);
  
        this.addMapControls(this.mainMap);
  
        // Use app DataManager if present, otherwise fallback sample data
        const artworks = (window.DataManager && window.DataManager.getArtworks)
          ? window.DataManager.getArtworks()
          : this.sampleArtworks();
  
        // Update homepage counters if present
        this.updateCounters(artworks);
  
        // Add markers
        this.addArtworkMarkers(this.mainMap, artworks);
      },
  
      // Add markers for a list of artworks
      addArtworkMarkers(map, artworks) {
        const allMarkers = [];
  
        artworks.forEach((art) => {
          if (!art?.location?.coordinates) return;
  
          let coords = art.location.coordinates;
          let type = "contemporary";
  
          if (art.location.sensitive) {
            type = "sensitive";
            coords = this.getGeneralRegionCenter(coords);
          } else if (String(art.period).toLowerCase() === "ancient") {
            type = "ancient";
          }
  
          const marker = this.createCustomMarker(coords, { type, artwork: art });
          marker.bindPopup(this.buildPopupHTML(art));
          marker.addTo(map);
          allMarkers.push(marker);
        });
  
        if (allMarkers.length) {
          const group = new L.featureGroup(allMarkers);
          map.fitBounds(group.getBounds().pad(0.1));
        }
      },
  
      // Custom Leaflet divIcon marker
      createCustomMarker(coordinates, options = {}) {
        const { type = "contemporary", artwork = null } = options;
        const cfg = this.markers[type] || this.markers.contemporary;
  
        const iconHtml = `
          <div class="custom-marker ${type}">
            <i class="${cfg.icon}"></i>
          </div>
        `;
  
        const customIcon = L.divIcon({
          html: iconHtml,
          className: "custom-marker-container",
          iconSize: [30, 30],
          iconAnchor: [15, 30],
          popupAnchor: [0, -30],
        });
  
        const marker = L.marker(coordinates, { icon: customIcon });
        if (artwork) marker.artworkData = artwork;
        return marker;
      },
  
      // Popup HTML for markers
      buildPopupHTML(artwork) {
        const artType = titleCase(artwork.artType);
        const period = titleCase(artwork.period);
        const link = `pages/art-detail.html?id=${encodeURIComponent(artwork.id)}`;
  
        return `
          <div class="map-popup">
            <h4>${artwork.title || "Artwork"}</h4>
            <p>${truncateText(artwork.description || "", 90)}</p>
            <div class="popup-meta">
              <span class="meta-tag">${artType || "Art"}</span>
              <span class="meta-tag">${period || ""}</span>
            </div>
            <a href="${link}" class="btn btn-primary btn-small">View Details</a>
          </div>
        `;
      },
  
      // Basic map controls
      addMapControls(map) {
        L.control.zoom({ position: "topright" }).addTo(map);
        L.control.scale({ position: "bottomleft" }).addTo(map);
      },
  
      // Slightly offset sensitive coordinates to show only a general region
      getGeneralRegionCenter([lat, lng]) {
        const offLat = lat + (Math.random() - 0.5) * 1;
        const offLng = lng + (Math.random() - 0.5) * 1;
        return [offLat, offLng];
      },
  
      // Update the hero counters (if present)
      updateCounters(artworks) {
        const totalArtworks = artworks.length;
        const totalArtists = new Set(artworks.map((a) => a.artist || "")).size;
        const totalLocations = artworks.filter((a) => a?.location?.coordinates).length;
  
        const setText = (id, val) => {
          const el = document.getElementById(id);
          if (el) el.textContent = String(val);
        };
  
        setText("total-artworks", totalArtworks);
        setText("total-artists", totalArtists);
        setText("total-locations", totalLocations);
      },
  
      // Fallback sample data (used if no DataManager present)
      sampleArtworks() {
        return [
          {
            id: "a1",
            title: "Ancient Rock Painting",
            description:
              "A significant ancient rock painting site known for ochre motifs and cultural narratives.",
            artType: "rock-art",
            period: "ancient",
            artist: "Community Collective",
            location: { sensitive: false, coordinates: [-13.5, 132.3] },
          },
          {
            id: "a2",
            title: "Contemporary Weaving",
            description:
              "A contemporary weaving piece celebrating traditional techniques and modern expression.",
            artType: "textile",
            period: "contemporary",
            artist: "A. N. Artist",
            location: { sensitive: false, coordinates: [-31.9, 115.9] },
          },
          {
            id: "a3",
            title: "Sacred Carving (Sensitive)",
            description:
              "A sacred carving. Location generalized to protect cultural protocols and sensitive areas.",
            artType: "wood-carving",
            period: "contemporary",
            artist: "Cultural Custodians",
            location: { sensitive: true, coordinates: [-23.7, 133.9] },
          },
        ];
      },
    };
  
    const markerStyles = `
      .custom-marker-container { background: none !important; border: none !important; }
      .custom-marker {
        width: 30px; height: 30px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        color: white; font-size: 14px; border: 2px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3); cursor: pointer;
        transition: transform 0.2s ease;
      }
      .custom-marker:hover { transform: scale(1.1); }
      .custom-marker.ancient { background-color: #8B4513; }
      .custom-marker.contemporary { background-color: #DAA520; }
      .custom-marker.sensitive { background-color: #FF8C00; }
  
      .map-popup { min-width: 220px; padding: 10px; }
      .map-popup h4 { margin: 0 0 8px 0; color: #2F2F2F; font-size: 16px; }
      .map-popup p { margin: 0 0 10px 0; color: #696969; font-size: 14px; line-height: 1.4; }
      .popup-meta { display: flex; gap: 5px; margin-bottom: 10px; flex-wrap: wrap; }
      .popup-meta .meta-tag { padding: 2px 6px; background-color: #F5F5DC; color: #8B4513; border-radius: 3px; font-size: 11px; font-weight: 500; }
      .leaflet-popup-content-wrapper { border-radius: 8px; }
      .leaflet-popup-tip { background-color: white; }
    `;
    const styleTag = document.createElement("style");
    styleTag.textContent = markerStyles;
    document.head.appendChild(styleTag);
  
    // Initialize when DOM ready
    document.addEventListener("DOMContentLoaded", () => MapManager.initializeMainMap());
  
    // Expose (optional)
    window.MapManager = MapManager;
  })();
  