import React, { useEffect, useState } from "react";
import {
  Box,
  Chip,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserList() {
  const [users, setUsers] = useState([]);
  const [userStats, setUserStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadStats = () => {
      fetchModel("/user/stats")
        .then((data) => {
          if (!active || !Array.isArray(data)) return;
          const stats = data.reduce((result, item) => {
            result[item._id] = {
              photoCount: item.photoCount || 0,
              commentCount: item.commentCount || 0,
            };
            return result;
          }, {});
          setUserStats(stats);
        })
        .catch((requestError) => {
          if (active) console.error("Unable to load sidebar counts:", requestError);
        });
    };

    fetchModel("/user/list")
      .then((data) => {
        if (active) {
          setUsers(Array.isArray(data) ? data : []);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
          setLoading(false);
        }
      });

    loadStats();
    window.addEventListener("photo-data-updated", loadStats);

    return () => {
      active = false;
      window.removeEventListener("photo-data-updated", loadStats);
    };
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
        <CircularProgress size={26} />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography color="error" variant="body2" sx={{ p: 2 }}>
        {error}
      </Typography>
    );
  }

  if (users.length === 0) {
    return <Typography sx={{ p: 2 }}>Chưa có người dùng.</Typography>;
  }

  return (
    <List component="nav" disablePadding>
      {users.map((user) => {
        const stats = userStats[user._id] || { photoCount: 0, commentCount: 0 };

        return (
          <React.Fragment key={user._id}>
            <ListItem disablePadding sx={{ px: 1, py: 0.5 }}>
              <Box sx={{ display: "flex", alignItems: "center", width: "100%", gap: 1 }}>
                <ListItemButton
                  component={RouterLink}
                  to={`/users/${user._id}`}
                  sx={{ minWidth: 0, borderRadius: 1, px: 1 }}
                >
                  <ListItemText
                    primary={`${user.first_name} ${user.last_name}`}
                    primaryTypographyProps={{ noWrap: true }}
                  />
                </ListItemButton>

                <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
                  <Chip
                    size="small"
                    label={stats.photoCount}
                    title={`${stats.photoCount} ảnh`}
                    aria-label={`${stats.photoCount} ảnh`}
                    sx={{
                      minWidth: 30,
                      height: 24,
                      color: "#fff",
                      bgcolor: "#2e7d32",
                      fontWeight: 600,
                    }}
                  />
                  <Chip
                    component={RouterLink}
                    to={`/comments/${user._id}`}
                    clickable
                    size="small"
                    label={stats.commentCount}
                    title={`Xem ${stats.commentCount} bình luận của ${user.first_name}`}
                    aria-label={`Xem ${stats.commentCount} bình luận của ${user.first_name}`}
                    sx={{
                      minWidth: 30,
                      height: 24,
                      color: "#fff",
                      bgcolor: "#d32f2f",
                      fontWeight: 600,
                      "&:hover": { bgcolor: "#b71c1c" },
                    }}
                  />
                </Stack>
              </Box>
            </ListItem>
            <Divider />
          </React.Fragment>
        );
      })}
    </List>
  );
}

export default UserList;
