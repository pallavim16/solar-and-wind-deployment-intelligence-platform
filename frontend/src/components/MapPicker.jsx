import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polygon,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import * as turf from "@turf/turf";
import "leaflet/dist/leaflet.css";

// ======================================================
// Leaflet default marker configuration
// ======================================================

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ======================================================
// Suitable Site Marker - GREEN
// ======================================================

const suitableIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// ======================================================
// Not Suitable Site Marker - RED
// ======================================================

const unsuitableIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// ======================================================
// Current Selected Location Marker - BLUE
// ======================================================

const currentLocationIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// ======================================================
// Change map view when latitude/longitude changes
// ======================================================

function ChangeView({ latitude, longitude }) {
  const map = useMap();

  useEffect(() => {
    if (latitude && longitude) {
      map.setView(
        [Number(latitude), Number(longitude)],
        17
      );
    }
  }, [latitude, longitude, map]);

  return null;
}

// ======================================================
// Handle Map Clicks
// ======================================================

function MapEvents({
  setPoints,
  setLatitude,
  setLongitude,
  getLocationDetails,
  getWeatherDetails,
}) {
  useMapEvents({
    click(e) {
      const lat = e.latlng.lat;
      const lon = e.latlng.lng;

      const formattedLat = lat.toFixed(6);
      const formattedLon = lon.toFixed(6);

      console.log(
        "Selected Latitude:",
        formattedLat
      );

      console.log(
        "Selected Longitude:",
        formattedLon
      );

      // Update selected coordinates
      setLatitude(formattedLat);
      setLongitude(formattedLon);

      // Fetch location details
      getLocationDetails(
        formattedLat,
        formattedLon
      );

      // Fetch weather details
      getWeatherDetails(
        formattedLat,
        formattedLon
      );

      // Add point to polygon
      setPoints((prev) => {
        const updated = [
          ...prev,
          [lon, lat],
        ];

        console.log(
          "Polygon Points:",
          updated
        );

        return updated;
      });
    },
  });

  return null;
}

// ======================================================
// Main MapPicker Component
// ======================================================

export default function MapPicker({
  latitude,
  longitude,
  setLatitude,
  setLongitude,
  getLocationDetails,
  getWeatherDetails,
  setLandArea,

  // Existing sites received from Sites.jsx
  sites = [],
}) {
  const [points, setPoints] = useState([]);

  // ====================================================
  // Calculate polygon land area
  // ====================================================

  useEffect(() => {
    if (points.length >= 3) {
      try {
        const polygon = turf.polygon([
          [...points, points[0]],
        ]);

        const areaSqMeters =
          turf.area(polygon);

        const acres =
          areaSqMeters / 4046.85642;

        console.log(
          "Area (sq.m):",
          areaSqMeters
        );

        console.log(
          "Area (acres):",
          acres
        );

        setLandArea(
          acres.toFixed(2)
        );
      } catch (err) {
        console.log(
          "Area calculation error:",
          err
        );
      }
    }
  }, [points, setLandArea]);

  // ====================================================
  // Clear selected polygon
  // ====================================================

  const clearSelectedArea = () => {
    setPoints([]);
    setLandArea("");
  };

  // ====================================================
  // Determine whether a site is suitable
  // ====================================================

  const isSiteSuitable = (site) => {
    return (
      String(site.prediction || "")
        .trim()
        .toLowerCase() === "suitable"
    );
  };

  return (
    <>
      {/* ==================================================
          MAP
      ================================================== */}

      <MapContainer
        center={[13.3409, 77.101]}
        zoom={15}
        style={{
          height: "450px",
          width: "100%",
          borderRadius: "12px",
          overflow: "hidden",
        }}
      >
        {/* ==================================================
            OPEN STREET MAP
        ================================================== */}

        <TileLayer
          attribution="© OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* ==================================================
            CHANGE MAP VIEW
        ================================================== */}

        <ChangeView
          latitude={latitude}
          longitude={longitude}
        />

        {/* ==================================================
            MAP CLICK HANDLER
        ================================================== */}

        <MapEvents
          setPoints={setPoints}
          setLatitude={setLatitude}
          setLongitude={setLongitude}
          getLocationDetails={
            getLocationDetails
          }
          getWeatherDetails={
            getWeatherDetails
          }
        />

        {/* ==================================================
            CURRENT SELECTED LOCATION
        ================================================== */}

        {latitude && longitude && (
          <Marker
            position={[
              Number(latitude),
              Number(longitude),
            ]}
            icon={currentLocationIcon}
          >
            <Popup>
              <div
                style={{
                  minWidth: "180px",
                }}
              >
                <h3
                  style={{
                    marginTop: 0,
                  }}
                >
                  📍 Selected Location
                </h3>

                <p>
                  <strong>
                    Latitude:
                  </strong>{" "}
                  {latitude}
                </p>

                <p>
                  <strong>
                    Longitude:
                  </strong>{" "}
                  {longitude}
                </p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* ==================================================
            EXISTING SITES
        ================================================== */}

        {sites.map((site) => {
          const lat = Number(
            site.latitude
          );

          const lon = Number(
            site.longitude
          );

          // Ignore invalid coordinates
          if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lon)
          ) {
            return null;
          }

          const suitable =
            isSiteSuitable(site);

          return (
            <Marker
              key={site.id}
              position={[
                lat,
                lon,
              ]}
              icon={
                suitable
                  ? suitableIcon
                  : unsuitableIcon
              }
            >
              <Popup>
                <div
                  style={{
                    minWidth: "240px",
                    fontSize: "14px",
                    lineHeight: "1.5",
                  }}
                >
                  {/* Site Name */}

                  <h3
                    style={{
                      marginTop: 0,
                      marginBottom: "10px",
                      color: suitable
                        ? "#15803d"
                        : "#dc2626",
                    }}
                  >
                    📍 {site.site_name}
                  </h3>

                  {/* Suitability */}

                  <p>
                    <strong>
                      Suitability:
                    </strong>{" "}

                    <span
                      style={{
                        color: suitable
                          ? "#16a34a"
                          : "#dc2626",
                        fontWeight: "bold",
                      }}
                    >
                      {site.prediction ||
                        "N/A"}
                    </span>
                  </p>

                  {/* Score */}

                  <p>
                    <strong>
                      Suitability Score:
                    </strong>{" "}
                    {site.score ?? 0}%
                  </p>

                  {/* Rating */}

                  <p>
                    <strong>
                      Rating:
                    </strong>{" "}
                    {site.rating ||
                      "N/A"}
                  </p>

                  <hr />

                  {/* Coordinates */}

                  <p>
                    <strong>
                      Latitude:
                    </strong>{" "}
                    {lat.toFixed(6)}
                  </p>

                  <p>
                    <strong>
                      Longitude:
                    </strong>{" "}
                    {lon.toFixed(6)}
                  </p>

                  {/* Land Area */}

                  <p>
                    <strong>
                      Land Area:
                    </strong>{" "}
                    {site.land_area ??
                      "N/A"}{" "}
                    acres
                  </p>

                  {/* Elevation */}

                  <p>
                    <strong>
                      Elevation:
                    </strong>{" "}
                    {site.elevation ??
                      "N/A"}{" "}
                    m
                  </p>

                  {/* Infrastructure */}

                  <p>
                    <strong>
                      Infrastructure:
                    </strong>{" "}
                    {site.infrastructure ||
                      "N/A"}
                  </p>

                  {/* Ownership */}

                  <p>
                    <strong>
                      Land Ownership:
                    </strong>{" "}
                    {site.land_ownership ||
                      "N/A"}
                  </p>

                  {/* Project */}

                  <p>
                    <strong>
                      Project ID:
                    </strong>{" "}
                    {site.project_id ??
                      "N/A"}
                  </p>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* ==================================================
            SELECTED LAND POLYGON
        ================================================== */}

        {points.length >= 3 && (
          <Polygon
            positions={points.map(
              ([lon, lat]) => [
                lat,
                lon,
              ]
            )}
            pathOptions={{
              color: "blue",
              fillColor: "lightblue",
              fillOpacity: 0.4,
            }}
          />
        )}
      </MapContainer>

      {/* ==================================================
          GIS LEGEND
      ================================================== */}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "15px",
          alignItems: "center",
          marginTop: "15px",
          padding: "12px 15px",
          background: "#f8fafc",
          borderRadius: "10px",
          border:
            "1px solid #e5e7eb",
          fontSize: "14px",
        }}
      >
        <span>
          🔵 Selected Location
        </span>

        <span>
          🟢 Suitable Site
        </span>

        <span>
          🔴 Not Suitable Site
        </span>

        <span>
          🔷 Selected Land Area
        </span>
      </div>

      {/* ==================================================
          SITE COUNT
      ================================================== */}

      <div
        style={{
          marginTop: "10px",
          padding: "10px 15px",
          background: "#f0fdf4",
          borderRadius: "8px",
          border:
            "1px solid #bbf7d0",
        }}
      >
        <strong>
          GIS Sites Displayed:
        </strong>{" "}
        {sites.length}
      </div>

      {/* ==================================================
          CLEAR AREA BUTTON
      ================================================== */}

      <br />

      <button
        onClick={clearSelectedArea}
        style={{
          background: "#dc2626",
          color: "white",
          border: "none",
          padding: "10px 16px",
          borderRadius: "8px",
          cursor: "pointer",
          fontSize: "14px",
        }}
      >
        Clear Selected Area
      </button>

      {/* ==================================================
          INSTRUCTIONS
      ================================================== */}

      <p
        style={{
          color: "#64748b",
          fontSize: "14px",
          marginTop: "10px",
        }}
      >
        Click around the land boundary
        to draw a polygon. Existing
        renewable-energy sites are shown
        as colored markers. Click a site
        marker to view its suitability,
        score, coordinates, infrastructure,
        land area, and elevation.
      </p>
    </>
  );
}