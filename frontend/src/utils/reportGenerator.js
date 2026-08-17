import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

// ============================================================
// Helper
// ============================================================

const safeValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "N/A";
  }

  return value;
};


// ============================================================
// PDF REPORT
// ============================================================

export function generatePDFReport(site) {
  const doc = new jsPDF();

  const siteName = safeValue(site.site_name);

  // ----------------------------------------------------------
  // Title
  // ----------------------------------------------------------

  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");

  doc.text(
    "RENEWABLE ENERGY SITE",
    105,
    18,
    { align: "center" }
  );

  doc.text(
    "ASSESSMENT REPORT",
    105,
    28,
    { align: "center" }
  );

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");

  doc.text(
    `Site: ${siteName}`,
    105,
    37,
    { align: "center" }
  );

  // ==========================================================
  // 1. PROJECT INFORMATION
  // ==========================================================

  doc.setFontSize(15);
  doc.setFont("helvetica", "bold");

  doc.text("1. Project Information", 14, 50);

  autoTable(doc, {
    startY: 55,

    head: [
      ["Parameter", "Value"]
    ],

    body: [
      [
        "Project ID",
        safeValue(site.project_id)
      ],

      [
        "Project / Site Name",
        safeValue(site.site_name)
      ],
    ],
  });


  // ==========================================================
  // 2. SITE INFORMATION
  // ==========================================================

  let y = doc.lastAutoTable.finalY + 12;

  doc.setFontSize(15);

  doc.text("2. Site Information", 14, y);

  autoTable(doc, {
    startY: y + 5,

    head: [
      ["Parameter", "Value"]
    ],

    body: [
      [
        "Site Name",
        safeValue(site.site_name)
      ],

      [
        "Land Area",
        `${safeValue(site.land_area)} acres`
      ],

      [
        "Elevation",
        `${safeValue(site.elevation)} m`
      ],

      [
        "Infrastructure",
        safeValue(site.infrastructure)
      ],

      [
        "Land Ownership",
        safeValue(site.land_ownership)
      ],
    ],
  });


  // ==========================================================
  // 3. GEOGRAPHIC INFORMATION
  // ==========================================================

  y = doc.lastAutoTable.finalY + 12;

  doc.text("3. Geographic Information", 14, y);

  autoTable(doc, {
    startY: y + 5,

    head: [
      ["Parameter", "Value"]
    ],

    body: [
      [
        "Location",
        safeValue(site.location)
      ],

      [
        "Taluk",
        safeValue(site.taluk)
      ],

      [
        "District",
        safeValue(site.district)
      ],

      [
        "State",
        safeValue(site.state)
      ],

      [
        "Country",
        safeValue(site.country)
      ],

      [
        "Latitude",
        safeValue(site.latitude)
      ],

      [
        "Longitude",
        safeValue(site.longitude)
      ],

      [
        "Elevation",
        `${safeValue(site.elevation)} m`
      ],
    ],
  });


  // ==========================================================
  // 4. ENVIRONMENTAL CONDITIONS
  // ==========================================================

  y = doc.lastAutoTable.finalY + 12;

  doc.text("4. Environmental Conditions", 14, y);

  autoTable(doc, {
    startY: y + 5,

    head: [
      ["Parameter", "Value"]
    ],

    body: [
      [
        "Temperature",
        `${safeValue(site.temperature)} °C`
      ],

      [
        "Wind Speed",
        `${safeValue(site.wind_speed)} m/s`
      ],

      [
        "Rainfall",
        `${safeValue(site.rainfall)} mm`
      ],

      [
        "Solar Radiation",
        safeValue(site.solar_radiation)
      ],
    ],
  });


  // ==========================================================
  // 5. SOLAR POTENTIAL
  // ==========================================================

  y = doc.lastAutoTable.finalY + 12;

  doc.text("5. Solar Potential", 14, y);

  let solarPotential = "Moderate";

  if (
    Number(site.solar_radiation) >= 700
  ) {
    solarPotential = "Excellent";
  }
  else if (
    Number(site.solar_radiation) >= 500
  ) {
    solarPotential = "Good";
  }

  autoTable(doc, {
    startY: y + 5,

    head: [
      ["Parameter", "Assessment"]
    ],

    body: [
      [
        "Solar Radiation",
        safeValue(site.solar_radiation)
      ],

      [
        "Solar Potential",
        solarPotential
      ],

      [
        "Solar Assessment",
        "Solar resource evaluated using the available solar radiation data."
      ],
    ],
  });


  // ==========================================================
  // 6. WIND POTENTIAL
  // ==========================================================

  y = doc.lastAutoTable.finalY + 12;

  doc.text("6. Wind Potential", 14, y);

  let windPotential = "Low";

  if (Number(site.wind_speed) >= 8) {
    windPotential = "Good";
  }
  else if (Number(site.wind_speed) >= 5) {
    windPotential = "Moderate";
  }

  autoTable(doc, {
    startY: y + 5,

    head: [
      ["Parameter", "Assessment"]
    ],

    body: [
      [
        "Wind Speed",
        `${safeValue(site.wind_speed)} m/s`
      ],

      [
        "Wind Potential",
        windPotential
      ],

      [
        "Wind Assessment",
        "Wind resource evaluated using the available wind-speed data."
      ],
    ],
  });


  // ==========================================================
  // 7. AI SUITABILITY PREDICTION
  // ==========================================================

  y = doc.lastAutoTable.finalY + 12;

  doc.text(
    "7. AI Suitability Prediction",
    14,
    y
  );

  autoTable(doc, {
    startY: y + 5,

    head: [
      ["Parameter", "Value"]
    ],

    body: [
      [
        "Prediction",
        safeValue(site.prediction)
      ],

      [
        "Suitability Score",
        `${safeValue(site.score)}%`
      ],

      [
        "Rating",
        safeValue(site.rating)
      ],
    ],
  });


  // ==========================================================
  // 8. ENERGY FORECAST
  // ==========================================================

  y = doc.lastAutoTable.finalY + 12;

  doc.text(
    "8. Energy Forecast",
    14,
    y
  );

  autoTable(doc, {
    startY: y + 5,

    head: [
      ["Parameter", "Value"]
    ],

    body: [
      [
        "Estimated Energy",
        safeValue(site.energy_forecast)
      ],

      [
        "Forecast Basis",
        "Estimated using available renewable resource and site characteristics."
      ],
    ],
  });


  // ==========================================================
  // 9. FEASIBILITY ANALYSIS
  // ==========================================================

  y = doc.lastAutoTable.finalY + 12;

  doc.text(
    "9. Feasibility Analysis",
    14,
    y
  );

  const score = Number(site.score) || 0;

  let feasibility = "Low";

  if (score >= 70) {
    feasibility = "High";
  }
  else if (score >= 50) {
    feasibility = "Moderate";
  }

  autoTable(doc, {
    startY: y + 5,

    head: [
      ["Factor", "Assessment"]
    ],

    body: [
      [
        "Land Feasibility",
        Number(site.land_area) >= 10
          ? "Suitable"
          : "Limited"
      ],

      [
        "Infrastructure",
        safeValue(site.infrastructure)
      ],

      [
        "Environmental Conditions",
        Number(site.rainfall) <= 300
          ? "Favorable"
          : "Requires further assessment"
      ],

      [
        "Overall Feasibility",
        feasibility
      ],
    ],
  });


  // ==========================================================
  // 10. INVESTMENT RECOMMENDATION
  // ==========================================================

  y = doc.lastAutoTable.finalY + 12;

  doc.text(
    "10. Investment Recommendation",
    14,
    y
  );

  let investment;

  if (score >= 80) {
    investment =
      "High investment potential. The site is strongly recommended for further development.";
  }
  else if (score >= 60) {
    investment =
      "Moderate investment potential. Detailed technical and financial assessment is recommended.";
  }
  else {
    investment =
      "Low investment potential. Further evaluation is required before investment.";
  }

  autoTable(doc, {
    startY: y + 5,

    head: [
      ["Investment Assessment"]
    ],

    body: [
      [investment]
    ],
  });


  // ==========================================================
  // 11. FINAL RECOMMENDATION
  // ==========================================================

  y = doc.lastAutoTable.finalY + 12;

  doc.text(
    "11. Final Recommendation",
    14,
    y
  );

  let recommendation;

  if (
    site.prediction === "Suitable" &&
    score >= 70
  ) {
    recommendation =
      "The site is recommended for renewable energy development, subject to detailed technical, financial, environmental and regulatory assessment.";
  }
  else if (
    site.prediction === "Suitable"
  ) {
    recommendation =
      "The site shows potential for renewable energy development, but additional feasibility assessment is recommended.";
  }
  else {
    recommendation =
      "The site is not currently recommended for immediate development and requires further evaluation.";
  }

  autoTable(doc, {
    startY: y + 5,

    head: [
      ["Final Recommendation"]
    ],

    body: [
      [recommendation]
    ],
  });


  // ==========================================================
  // FOOTER
  // ==========================================================

  const pageCount =
    doc.internal.getNumberOfPages();

  for (
    let i = 1;
    i <= pageCount;
    i++
  ) {

    doc.setPage(i);

    doc.setFontSize(9);

    doc.setFont(
      "helvetica",
      "normal"
    );

    doc.text(
      `Solar & Wind Deployment Intelligence Platform | Page ${i} of ${pageCount}`,
      105,
      290,
      {
        align: "center",
      }
    );
  }


  // ==========================================================
  // DOWNLOAD PDF
  // ==========================================================

  const filename =
    `${String(siteName)
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9_-]/g, "")}_Site_Assessment_Report.pdf`;

  doc.save(filename);
}



// ============================================================
// EXCEL REPORT
// ============================================================

export function generateExcelReport(site) {

  const score = Number(site.score) || 0;

  let feasibility = "Low";

  if (score >= 70) {
    feasibility = "High";
  }
  else if (score >= 50) {
    feasibility = "Moderate";
  }


  let investment = "Low";

  if (score >= 80) {
    investment = "High";
  }
  else if (score >= 60) {
    investment = "Moderate";
  }


  const reportData = [

    // Project
    {
      Section: "Project Information",
      Parameter: "Project ID",
      Value: safeValue(site.project_id),
    },

    {
      Section: "Project Information",
      Parameter: "Site Name",
      Value: safeValue(site.site_name),
    },


    // Site
    {
      Section: "Site Information",
      Parameter: "Land Area (Acres)",
      Value: safeValue(site.land_area),
    },

    {
      Section: "Site Information",
      Parameter: "Elevation (m)",
      Value: safeValue(site.elevation),
    },

    {
      Section: "Site Information",
      Parameter: "Infrastructure",
      Value: safeValue(site.infrastructure),
    },

    {
      Section: "Site Information",
      Parameter: "Land Ownership",
      Value: safeValue(site.land_ownership),
    },


    // Geographic
    {
      Section: "Geographic Information",
      Parameter: "Location",
      Value: safeValue(site.location),
    },

    {
      Section: "Geographic Information",
      Parameter: "Taluk",
      Value: safeValue(site.taluk),
    },

    {
      Section: "Geographic Information",
      Parameter: "District",
      Value: safeValue(site.district),
    },

    {
      Section: "Geographic Information",
      Parameter: "State",
      Value: safeValue(site.state),
    },

    {
      Section: "Geographic Information",
      Parameter: "Country",
      Value: safeValue(site.country),
    },

    {
      Section: "Geographic Information",
      Parameter: "Latitude",
      Value: safeValue(site.latitude),
    },

    {
      Section: "Geographic Information",
      Parameter: "Longitude",
      Value: safeValue(site.longitude),
    },


    // Environmental
    {
      Section: "Environmental Conditions",
      Parameter: "Temperature (°C)",
      Value: safeValue(site.temperature),
    },

    {
      Section: "Environmental Conditions",
      Parameter: "Wind Speed (m/s)",
      Value: safeValue(site.wind_speed),
    },

    {
      Section: "Environmental Conditions",
      Parameter: "Rainfall (mm)",
      Value: safeValue(site.rainfall),
    },

    {
      Section: "Environmental Conditions",
      Parameter: "Solar Radiation",
      Value: safeValue(site.solar_radiation),
    },


    // Solar
    {
      Section: "Solar Potential",
      Parameter: "Solar Resource",
      Value: safeValue(site.solar_radiation),
    },


    // Wind
    {
      Section: "Wind Potential",
      Parameter: "Wind Resource",
      Value: safeValue(site.wind_speed),
    },


    // AI
    {
      Section: "AI Suitability Prediction",
      Parameter: "Prediction",
      Value: safeValue(site.prediction),
    },

    {
      Section: "AI Suitability Prediction",
      Parameter: "Suitability Score (%)",
      Value: safeValue(site.score),
    },

    {
      Section: "AI Suitability Prediction",
      Parameter: "Rating",
      Value: safeValue(site.rating),
    },


    // Energy
    {
      Section: "Energy Forecast",
      Parameter: "Estimated Energy",
      Value: safeValue(site.energy_forecast),
    },


    // Feasibility
    {
      Section: "Feasibility Analysis",
      Parameter: "Overall Feasibility",
      Value: feasibility,
    },


    // Investment
    {
      Section: "Investment Recommendation",
      Parameter: "Investment Potential",
      Value: investment,
    },


    // Final
    {
      Section: "Final Recommendation",
      Parameter: "Recommendation",

      Value:
        site.prediction === "Suitable"
          ? "Recommended subject to detailed assessment"
          : "Further evaluation required",
    },

  ];


  // Create worksheet
  const worksheet =
    XLSX.utils.json_to_sheet(
      reportData
    );


  // Set column widths
  worksheet["!cols"] = [
    {
      wch: 30,
    },

    {
      wch: 35,
    },

    {
      wch: 60,
    },
  ];


  // Create workbook
  const workbook =
    XLSX.utils.book_new();


  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Site Assessment"
  );


  // Download
  const filename =
    `${String(site.site_name || "Site")
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9_-]/g, "")}_Assessment_Report.xlsx`;

  XLSX.writeFile(
    workbook,
    filename
  );
}