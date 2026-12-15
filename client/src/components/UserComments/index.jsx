import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useParams } from "react-router-dom";

import fetchModel, { getImageUrl } from "../../lib/fetchModelData";

function formatDateTime(dateTime) {
  if (!dateTime) {
    return "Unknown date";
  }

  const date = new Date(dateTime);
  return Number.isNaN(date.getTime()) ? String(dateTime) : date.toLocaleString();
}

function UserComments() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setUser(null);
    setComments([]);

    Promise.all([
      fetchModel(`/user/${encodeURIComponent(userId)}`),
      fetchModel(`/commentsOfUser/${encodeURIComponent(userId)}`),
    ])
      .then(([userData, commentData]) => {
        if (active) {
          setUser(userData);
          setComments(Array.isArray(commentData) ? commentData : []);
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
    <Box sx={{ p: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2} sx={{ mb: 3 }}>
        <Typography variant="h4">
          Comments by {user.first_name} {user.last_name}
        </Typography>
        <Button component={RouterLink} to={`/users/${userId}`} variant="outlined">
          User details
        </Button>
      </Stack>

      {comments.length === 0 ? (
        <Typography>Người dùng chưa viết bình luận nào.</Typography>
      ) : (
        comments.map((item) => (
          <Card key={item._id} sx={{ display: "flex", mb: 2, alignItems: "stretch" }}>
            <RouterLink to={`/photos/${item.photo.user_id}/${item.photo._id}`}>
              <CardMedia
                component="img"
                crossOrigin="use-credentials"
                image={getImageUrl(item.photo.file_name)}
                alt={`Ảnh ${item.photo.file_name}`}
                sx={{ width: 150, height: 125, flexShrink: 0, objectFit: "cover", bgcolor: "grey.100" }}
              />
            </RouterLink>
            <CardContent sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {formatDateTime(item.date_time)}
              </Typography>
              <Typography
                component={RouterLink}
                to={`/photos/${item.photo.user_id}/${item.photo._id}`}
                color="text.primary"
                sx={{ textDecoration: "none", whiteSpace: "pre-wrap", overflowWrap: "anywhere", "&:hover": { textDecoration: "underline" } }}
              >
                {item.comment}
              </Typography>
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
}

export default UserComments;
