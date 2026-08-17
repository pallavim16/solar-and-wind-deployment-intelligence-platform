import { useLocation, useNavigate } from "react-router-dom";

import {
  generatePDFReport,
  generateExcelReport,
} from "../utils/reportGenerator";

export default function ResourceReport() {
  const { state } = useLocation();
  const navigate = useNavigate();

  // ============================================================
  // NO REPORT DATA
  // ============================================================

  if (!state) {
    return (
      <div
        style={{
          maxWidth: "900px",
          margin: "40px auto",
          padding: "30px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <h2>📄 No Report Data Available</h2>

        <p>
          Please go to the Sites page and select a site to generate
          the resource assessment report.
        </p>

        <button
          onClick={() => navigate("/sites")}
          style={{
            background: "#0f766e",
            color: "white",
            border: "none",
            padding: "12px 20px",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          📍 Go to Sites
        </button>
      </div>
    );
  }

  // ============================================================
  // RECEIVE DATA FROM SITES.JSX
  // ============================================================

  const {
    siteName,
    latitude,
    longitude,

    location,
    taluk,
    district,
    stateName,
    country,

    landArea,
    elevation,

    temperature,
    windSpeed,
    rainfall,
    solarRadiation,

    infrastructure,
    ownership,

    prediction,
    score,
    rating,
    recommendations,

    energyForecast,
    energy_forecast,

    projectId,
  } = state;

  // ============================================================
  // NORMALIZE DATA FOR reportGenerator.js
  // ============================================================

  const reportSite = {
    project_id: projectId || state.project_id,

    site_name: siteName || state.site_name,

    latitude:
      latitude !== undefined && latitude !== null
        ? latitude
        : state.latitude,

    longitude:
      longitude !== undefined && longitude !== null
        ? longitude
        : state.longitude,

    location:
      location || state.location,

    taluk:
      taluk || state.taluk,

    district:
      district || state.district,

    state:
      stateName || state.state,

    country:
      country || state.country,

    land_area:
      landArea !== undefined && landArea !== null
        ? landArea
        : state.land_area,

    elevation:
      elevation !== undefined && elevation !== null
        ? elevation
        : state.elevation,

    infrastructure:
      infrastructure || state.infrastructure,

    land_ownership:
      ownership || state.land_ownership,

    temperature:
      temperature !== undefined && temperature !== null
        ? temperature
        : state.temperature,

    wind_speed:
      windSpeed !== undefined && windSpeed !== null
        ? windSpeed
        : state.wind_speed,

    rainfall:
      rainfall !== undefined && rainfall !== null
        ? rainfall
        : state.rainfall,

    solar_radiation:
      solarRadiation !== undefined && solarRadiation !== null
        ? solarRadiation
        : state.solar_radiation,

    prediction:
      prediction || state.prediction,

    score:
      score !== undefined && score !== null
        ? score
        : state.score,

    rating:
      rating || state.rating,

    recommendations:
      recommendations || state.recommendations,

    energy_forecast:
      energyForecast !== undefined &&
      energyForecast !== null
        ? energyForecast
        : energy_forecast ||
          state.energy_forecast ||
          state.estimated_energy ||
          "N/A",
  };

  // ============================================================
  // RECOMMENDATIONS
  // ============================================================

  let displayRecommendations = [];

  if (Array.isArray(recommendations)) {
    displayRecommendations = recommendations;
  } else if (
    typeof recommendations === "string" &&
    recommendations.trim() !== ""
  ) {
    displayRecommendations = [recommendations];
  } else if (
    reportSite.prediction &&
    reportSite.prediction.toLowerCase() === "suitable"
  ) {
    displayRecommendations = [
      "Site is suitable for renewable energy development.",
      "Solar resource should be considered for renewable energy generation.",
      "Wind resource should be evaluated for possible wind turbine deployment.",
      "Detailed technical and financial assessment is recommended before investment.",
    ];
  } else {
    displayRecommendations = [
      "Site requires further evaluation.",
      "Consider alternative locations with better renewable resource conditions.",
    ];
  }

  // ============================================================
  // SOLAR POTENTIAL
  // ============================================================

  const solarValue = Number(reportSite.solar_radiation) || 0;

  let solarPotential = "Moderate";

  if (solarValue >= 700) {
    solarPotential = "Excellent";
  } else if (solarValue >= 500) {
    solarPotential = "Good";
  } else if (solarValue > 0) {
    solarPotential = "Low";
  }

  // ============================================================
  // WIND POTENTIAL
  // ============================================================

  const windValue = Number(reportSite.wind_speed) || 0;

  let windPotential = "Low";

  if (windValue >= 8) {
    windPotential = "Good";
  } else if (windValue >= 5) {
    windPotential = "Moderate";
  }

  // ============================================================
  // FEASIBILITY
  // ============================================================

  const numericScore = Number(reportSite.score) || 0;

  let feasibility = "Low";

  if (numericScore >= 70) {
    feasibility = "High";
  } else if (numericScore >= 50) {
    feasibility = "Moderate";
  }

  // ============================================================
  // INVESTMENT
  // ============================================================

  let investmentPotential = "Low";

  if (numericScore >= 80) {
    investmentPotential = "High";
  } else if (numericScore >= 60) {
    investmentPotential = "Moderate";
  }

  // ============================================================
  // FINAL RECOMMENDATION
  // ============================================================

  let finalRecommendation = "";

  if (
    reportSite.prediction === "Suitable" &&
    numericScore >= 70
  ) {
    finalRecommendation =
      "The site is recommended for renewable energy development, subject to detailed technical, financial, environmental and regulatory assessment.";
  } else if (
    reportSite.prediction === "Suitable"
  ) {
    finalRecommendation =
      "The site shows potential for renewable energy development, but additional feasibility assessment is recommended.";
  } else {
    finalRecommendation =
      "The site is not currently recommended for immediate development and requires further evaluation.";
  }

  // ============================================================
  // PDF DOWNLOAD
  // ============================================================

  const handlePDFDownload = () => {
    try {
      generatePDFReport(reportSite);
    } catch (error) {
      console.error("PDF generation error:", error);
      alert("Unable to generate PDF report.");
    }
  };

  // ============================================================
  // EXCEL DOWNLOAD
  // ============================================================

  const handleExcelDownload = () => {
    try {
      generateExcelReport(reportSite);
    } catch (error) {
      console.error("Excel generation error:", error);
      alert("Unable to generate Excel report.");
    }
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f3f7f8",
        padding: "30px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
        }}
      >

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div
          style={{
            background: "#0f766e",
            color: "white",
            padding: "30px",
            borderRadius: "14px",
            marginBottom: "25px",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: "28px",
            }}
          >
            🌍 Renewable Energy Site Assessment Report
          </h1>

          <p
            style={{
              marginTop: "10px",
              marginBottom: 0,
              opacity: 0.9,
            }}
          >
            Solar & Wind Deployment Intelligence Platform
          </p>

          <p
            style={{
              marginTop: "8px",
              marginBottom: 0,
            }}
          >
            <strong>Site:</strong>{" "}
            {reportSite.site_name || "N/A"}
          </p>
        </div>

        {/* =====================================================
            EXPORT BUTTONS
        ===================================================== */}

        <div
          style={{
            background: "white",
            padding: "20px",
            borderRadius: "12px",
            marginBottom: "25px",
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={handlePDFDownload}
            style={{
              background: "#dc2626",
              color: "white",
              border: "none",
              padding: "13px 20px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            📄 Download PDF Report
          </button>

          <button
            onClick={handleExcelDownload}
            style={{
              background: "#16a34a",
              color: "white",
              border: "none",
              padding: "13px 20px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            📊 Download Excel Report
          </button>

          <button
            onClick={() => navigate("/sites")}
            style={{
              background: "#0f766e",
              color: "white",
              border: "none",
              padding: "13px 20px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            ← Back to Sites
          </button>
        </div>

        {/* =====================================================
            1. PROJECT INFORMATION
        ===================================================== */}

        <ReportSection title="1. Project Information">
          <InfoRow
            label="Project ID"
            value={reportSite.project_id}
          />

          <InfoRow
            label="Site Name"
            value={reportSite.site_name}
          />
        </ReportSection>

        {/* =====================================================
            2. SITE INFORMATION
        ===================================================== */}

        <ReportSection title="2. Site Information">
          <InfoRow
            label="Site Name"
            value={reportSite.site_name}
          />

          <InfoRow
            label="Land Area"
            value={`${reportSite.land_area || "N/A"} acres`}
          />

          <InfoRow
            label="Elevation"
            value={`${reportSite.elevation || "N/A"} m`}
          />

          <InfoRow
            label="Infrastructure"
            value={reportSite.infrastructure}
          />

          <InfoRow
            label="Land Ownership"
            value={reportSite.land_ownership}
          />
        </ReportSection>

        {/* =====================================================
            3. GEOGRAPHIC INFORMATION
        ===================================================== */}

        <ReportSection title="3. Geographic Information">
          <InfoRow
            label="Location"
            value={reportSite.location}
          />

          <InfoRow
            label="Taluk"
            value={reportSite.taluk}
          />

          <InfoRow
            label="District"
            value={reportSite.district}
          />

          <InfoRow
            label="State"
            value={reportSite.state}
          />

          <InfoRow
            label="Country"
            value={reportSite.country}
          />

          <InfoRow
            label="Latitude"
            value={reportSite.latitude}
          />

          <InfoRow
            label="Longitude"
            value={reportSite.longitude}
          />
        </ReportSection>

        {/* =====================================================
            4. ENVIRONMENTAL CONDITIONS
        ===================================================== */}

        <ReportSection title="4. Environmental Conditions">
          <InfoRow
            label="Temperature"
            value={`${reportSite.temperature || "N/A"} °C`}
          />

          <InfoRow
            label="Wind Speed"
            value={`${reportSite.wind_speed || "N/A"} m/s`}
          />

          <InfoRow
            label="Rainfall"
            value={`${reportSite.rainfall || "N/A"} mm`}
          />

          <InfoRow
            label="Solar Radiation"
            value={`${reportSite.solar_radiation || "N/A"}`}
          />

          <InfoRow
            label="Elevation"
            value={`${reportSite.elevation || "N/A"} m`}
          />
        </ReportSection>

        {/* =====================================================
            5. SOLAR POTENTIAL
        ===================================================== */}

        <ReportSection title="5. Solar Potential">
          <InfoRow
            label="Solar Radiation"
            value={reportSite.solar_radiation}
          />

          <InfoRow
            label="Solar Potential"
            value={solarPotential}
          />

          <InfoRow
            label="Solar Assessment"
            value="Solar resource evaluated using the available solar radiation data."
          />
        </ReportSection>

        {/* =====================================================
            6. WIND POTENTIAL
        ===================================================== */}

        <ReportSection title="6. Wind Potential">
          <InfoRow
            label="Wind Speed"
            value={`${reportSite.wind_speed || "N/A"} m/s`}
          />

          <InfoRow
            label="Wind Potential"
            value={windPotential}
          />

          <InfoRow
            label="Wind Assessment"
            value="Wind resource evaluated using the available wind-speed data."
          />
        </ReportSection>

        {/* =====================================================
            7. AI SUITABILITY
        ===================================================== */}

        <ReportSection title="7. AI Suitability Prediction">
          <InfoRow
            label="Prediction"
            value={reportSite.prediction}
          />

          <InfoRow
            label="Suitability Score"
            value={`${reportSite.score ?? "N/A"}%`}
          />

          <InfoRow
            label="Rating"
            value={reportSite.rating}
          />
        </ReportSection>

        {/* =====================================================
            8. ENERGY FORECAST
        ===================================================== */}

        <ReportSection title="8. Energy Forecast">
          <InfoRow
            label="Estimated Energy"
            value={reportSite.energy_forecast}
          />

          <InfoRow
            label="Forecast Basis"
            value="Estimated using available renewable resource and site characteristics."
          />
        </ReportSection>

        {/* =====================================================
            9. FEASIBILITY
        ===================================================== */}

        <ReportSection title="9. Feasibility Analysis">
          <InfoRow
            label="Land Feasibility"
            value={
              Number(reportSite.land_area) >= 10
                ? "Suitable"
                : "Limited"
            }
          />

          <InfoRow
            label="Infrastructure"
            value={reportSite.infrastructure}
          />

          <InfoRow
            label="Environmental Conditions"
            value={
              Number(reportSite.rainfall) <= 300
                ? "Favorable"
                : "Requires further assessment"
            }
          />

          <InfoRow
            label="Overall Feasibility"
            value={feasibility}
          />
        </ReportSection>

        {/* =====================================================
            10. INVESTMENT
        ===================================================== */}

        <ReportSection title="10. Investment Recommendation">
          <InfoRow
            label="Investment Potential"
            value={investmentPotential}
          />

          <InfoRow
            label="Assessment"
            value={
              investmentPotential === "High"
                ? "High investment potential. The site is strongly recommended for further development."
                : investmentPotential === "Moderate"
                ? "Moderate investment potential. Detailed technical and financial assessment is recommended."
                : "Low investment potential. Further evaluation is required before investment."
            }
          />
        </ReportSection>

        {/* =====================================================
            11. FINAL RECOMMENDATION
        ===================================================== */}

        <ReportSection title="11. Final Recommendation">
          <div
            style={{
              background:
                reportSite.prediction === "Suitable"
                  ? "#ecfdf5"
                  : "#fef2f2",
              border:
                reportSite.prediction === "Suitable"
                  ? "1px solid #86efac"
                  : "1px solid #fca5a5",
              padding: "20px",
              borderRadius: "10px",
              lineHeight: "1.6",
            }}
          >
            <strong>
              {reportSite.prediction === "Suitable"
                ? "✅ Recommended"
                : "⚠️ Further Evaluation Required"}
            </strong>

            <p style={{ marginBottom: 0 }}>
              {finalRecommendation}
            </p>
          </div>
        </ReportSection>

        {/* =====================================================
            RECOMMENDATIONS
        ===================================================== */}

        <ReportSection title="Additional Recommendations">
          <ul
            style={{
              lineHeight: "1.8",
              paddingLeft: "25px",
            }}
          >
            {displayRecommendations.map(
              (recommendation, index) => (
                <li key={index}>
                  {recommendation}
                </li>
              )
            )}
          </ul>
        </ReportSection>

        {/* =====================================================
            GENERATED DATE
        ===================================================== */}

        <div
          style={{
            background: "white",
            padding: "20px",
            borderRadius: "10px",
            marginBottom: "30px",
            color: "#64748b",
          }}
        >
          <strong>Generated On:</strong>{" "}
          {new Date().toLocaleString()}
        </div>

      </div>
    </div>
  );
}

// ============================================================
// REPORT SECTION COMPONENT
// ============================================================

function ReportSection({ title, children }) {
  return (
    <section
      style={{
        background: "white",
        padding: "25px",
        borderRadius: "12px",
        marginBottom: "20px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
      }}
    >
      <h2
        style={{
          color: "#0f766e",
          marginTop: 0,
          marginBottom: "20px",
          fontSize: "21px",
        }}
      >
        {title}
      </h2>

      {children}
    </section>
  );
}

// ============================================================
// INFORMATION ROW
// ============================================================

function InfoRow({ label, value }) {
  const displayValue =
    value === null ||
    value === undefined ||
    value === ""
      ? "N/A"
      : value;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "220px 1fr",
        gap: "20px",
        padding: "11px 0",
        borderBottom: "1px solid #e5e7eb",
      }}
    >
      <strong
        style={{
          color: "#334155",
        }}
      >
        {label}
      </strong>

      <span
        style={{
          color: "#475569",
        }}
      >
        {displayValue}
      </span>
    </div>
  );
}