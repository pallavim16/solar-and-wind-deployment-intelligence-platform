import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Projects() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [region, setRegion] = useState("");

  // ==================================================
  // Fetch all projects
  // ==================================================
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
      console.log("Error fetching projects:", err);

      if (err.response) {
        console.log("Backend response:", err.response.data);
      }
    }
  };

  // ==================================================
  // Load projects when page opens
  // ==================================================
  useEffect(() => {
    fetchProjects();
  }, []);

  // ==================================================
  // Create Project
  // ==================================================
  const createProject = async () => {
    // Validation
    if (
      name.trim() === "" ||
      description.trim() === "" ||
      region.trim() === ""
    ) {
      alert("Please fill all fields.");
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/projects/",
        {
          name: name.trim(),
          description: description.trim(),
          region: region.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Project returned by backend
      const createdProject = response.data;

      console.log("Created Project:", createdProject);

      alert("Project Created Successfully");

      // ==================================================
      // Navigate to Sites page
      // Send complete project information
      // ==================================================
      navigate("/sites", {
        state: {
          project: {
            id: createdProject.id,
            name: createdProject.name,
            description: createdProject.description,
            region: createdProject.region,
          },
        },
      });
    } catch (err) {
      console.log("Error creating project:", err);

      if (err.response) {
        console.log("Backend response:", err.response.data);
      }

      alert("Failed to create project");
    }
  };

  // ==================================================
  // Delete Project
  // ==================================================
  const deleteProject = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await axios.delete(
        `http://127.0.0.1:8000/projects/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Project Deleted");

      // Refresh projects
      fetchProjects();
    } catch (err) {
      console.log("Error deleting project:", err);

      if (err.response) {
        console.log("Backend response:", err.response.data);
      }

      alert("Unable to delete project");
    }
  };

  // ==================================================
  // UI
  // ==================================================
  return (
    <div
      style={{
        padding: "40px",
        maxWidth: "900px",
        margin: "auto",
      }}
    >
      {/* ==========================
          CREATE PROJECT
      ========================== */}

      <h2>Create Project</h2>

      {/* Project Name */}
      <input
        type="text"
        placeholder="Project Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{
          width: "100%",
          padding: "12px",
          boxSizing: "border-box",
        }}
      />

      <br />
      <br />

      {/* Project Description */}
      <input
        type="text"
        placeholder="Project Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        style={{
          width: "100%",
          padding: "12px",
          boxSizing: "border-box",
        }}
      />

      <br />
      <br />

      {/* ==========================
          PROJECT LOCATION
      ========================== */}

      <input
        type="text"
        placeholder="Enter location (e.g. Whitefield, Bangalore)"
        value={region}
        onChange={(e) => setRegion(e.target.value)}
        style={{
          width: "100%",
          padding: "12px",
          boxSizing: "border-box",
        }}
      />

      <p
        style={{
          fontSize: "13px",
          color: "#666",
          marginTop: "8px",
        }}
      >
        Enter any location, such as Whitefield, Bangalore, Koramangala,
        Bangalore, Indiranagar, Bangalore, Pune, Maharashtra, Hyderabad,
        Telangana, etc.
      </p>

      <br />

      {/* Create Project Button */}
      <button
        onClick={createProject}
        style={{
          padding: "10px 18px",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        Create Project
      </button>

      {/* ==========================
          SEPARATOR
      ========================== */}

      <hr
        style={{
          margin: "40px 0",
        }}
      />

      {/* ==========================
          AVAILABLE PROJECTS
      ========================== */}

      <h2>Available Projects</h2>

      {projects.length === 0 ? (
        <p>No Projects Found.</p>
      ) : (
        projects.map((project) => (
          <div
            key={project.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "10px",
              padding: "20px",
              marginBottom: "20px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          >
            {/* Project Name */}
            <h3>{project.name}</h3>

            {/* Description */}
            <p>{project.description}</p>

            {/* Location */}
            <p>
              <strong>Location:</strong> {project.region}
            </p>

            {/* Delete */}
            <button
              onClick={() => deleteProject(project.id)}
              style={{
                backgroundColor: "#dc2626",
                color: "white",
                padding: "10px 18px",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Delete Project
            </button>
          </div>
        ))
      )}
    </div>
  );
}