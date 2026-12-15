import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Snackbar,
  Toolbar,
  Typography,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";
import { useAuth } from "../../context/AuthContext";

function TopBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [contextUser, setContextUser] = useState(null);
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const pathParts = location.pathname.split("/").filter(Boolean);
  const section = pathParts[0];
  const userId = ["users", "photos", "comments"].includes(section) ? pathParts[1] : null;

  // Load the profile belonging to the route so the toolbar context is correct
  // even when the viewer opens a deep link to another user's page.
  useEffect(() => {
    let active = true;

    if (!userId) {
      setContextUser(null);
      return () => {
        active = false;
      };
    }

    if (currentUser && String(currentUser._id) === String(userId)) {
      setContextUser(currentUser);
      return () => {
        active = false;
      };
    }

    setContextUser(null);
    fetchModel(`/user/${encodeURIComponent(userId)}`)
      .then((user) => {
        if (active) setContextUser(user);
      })
      .catch(() => {
        if (active) setContextUser(null);
      });

    return () => {
      active = false;
    };
  }, [userId, currentUser]);

  const contextName = contextUser
    ? `${contextUser.first_name} ${contextUser.last_name}`.trim()
    : "";

  let title = "Photo Sharing App";
  if (section === "users" && userId) title = contextName || "User details";
  else if (section === "photos" && userId) title = contextName ? `Photos of ${contextName}` : "Photos of ...";
  else if (section === "comments" && userId) title = contextName ? `Comments by ${contextName}` : "User comments";
  else if (section === "users") title = "User list";
  else if (section === "login") title = "Login / Register";

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      showSnackbar(error.message, "error");
    }
  };

  const handleSelectedFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showSnackbar("Vui lòng chọn một tệp ảnh.", "error");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showSnackbar("Dung lượng ảnh tối đa là 10 MB.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("photo", file);
    setUploading(true);
    try {
      const photo = await fetchModel("/photos/new", {
        method: "POST",
        body: formData,
      });
      showSnackbar("Tải ảnh lên thành công.");
      window.dispatchEvent(new Event("photo-data-updated"));
      navigate(`/photos/${currentUser._id}`, {
        state: { photoAdded: true, photoId: photo._id },
      });
    } catch (error) {
      showSnackbar(error.message, "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <AppBar className="topbar-appBar" position="absolute">
        <Toolbar sx={{ gap: 1, flexWrap: "wrap" }}>
          <Typography variant="h6" color="inherit" sx={{ whiteSpace: "nowrap" }}>
            Dương Văn Hướng
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Typography variant="body1" color="inherit" sx={{ textAlign: "right", mr: 1 }}>
            {title}
          </Typography>

          {currentUser ? (
            <>
              <Typography variant="body1" color="inherit" sx={{ whiteSpace: "nowrap" }}>
                Hi {currentUser.first_name}
              </Typography>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                hidden
                onChange={handleSelectedFile}
              />
              <Button
                color="inherit"
                variant="outlined"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? "Uploading..." : "Add Photo"}
              </Button>
              <Button color="inherit" onClick={handleLogout}>Logout</Button>
            </>
          ) : (
            <Typography variant="body1" color="inherit">Please Login</Typography>
          )}
        </Toolbar>
      </AppBar>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4500}
        onClose={() => setSnackbar((value) => ({ ...value, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar((value) => ({ ...value, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default TopBar;
