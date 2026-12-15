import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  CircularProgress,
  Divider,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useLocation, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel, { getImageUrl } from "../../lib/fetchModelData";
import { useAuth } from "../../context/AuthContext";

function formatDateTime(dateTime) {
  if (!dateTime) return "Unknown date";
  const date = new Date(dateTime);
  return Number.isNaN(date.getTime()) ? String(dateTime) : date.toLocaleString();
}

function UserPhotos() {
  const { userId, photoId } = useParams();
  const location = useLocation();
  const { currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [submittingPhotoId, setSubmittingPhotoId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setUser(null);
    setPhotos([]);

    Promise.all([
      fetchModel(`/user/${encodeURIComponent(userId)}`),
      fetchModel(`/photosOfUser/${encodeURIComponent(userId)}`),
    ])
      .then(([userData, photoData]) => {
        if (active) {
          setUser(userData);
          setPhotos(Array.isArray(photoData) ? photoData : []);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
          setLoading(false);
        }
      });

    return () => { active = false; };
  }, [userId, location.key]);

  const visiblePhotos = useMemo(() => {
    if (!photoId) return photos;
    return photos.filter((photo) => String(photo._id) === String(photoId));
  }, [photos, photoId]);

  const updateDraft = (id, value) => {
    setDrafts((previous) => ({ ...previous, [id]: value }));
  };

  const handleAddComment = async (photo) => {
    const commentText = (drafts[photo._id] || "").trim();
    if (!commentText) return;

    setSubmittingPhotoId(String(photo._id));
    setError("");
    try {
      const newComment = await fetchModel(`/commentsOfPhoto/${photo._id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment: commentText }),
      });

      setPhotos((previous) => previous.map((item) => (
        String(item._id) === String(photo._id)
          ? { ...item, comments: [...(item.comments || []), newComment] }
          : item
      )));
      setDrafts((previous) => ({ ...previous, [photo._id]: "" }));
      window.dispatchEvent(new Event("photo-data-updated"));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmittingPhotoId("");
    }
  };

  if (loading) {
    return <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}><CircularProgress /></Box>;
  }

  if (error && !user) {
    return <Alert severity="warning" sx={{ m: 2 }}>{error}</Alert>;
  }
  if (!user) {
    return <Alert severity="warning" sx={{ m: 2 }}>Không tìm thấy người dùng.</Alert>;
  }

  if (photoId && visiblePhotos.length === 0) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="warning" sx={{ mb: 2 }}>Không tìm thấy ảnh được yêu cầu.</Alert>
        <Button component={RouterLink} to={`/photos/${userId}`}>Quay lại tất cả ảnh</Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 3 }}>
        <Typography variant="h4">Photos of {user.first_name} {user.last_name}</Typography>
        {photoId && (
          <Button component={RouterLink} to={`/photos/${userId}`} variant="outlined">
            View all photos
          </Button>
        )}
      </Stack>

      {location.state?.photoAdded && String(userId) === String(currentUser?._id) && (
        <Alert severity="success" sx={{ mb: 2 }}>Ảnh mới đã được thêm vào trang của bạn.</Alert>
      )}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {visiblePhotos.length === 0 ? (
        <Typography>Người dùng chưa có ảnh.</Typography>
      ) : (
        visiblePhotos.map((photo) => (
          <Card key={photo._id} sx={{ mb: 4 }}>
            <CardMedia
              component="img"
              crossOrigin="use-credentials"
              image={getImageUrl(photo.file_name)}
              alt={photo.file_name}
              sx={{ maxHeight: 500, objectFit: "contain", bgcolor: "grey.100" }}
            />

            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Photo posted: {formatDateTime(photo.date_time)}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" sx={{ mb: 2 }}>
                Comments ({(photo.comments || []).length})
              </Typography>

              {(photo.comments || []).length === 0 ? (
                <Typography color="text.secondary" sx={{ mb: 2 }}>Chưa có bình luận.</Typography>
              ) : (
                photo.comments.map((comment) => (
                  <Box key={comment._id} sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      {formatDateTime(comment.date_time)}
                    </Typography>
                    <Typography variant="body1" sx={{ overflowWrap: "anywhere" }}>
                      {comment.user ? (
                        <Link component={RouterLink} to={`/users/${comment.user._id}`} underline="hover">
                          {comment.user.first_name} {comment.user.last_name}
                        </Link>
                      ) : "Unknown user"}
                      {": "}{comment.comment}
                    </Typography>
                  </Box>
                ))
              )}

              <Divider sx={{ my: 2 }} />
              <Stack spacing={1}>
                <TextField
                  label="Add a comment"
                  value={drafts[photo._id] || ""}
                  onChange={(event) => updateDraft(photo._id, event.target.value)}
                  multiline
                  minRows={2}
                  fullWidth
                  inputProps={{ maxLength: 2000 }}
                />
                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <Button
                    variant="contained"
                    disabled={!(drafts[photo._id] || "").trim() || submittingPhotoId === String(photo._id)}
                    onClick={() => handleAddComment(photo)}
                  >
                    {submittingPhotoId === String(photo._id) ? "Posting..." : "Post Comment"}
                  </Button>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
}

export default UserPhotos;
