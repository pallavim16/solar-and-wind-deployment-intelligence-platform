import { useLocation } from "react-router-dom";
import jsPDF from "jspdf";

export default function ResourceReport() {
  const { state } = useLocation();

  // ==================================================
  // No report data
  // ==================================================
  if (!state) {
    return (
      <div style={{ padding: "30px" }}>
        <h2>No Report Data Available</h2>
        <p>
          Please go to the Sites page and click "Generate Resource Report".
        </p>
      </div>
    );
  }

  // ==================================================
  // Receive report data from Sites.jsx
  // ==================================================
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

    // AI Results
    prediction,
    score,
    rating,
    recommendations,
  } = state;

  // ==================================================
  // Generate PDF
  // ==================================================
  const downloadPDF = () => {
    const doc = new jsPDF();

    // ==================================================
    // PAGE 1 - SITE INFORMATION
    // ==================================================

    doc.setFontSize(18);
    doc.text(
      "Renewable Energy Resource Assessment Report",
      20,
      20
    );

    doc.setFontSize(12);

    doc.text("Site Information", 20, 35);

    doc.text(`Site Name : ${siteName || "N/A"}`, 20, 45);
    doc.text(`Latitude : ${latitude || "N/A"}`, 20, 55);
    doc.text(`Longitude : ${longitude || "N/A"}`, 20, 65);

    doc.text(`Location : ${location || "N/A"}`, 20, 75);
    doc.text(`Taluk : ${taluk || "N/A"}`, 20, 85);
    doc.text(`District : ${district || "N/A"}`, 20, 95);
    doc.text(`State : ${stateName || "N/A"}`, 20, 105);
    doc.text(`Country : ${country || "N/A"}`, 20, 115);

    // ==================================================
    // ENVIRONMENTAL DETAILS
    // ==================================================

    doc.text("Environmental Details", 20, 130);

    doc.text(
      `Temperature : ${temperature || "N/A"} °C`,
      20,
      140
    );

    doc.text(
      `Wind Speed : ${windSpeed || "N/A"} km/h`,
      20,
      150
    );

    doc.text(
      `Rainfall : ${rainfall || "N/A"} mm`,
      20,
      160
    );

    doc.text(
      `Solar Radiation : ${solarRadiation || "N/A"} W/m²`,
      20,
      170
    );

    doc.text(
      `Elevation : ${elevation || "N/A"} m`,
      20,
      180
    );

    // ==================================================
    // LAND INFORMATION
    // ==================================================

    doc.text("Land Information", 20, 195);

    doc.text(
      `Land Area : ${landArea || "N/A"} Acres`,
      20,
      205
    );

    doc.text(
      `Infrastructure : ${infrastructure || "N/A"}`,
      20,
      215
    );

    doc.text(
      `Ownership : ${ownership || "N/A"}`,
      20,
      225
    );

    // ==================================================
    // PAGE 2 - AI ASSESSMENT
    // ==================================================

    doc.addPage();

    doc.setFontSize(18);
    doc.text("AI Resource Assessment", 20, 20);

    doc.setFontSize(12);

    // AI Prediction
    doc.text(
      `AI Prediction : ${prediction || "N/A"}`,
      20,
      40
    );

    // Suitability Score
    doc.text(
      `Suitability Score : ${
        score !== undefined && score !== null
          ? score
          : "N/A"
      }`,
      20,
      50
    );

    // Rating
    doc.text(
      `Rating : ${rating || "N/A"}`,
      20,
      60
    );

    // ==================================================
    // RECOMMENDATIONS
    // ==================================================

    doc.text("Recommendations", 20, 80);

    let pdfRecommendations = [];

    if (Array.isArray(recommendations)) {
      pdfRecommendations = recommendations;
    } else if (typeof recommendations === "string") {
      pdfRecommendations = [recommendations];
    }

    // If recommendations were not supplied,
    // generate default recommendations based on prediction.
    if (pdfRecommendations.length === 0) {
      if (
        prediction &&
        prediction.toLowerCase() === "suitable"
      ) {
        pdfRecommendations = [
          "Suitable for Renewable Energy Deployment",
          "Good Solar Resource",
          "Wind Resource Available",
          "Site Recommended for Development",
        ];
      } else {
        pdfRecommendations = [
          "Site Not Recommended",
          "Consider another location for better efficiency.",
        ];
      }
    }

    let yPosition = 95;

    pdfRecommendations.forEach((recommendation) => {
      const lines = doc.splitTextToSize(
        `• ${recommendation}`,
        170
      );

      doc.text(lines, 20, yPosition);

      yPosition += lines.length * 7;
    });

    // ==================================================
    // GENERATED DATE
    // ==================================================

    doc.text(
      `Generated On : ${new Date().toLocaleString()}`,
      20,
      yPosition + 20
    );

    // ==================================================
    // SAVE PDF
    // ==================================================

    doc.save("Resource_Assessment_Report.pdf");
  };

  // ==================================================
  // REPORT PAGE
  // ==================================================

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "auto",
        padding: "30px",
      }}
    >
      <h1>
        🌍 Renewable Energy Resource Assessment Report
      </h1>

      <hr />

      {/* ==================================================
          SITE INFORMATION
      ================================================== */}

      <h2>📍 Site Information</h2>

      <p>
        <b>Site Name:</b> {siteName || "N/A"}
      </p>

      <p>
        <b>Latitude:</b> {latitude || "N/A"}
      </p>

      <p>
        <b>Longitude:</b> {longitude || "N/A"}
      </p>

      <p>
        <b>Location:</b> {location || "N/A"}
      </p>

      <p>
        <b>Taluk:</b> {taluk || "N/A"}
      </p>

      <p>
        <b>District:</b> {district || "N/A"}
      </p>

      <p>
        <b>State:</b> {stateName || "N/A"}
      </p>

      <p>
        <b>Country:</b> {country || "N/A"}
      </p>

      <hr />

      {/* ==================================================
          ENVIRONMENTAL DETAILS
      ================================================== */}

      <h2>🌤 Environmental Details</h2>

      <p>
        <b>Temperature:</b> {temperature || "N/A"} °C
      </p>

      <p>
        <b>Wind Speed:</b> {windSpeed || "N/A"} km/h
      </p>

      <p>
        <b>Rainfall:</b> {rainfall || "N/A"} mm
      </p>

      <p>
        <b>Solar Radiation:</b>{" "}
        {solarRadiation || "N/A"} W/m²
      </p>

      <p>
        <b>Elevation:</b> {elevation || "N/A"} m
      </p>

      <hr />

      {/* ==================================================
          LAND INFORMATION
      ================================================== */}

      <h2>🌱 Land Information</h2>

      <p>
        <b>Land Area:</b> {landArea || "N/A"} Acres
      </p>

      <p>
        <b>Infrastructure:</b>{" "}
        {infrastructure || "N/A"}
      </p>

      <p>
        <b>Ownership:</b> {ownership || "N/A"}
      </p>

      <hr />

      {/* ==================================================
          AI ASSESSMENT
      ================================================== */}

      <h2>🤖 AI Assessment</h2>

      <p>
        <b>AI Prediction:</b>{" "}
        {prediction || "N/A"}
      </p>

      <p>
        <b>Suitability Score:</b>{" "}
        {score !== undefined && score !== null
          ? score
          : "N/A"}
      </p>

      <p>
        <b>Rating:</b>{" "}
        {rating || "N/A"}
      </p>

      <hr />

      {/* ==================================================
          RECOMMENDATIONS
      ================================================== */}

      <h2>✅ Recommendations</h2>

      {Array.isArray(recommendations) &&
      recommendations.length > 0 ? (
        <ul>
          {recommendations.map(
            (recommendation, index) => (
              <li key={index}>
                {recommendation}
              </li>
            )
          )}
        </ul>
      ) : typeof recommendations === "string" &&
        recommendations.trim() !== "" ? (
        <ul>
          <li>{recommendations}</li>
        </ul>
      ) : prediction &&
        prediction.toLowerCase() === "suitable" ? (
        <ul>
          <li>
            Suitable for Renewable Energy Deployment
          </li>
          <li>Good Solar Resource</li>
          <li>Wind Resource Available</li>
          <li>
            Recommended for Development
          </li>
        </ul>
      ) : (
        <ul>
          <li>Site Not Recommended</li>
          <li>
            Choose another location for better
            efficiency.
          </li>
        </ul>
      )}

      {/* ==================================================
          DOWNLOAD PDF
      ================================================== */}

      <button
        onClick={downloadPDF}
        style={{
          background: "#2563eb",
          color: "white",
          border: "none",
          padding: "12px 20px",
          borderRadius: "8px",
          cursor: "pointer",
          marginTop: "20px",
        }}
      >
        📄 Download PDF Report
      </button>
    </div>
  );
}