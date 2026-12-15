import "./App.css";

import React from "react";
import { Box, CircularProgress, Grid, Paper } from "@mui/material";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import TopBar from "./components/TopBar";
import LoginRegister from "./components/LoginRegister";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import { AuthProvider, useAuth } from "./context/AuthContext";

function ApplicationLayout() {
  const { currentUser, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><CircularProgress /></Box>;
  }

  if (!currentUser) {
    return (
      <>
        <TopBar />
        <div className="main-topbar-buffer" />
        <Routes>
          <Route path="/login" element={<LoginRegister />} />
          <Route path="*" element={<Navigate to="/login" replace state={{ from: location }} />} />
        </Routes>
      </>
    );
  }

  return (
    <>
      <TopBar />
      <div className="main-topbar-buffer" />
      <Grid container spacing={2} sx={{ px: 1 }}>
        <Grid item xs={12} sm={3}>
          <Paper className="main-grid-item">
            <UserList />
          </Paper>
        </Grid>
        <Grid item xs={12} sm={9}>
          <Paper className="main-grid-item">
            <Routes>
              <Route path="/" element={<Navigate to={`/users/${currentUser._id}`} replace />} />
              <Route path="/login" element={<Navigate to={`/users/${currentUser._id}`} replace />} />
              <Route path="/users" element={<Navigate to={`/users/${currentUser._id}`} replace />} />
              <Route path="/users/:userId" element={<UserDetail />} />
              <Route path="/photos/:userId" element={<UserPhotos />} />
              <Route path="/photos/:userId/:photoId" element={<UserPhotos />} />
              <Route path="/comments/:userId" element={<UserComments />} />
              <Route path="*" element={<Navigate to={`/users/${currentUser._id}`} replace />} />
            </Routes>
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ApplicationLayout />
      </AuthProvider>
    </Router>
  );
}

export default App;
