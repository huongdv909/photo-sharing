import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setUser(null);
    setError("");

    fetchModel(`/user/${encodeURIComponent(userId)}`)
      .then((data) => {
        if (active) {
          setUser(data);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [userId]);

  if (loading) {
    return <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}><CircularProgress /></Box>;
  }

  if (error || !user) {
    return <Alert severity="warning" sx={{ m: 2 }}>{error || "Không tìm thấy người dùng."}</Alert>;
  }

  return (
    <Paper elevation={2} sx={{ p: 3, m: 2 }}>
      <Typography variant="h4" gutterBottom>
        {user.first_name} {user.last_name}
      </Typography>

      <Divider sx={{ my: 2 }} />

      <Typography variant="body1" sx={{ mb: 1 }}>
        <strong>Location:</strong> {user.location || "Chưa cập nhật"}
      </Typography>

      <Typography variant="body1" sx={{ mb: 1 }}>
        <strong>Occupation:</strong> {user.occupation || "Chưa cập nhật"}
      </Typography>

      <Typography variant="body1" sx={{ mb: 2, whiteSpace: "pre-wrap" }}>
        <strong>Description:</strong> {user.description || "Chưa có mô tả."}
      </Typography>

      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        <Button component={RouterLink} to={`/photos/${userId}`} variant="contained">
          View Photos
        </Button>
        <Button component={RouterLink} to={`/comments/${userId}`} variant="outlined">
          View Comments
        </Button>
      </Box>
    </Paper>
  );
}

export default UserDetail;
