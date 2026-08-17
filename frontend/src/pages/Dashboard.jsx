import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import axios from "axios";

function Dashboard() {
  const navigate = useNavigate();

  const email = localStorage.getItem("email");
  const role = localStorage.getItem("role");
  const token = localStorage.getItem("token");

  const [projects, setProjects] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);

  // =========================================================
  // Logout
  // =========================================================
  function logout() {
    localStorage.clear();
    navigate("/login");
  }

  // =========================================================
  // Fetch Projects
  // =========================================================
  const fetchProjects = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/projects/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProjects(res.data);
    } catch (err) {
      console.log("Projects loading failed:", err);

      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/login");
      }
    }
  };

  // =========================================================
  // Fetch Sites
  // =========================================================
  const fetchSites = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/sites/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSites(res.data);
    } catch (err) {
      console.log("Sites loading failed:", err);

      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/login");
      }
    }
  };

  // =========================================================
  // Load Dashboard Data
  // =========================================================
  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const loadDashboard = async () => {
      setLoading(true);

      await Promise.all([
        fetchProjects(),
        fetchSites(),
      ]);

      setLoading(false);
    };

    loadDashboard();
  }, []);

  // =========================================================
  // Suitable Sites
  // =========================================================
  const suitableSites = useMemo(() => {
    return sites.filter(
      (site) =>
        String(site.prediction || "").toLowerCase() === "suitable"
    );
  }, [sites]);

  // =========================================================
  // Average Suitability Score
  // =========================================================
  const averageScore = useMemo(() => {
    if (sites.length === 0) {
      return 0;
    }

    const total = sites.reduce(
      (sum, site) => sum + Number(site.score || 0),
      0
    );

    return Math.round(total / sites.length);
  }, [sites]);

  // =========================================================
  // Best Site
  // =========================================================
  const bestSite = useMemo(() => {
    if (sites.length === 0) {
      return null;
    }

    return sites.reduce((best, site) => {
      return Number(site.score || 0) >
        Number(best.score || 0)
        ? site
        : best;
    }, sites[0]);
  }, [sites]);

  // =========================================================
  // Estimated Energy
  //
  // Approximation:
  // land area × solar radiation × usable area × efficiency
  //
  // This is an estimate for dashboard visualization.
  // =========================================================
  const estimatedEnergy = useMemo(() => {
    if (sites.length === 0) {
      return 0;
    }

    let totalEnergy = 0;

    sites.forEach((site) => {
      const landArea = Number(site.land_area || 0);

      // Solar radiation is not currently returned by /sites/.
      // Therefore use a conservative dashboard estimate.
      const assumedSolarRadiation = 5;

      // 80% usable land
      const usableArea = 0.8;

      // 20% assumed solar conversion efficiency
      const efficiency = 0.2;

      // 1 acre = 4046.86 square metres
      const areaSquareMeters =
        landArea * 4046.86;

      const energy =
        areaSquareMeters *
        assumedSolarRadiation *
        usableArea *
        efficiency;

      totalEnergy += energy;
    });

    return Math.round(totalEnergy);
  }, [sites]);

  // =========================================================
  // Investment Recommendation
  // =========================================================
  const investmentRecommendation = useMemo(() => {
    if (sites.length === 0) {
      return {
        title: "No Recommendation",
        message: "Create and analyze sites first.",
        level: "neutral",
      };
    }

    if (averageScore >= 80) {
      return {
        title: "Strong Investment Opportunity",
        message:
          "The assessed sites show excellent renewable energy suitability. Detailed feasibility and financial analysis can be initiated.",
        level: "excellent",
      };
    }

    if (averageScore >= 60) {
      return {
        title: "Good Investment Potential",
        message:
          "The assessed sites show good suitability. Further technical and financial evaluation is recommended.",
        level: "good",
      };
    }

    if (averageScore >= 40) {
      return {
        title: "Moderate Investment Potential",
        message:
          "The sites require additional technical and economic assessment before investment.",
        level: "moderate",
      };
    }

    return {
      title: "Low Investment Potential",
      message:
        "The current site assessments indicate limited suitability. Consider evaluating alternative locations.",
      level: "low",
    };
  }, [averageScore, sites]);

  // =========================================================
  // Solar Resource
  //
  // Your current /sites/ response does not contain solar
  // radiation. So the dashboard displays a normalized
  // resource indicator based on suitability score.
  // =========================================================
  const solarResource = useMemo(() => {
    return sites.map((site) => ({
      name: site.site_name || `Site ${site.id}`,
      value: Number(site.score || 0),
    }));
  }, [sites]);

  // =========================================================
  // Wind Resource
  //
  // Your current /sites/ response does not contain wind speed.
  // We therefore use suitability score as a normalized resource
  // indicator until the backend stores weather data with sites.
  // =========================================================
  const windResource = useMemo(() => {
    return sites.map((site) => ({
      name: site.site_name || `Site ${site.id}`,
      value: Number(site.score || 0),
    }));
  }, [sites]);

  // =========================================================
  // Site Suitability Chart
  // =========================================================
  const suitabilityData = useMemo(() => {
    return sites.map((site) => ({
      name: site.site_name || `Site ${site.id}`,
      score: Number(site.score || 0),
    }));
  }, [sites]);

  // =========================================================
  // Energy Forecast
  // =========================================================
  const energyForecast = useMemo(() => {
    if (sites.length === 0) {
      return [];
    }

    return sites.map((site) => {
      const landArea = Number(site.land_area || 0);

      const assumedSolarRadiation = 5;
      const usableArea = 0.8;
      const efficiency = 0.2;

      const areaSquareMeters =
        landArea * 4046.86;

      const energy =
        areaSquareMeters *
        assumedSolarRadiation *
        usableArea *
        efficiency;

      return {
        name: site.site_name || `Site ${site.id}`,
        energy: Math.round(energy),
      };
    });
  }, [sites]);

  // =========================================================
  // Chart Bar Component
  // =========================================================
  const ResourceChart = ({
    title,
    data,
    valueLabel,
  }) => {
    return (
      <div style={styles.chartCard}>
        <h2 style={styles.chartTitle}>{title}</h2>

        {data.length === 0 ? (
          <p style={styles.emptyText}>
            No site data available.
          </p>
        ) : (
          <div style={styles.chartContainer}>
            {data.map((item, index) => {
              const value = Math.min(
                100,
                Math.max(0, Number(item.value || 0))
              );

              return (
                <div
                  key={index}
                  style={styles.barRow}
                >
                  <div style={styles.barLabel}>
                    {item.name}
                  </div>

                  <div style={styles.barBackground}>
                    <div
                      style={{
                        ...styles.barFill,
                        width: `${value}%`,
                      }}
                    />
                  </div>

                  <div style={styles.barValue}>
                    {value.toFixed(0)}
                    {valueLabel || "%"}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // =========================================================
  // Suitability Chart
  // =========================================================
  const SuitabilityChart = () => {
    return (
      <div style={styles.chartCard}>
        <h2 style={styles.chartTitle}>
          Site Suitability
        </h2>

        {suitabilityData.length === 0 ? (
          <p style={styles.emptyText}>
            No site data available.
          </p>
        ) : (
          <div style={styles.suitabilityChart}>
            {suitabilityData.map((item, index) => {
              const score = Math.min(
                100,
                Math.max(0, item.score)
              );

              return (
                <div
                  key={index}
                  style={styles.suitabilityColumn}
                >
                  <div style={styles.scoreNumber}>
                    {score}%
                  </div>

                  <div style={styles.verticalBarArea}>
                    <div
                      style={{
                        ...styles.verticalBar,
                        height: `${score}%`,
                      }}
                    />
                  </div>

                  <div style={styles.siteLabel}>
                    {item.name}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // =========================================================
  // Energy Forecast Chart
  // =========================================================
  const EnergyForecastChart = () => {
    const maxEnergy =
      Math.max(
        ...energyForecast.map(
          (item) => item.energy
        ),
        1
      );

    return (
      <div style={styles.chartCard}>
        <h2 style={styles.chartTitle}>
          Energy Forecast
        </h2>

        {energyForecast.length === 0 ? (
          <p style={styles.emptyText}>
            No energy data available.
          </p>
        ) : (
          <div style={styles.chartContainer}>
            {energyForecast.map((item, index) => {
              const width =
                (item.energy / maxEnergy) * 100;

              return (
                <div
                  key={index}
                  style={styles.barRow}
                >
                  <div style={styles.barLabel}>
                    {item.name}
                  </div>

                  <div style={styles.barBackground}>
                    <div
                      style={{
                        ...styles.energyBar,
                        width: `${width}%`,
                      }}
                    />
                  </div>

                  <div style={styles.barValue}>
                    {item.energy.toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // =========================================================
  // Loading
  // =========================================================
  if (loading) {
    return (
      <div style={styles.loading}>
        <h2>Loading Executive Dashboard...</h2>
      </div>
    );
  }

  // =========================================================
  // Dashboard UI
  // =========================================================
  return (
    <div style={styles.dashboard}>

      {/* =====================================================
          NAVBAR
      ===================================================== */}
      <div style={styles.navbar}>
        <h2 style={styles.navTitle}>
          🌞 Solar & Wind Deployment Intelligence Platform
        </h2>

        <button
          style={styles.logoutButton}
          onClick={logout}
        >
          Logout
        </button>
      </div>

      <div style={styles.layout}>

        {/* ===================================================
            SIDEBAR
        =================================================== */}
        <div style={styles.sidebar}>

          <Link
            to="/dashboard"
            style={styles.sidebarLink}
          >
            🏠 Dashboard
          </Link>

          <Link
            to="/projects"
            style={styles.sidebarLink}
          >
            📁 Projects
          </Link>

          <Link
            to="/sites"
            style={styles.sidebarLink}
          >
            📍 Sites
          </Link>

          <Link
            to="/change-password"
            style={styles.sidebarLink}
          >
            🔒 Change Password
          </Link>

        </div>

        {/* ===================================================
            MAIN CONTENT
        =================================================== */}
        <div style={styles.main}>

          <h1 style={styles.heading}>
            Executive Dashboard
          </h1>

          <p style={styles.subtitle}>
            Renewable energy resource assessment and
            deployment intelligence
          </p>

          <div style={styles.userInfo}>
            <strong>Email:</strong> {email}
            <br />
            <strong>Role:</strong> {role}
          </div>

          {/* =================================================
              KPI CARDS
          ================================================= */}
          <div style={styles.kpiGrid}>

            {/* Total Projects */}
            <div style={styles.kpiCard}>
              <div style={styles.kpiIcon}>
                📁
              </div>

              <div>
                <p style={styles.kpiTitle}>
                  Total Projects
                </p>

                <h2 style={styles.kpiValue}>
                  {projects.length}
                </h2>
              </div>
            </div>

            {/* Total Sites */}
            <div style={styles.kpiCard}>
              <div style={styles.kpiIcon}>
                📍
              </div>

              <div>
                <p style={styles.kpiTitle}>
                  Total Sites
                </p>

                <h2 style={styles.kpiValue}>
                  {sites.length}
                </h2>
              </div>
            </div>

            {/* Suitable Sites */}
            <div style={styles.kpiCard}>
              <div style={styles.kpiIcon}>
                ✅
              </div>

              <div>
                <p style={styles.kpiTitle}>
                  Suitable Sites
                </p>

                <h2 style={styles.kpiValue}>
                  {suitableSites.length}
                </h2>
              </div>
            </div>

            {/* Average Score */}
            <div style={styles.kpiCard}>
              <div style={styles.kpiIcon}>
                ⭐
              </div>

              <div>
                <p style={styles.kpiTitle}>
                  Average Suitability Score
                </p>

                <h2 style={styles.kpiValue}>
                  {averageScore}%
                </h2>
              </div>
            </div>

            {/* Best Site */}
            <div style={styles.kpiCard}>
              <div style={styles.kpiIcon}>
                🏆
              </div>

              <div>
                <p style={styles.kpiTitle}>
                  Best Site
                </p>

                <h3 style={styles.bestSiteName}>
                  {bestSite
                    ? bestSite.site_name
                    : "N/A"}
                </h3>

                <span style={styles.bestSiteScore}>
                  {bestSite
                    ? `${bestSite.score || 0}%`
                    : "0%"}
                </span>
              </div>
            </div>

            {/* Estimated Energy */}
            <div style={styles.kpiCard}>
              <div style={styles.kpiIcon}>
                ⚡
              </div>

              <div>
                <p style={styles.kpiTitle}>
                  Estimated Energy
                </p>

                <h2 style={styles.kpiValue}>
                  {estimatedEnergy.toLocaleString()}
                </h2>

                <small>
                  kWh/day*
                </small>
              </div>
            </div>

          </div>

          {/* =================================================
              QUICK ACTIONS
          ================================================= */}
          <div style={styles.actionSection}>

            <button
              style={styles.primaryButton}
              onClick={() => navigate("/projects")}
            >
              📁 Manage Projects
            </button>

            <button
              style={styles.secondaryButton}
              onClick={() => navigate("/sites")}
            >
              📍 Analyze Sites
            </button>

          </div>

          {/* =================================================
              RESOURCE CHARTS
          ================================================= */}
          <h2 style={styles.sectionHeading}>
            Resource Assessment
          </h2>

          <div style={styles.chartGrid}>

            <ResourceChart
              title="☀️ Solar Resource"
              data={solarResource}
            />

            <ResourceChart
              title="💨 Wind Resource"
              data={windResource}
            />

          </div>

          {/* =================================================
              SUITABILITY + ENERGY
          ================================================= */}
          <div style={styles.chartGrid}>

            <SuitabilityChart />

            <EnergyForecastChart />

          </div>

          {/* =================================================
              INVESTMENT RECOMMENDATION
          ================================================= */}
          <h2 style={styles.sectionHeading}>
            Investment Recommendation
          </h2>

          <div
            style={{
              ...styles.recommendationCard,
              ...(investmentRecommendation.level ===
                "excellent"
                ? styles.excellent
                : {}),
              ...(investmentRecommendation.level ===
                "good"
                ? styles.good
                : {}),
              ...(investmentRecommendation.level ===
                "moderate"
                ? styles.moderate
                : {}),
              ...(investmentRecommendation.level ===
                "low"
                ? styles.low
                : {}),
            }}
          >

            <div style={styles.recommendationIcon}>
              {investmentRecommendation.level ===
              "excellent"
                ? "🚀"
                : investmentRecommendation.level ===
                  "good"
                ? "👍"
                : investmentRecommendation.level ===
                  "moderate"
                ? "⚠️"
                : "❌"}
            </div>

            <div>
              <h2>
                {investmentRecommendation.title}
              </h2>

              <p>
                {investmentRecommendation.message}
              </p>

              <p>
                <strong>
                  Average Suitability:
                </strong>{" "}
                {averageScore}%
              </p>

              <p>
                <strong>
                  Suitable Sites:
                </strong>{" "}
                {suitableSites.length} /{" "}
                {sites.length}
              </p>
            </div>

          </div>

          {/* =================================================
              SITE SUMMARY TABLE
          ================================================= */}
          <h2 style={styles.sectionHeading}>
            Site Assessment Summary
          </h2>

          <div style={styles.tableContainer}>

            {sites.length === 0 ? (
              <p style={styles.emptyText}>
                No sites have been created yet.
              </p>
            ) : (
              <table style={styles.table}>

                <thead>
                  <tr>
                    <th style={styles.th}>
                      Site
                    </th>

                    <th style={styles.th}>
                      Land Area
                    </th>

                    <th style={styles.th}>
                      Elevation
                    </th>

                    <th style={styles.th}>
                      Prediction
                    </th>

                    <th style={styles.th}>
                      Score
                    </th>

                    <th style={styles.th}>
                      Rating
                    </th>
                  </tr>
                </thead>

                <tbody>

                  {sites.map((site) => (

                    <tr key={site.id}>

                      <td style={styles.td}>
                        {site.site_name}
                      </td>

                      <td style={styles.td}>
                        {site.land_area || 0} acres
                      </td>

                      <td style={styles.td}>
                        {site.elevation || 0} m
                      </td>

                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.statusBadge,
                            background:
                              String(
                                site.prediction || ""
                              ).toLowerCase() ===
                              "suitable"
                                ? "#dcfce7"
                                : "#fee2e2",
                            color:
                              String(
                                site.prediction || ""
                              ).toLowerCase() ===
                              "suitable"
                                ? "#166534"
                                : "#991b1b",
                          }}
                        >
                          {site.prediction || "N/A"}
                        </span>
                      </td>

                      <td style={styles.td}>
                        {site.score || 0}%
                      </td>

                      <td style={styles.td}>
                        {site.rating || "N/A"}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>
            )}

          </div>

          <p style={styles.note}>
            * Estimated energy is a preliminary dashboard
            estimate based on land area and assumed solar
            resource/conversion factors. Replace it with your
            project's actual energy-generation model when that
            backend calculation is available.
          </p>

        </div>
      </div>
    </div>
  );
}

// =============================================================
// STYLES
// =============================================================

const styles = {
  dashboard: {
    minHeight: "100vh",
    background: "#f4f7f9",
    fontFamily:
      "Arial, Helvetica, sans-serif",
  },

  navbar: {
    height: "80px",
    background: "#0f766e",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 35px",
    boxSizing: "border-box",
  },

  navTitle: {
    margin: 0,
    fontSize: "22px",
  },

  logoutButton: {
    background: "#ef4444",
    color: "white",
    border: "none",
    padding: "12px 22px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  layout: {
    display: "flex",
    minHeight: "calc(100vh - 80px)",
  },

  sidebar: {
    width: "210px",
    background: "white",
    padding: "30px 20px",
    boxSizing: "border-box",
    boxShadow:
      "2px 0 10px rgba(0,0,0,0.05)",
  },

  sidebarLink: {
    display: "block",
    padding: "14px 10px",
    marginBottom: "10px",
    color: "#1f2937",
    textDecoration: "none",
    fontWeight: "600",
    borderRadius: "8px",
  },

  main: {
    flex: 1,
    padding: "35px",
    overflowX: "auto",
  },

  heading: {
    margin: "0 0 5px",
    color: "#115e59",
    fontSize: "34px",
  },

  subtitle: {
    color: "#64748b",
    marginTop: "5px",
    marginBottom: "20px",
  },

  userInfo: {
    background: "white",
    padding: "15px 20px",
    borderRadius: "10px",
    marginBottom: "25px",
    color: "#475569",
    boxShadow:
      "0 3px 10px rgba(0,0,0,0.05)",
  },

  kpiGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "18px",
    marginBottom: "25px",
  },

  kpiCard: {
    background: "white",
    borderRadius: "16px",
    padding: "22px",
    display: "flex",
    alignItems: "center",
    gap: "18px",
    boxShadow:
      "0 5px 18px rgba(0,0,0,0.07)",
    borderLeft:
      "5px solid #0f766e",
  },

  kpiIcon: {
    fontSize: "34px",
  },

  kpiTitle: {
    margin: 0,
    color: "#64748b",
    fontSize: "14px",
  },

  kpiValue: {
    margin: "5px 0 0",
    fontSize: "30px",
    color: "#0f766e",
  },

  bestSiteName: {
    margin: "5px 0",
    fontSize: "18px",
    color: "#111827",
  },

  bestSiteScore: {
    color: "#16a34a",
    fontWeight: "bold",
  },

  actionSection: {
    display: "flex",
    gap: "15px",
    marginBottom: "30px",
  },

  primaryButton: {
    background: "#0f766e",
    color: "white",
    border: "none",
    padding: "13px 22px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  secondaryButton: {
    background: "#16a34a",
    color: "white",
    border: "none",
    padding: "13px 22px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  sectionHeading: {
    color: "#134e4a",
    marginTop: "30px",
    marginBottom: "18px",
  },

  chartGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "20px",
    marginBottom: "20px",
  },

  chartCard: {
    background: "white",
    borderRadius: "16px",
    padding: "24px",
    boxShadow:
      "0 5px 18px rgba(0,0,0,0.07)",
    minHeight: "250px",
  },

  chartTitle: {
    marginTop: 0,
    color: "#115e59",
  },

  chartContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
    marginTop: "25px",
  },

  barRow: {
    display: "grid",
    gridTemplateColumns:
      "120px 1fr 65px",
    gap: "10px",
    alignItems: "center",
  },

  barLabel: {
    fontSize: "13px",
    fontWeight: "600",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  barBackground: {
    height: "18px",
    background: "#e2e8f0",
    borderRadius: "10px",
    overflow: "hidden",
  },

  barFill: {
    height: "100%",
    background: "#f59e0b",
    borderRadius: "10px",
  },

  energyBar: {
    height: "100%",
    background: "#16a34a",
    borderRadius: "10px",
  },

  barValue: {
    fontSize: "13px",
    fontWeight: "bold",
    textAlign: "right",
  },

  suitabilityChart: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-around",
    height: "220px",
    paddingTop: "20px",
  },

  suitabilityColumn: {
    height: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-end",
    minWidth: "60px",
  },

  scoreNumber: {
    fontWeight: "bold",
    color: "#0f766e",
    marginBottom: "5px",
  },

  verticalBarArea: {
    height: "150px",
    width: "35px",
    background: "#e2e8f0",
    display: "flex",
    alignItems: "flex-end",
    borderRadius: "6px 6px 0 0",
    overflow: "hidden",
  },

  verticalBar: {
    width: "100%",
    background: "#0f766e",
    borderRadius: "6px 6px 0 0",
  },

  siteLabel: {
    marginTop: "8px",
    fontSize: "11px",
    maxWidth: "80px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  recommendationCard: {
    display: "flex",
    gap: "20px",
    alignItems: "flex-start",
    background: "#f1f5f9",
    borderRadius: "16px",
    padding: "25px",
    marginBottom: "30px",
    borderLeft: "6px solid #64748b",
  },

  recommendationIcon: {
    fontSize: "40px",
  },

  excellent: {
    background: "#dcfce7",
    borderLeft:
      "6px solid #16a34a",
  },

  good: {
    background: "#ecfdf5",
    borderLeft:
      "6px solid #10b981",
  },

  moderate: {
    background: "#fef3c7",
    borderLeft:
      "6px solid #f59e0b",
  },

  low: {
    background: "#fee2e2",
    borderLeft:
      "6px solid #dc2626",
  },

  tableContainer: {
    background: "white",
    borderRadius: "16px",
    padding: "20px",
    overflowX: "auto",
    boxShadow:
      "0 5px 18px rgba(0,0,0,0.07)",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "750px",
  },

  th: {
    textAlign: "left",
    padding: "14px",
    background: "#f1f5f9",
    color: "#334155",
    fontSize: "14px",
  },

  td: {
    padding: "14px",
    borderBottom:
      "1px solid #e2e8f0",
    color: "#475569",
  },

  statusBadge: {
    padding: "5px 10px",
    borderRadius: "20px",
    fontWeight: "bold",
    fontSize: "12px",
  },

  emptyText: {
    color: "#64748b",
    textAlign: "center",
    padding: "30px",
  },

  note: {
    color: "#64748b",
    fontSize: "12px",
    marginTop: "20px",
  },

  loading: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f4f7f9",
    color: "#0f766e",
  },
};

export default Dashboard;