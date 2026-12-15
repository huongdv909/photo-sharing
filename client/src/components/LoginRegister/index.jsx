import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import { useAuth } from "../../context/AuthContext";

const emptyRegistration = {
  login_name: "",
  password: "",
  confirm_password: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

function LoginRegister() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [registerMessage, setRegisterMessage] = useState(null);
  const [register, setRegister] = useState(emptyRegistration);
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [registerSubmitting, setRegisterSubmitting] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError("");
    setLoginSubmitting(true);
    try {
      const user = await login(loginName, loginPassword);
      const destination = location.state?.from;
      navigate(
        destination?.pathname
          ? `${destination.pathname}${destination.search || ""}${destination.hash || ""}`
          : `/users/${user._id}`,
        { replace: true }
      );
    } catch (error) {
      setLoginError(error.message);
    } finally {
      setLoginSubmitting(false);
    }
  };

  const updateRegister = (field) => (event) => {
    setRegister((previous) => ({ ...previous, [field]: event.target.value }));
    setRegisterMessage(null);
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setRegisterMessage(null);

    if (register.password !== register.confirm_password) {
      setRegisterMessage({ type: "error", text: "Hai mật khẩu không trùng khớp." });
      return;
    }

    const payload = {
      login_name: register.login_name,
      password: register.password,
      first_name: register.first_name,
      last_name: register.last_name,
      location: register.location,
      description: register.description,
      occupation: register.occupation,
    };

    setRegisterSubmitting(true);
    try {
      const result = await fetchModel("/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setRegister(emptyRegistration);
      setRegisterMessage({
        type: "success",
        text: `Tạo tài khoản thành công cho ${result.login_name}. Bạn có thể đăng nhập ngay.`,
      });
    } catch (error) {
      setRegisterMessage({ type: "error", text: error.message });
    } finally {
      setRegisterSubmitting(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 1050, mx: "auto", p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" sx={{ mb: 1, fontWeight: 700 }}>
        Photo Sharing App
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Đăng nhập để xem ảnh, bình luận và chia sẻ hình ảnh.
      </Typography>

      <Stack spacing={3}>
        <Paper component="form" onSubmit={handleLogin} elevation={2} sx={{ p: { xs: 2, md: 3 } }}>
          <Typography variant="h5" sx={{ mb: 2 }}>Login</Typography>
          {loginError && <Alert severity="error" sx={{ mb: 2 }}>{loginError}</Alert>}
          <Stack spacing={2}>
            <TextField
              label="Login name"
              value={loginName}
              onChange={(event) => setLoginName(event.target.value)}
              autoComplete="username"
              required
              fullWidth
            />
            <TextField
              label="Password"
              type="password"
              value={loginPassword}
              onChange={(event) => setLoginPassword(event.target.value)}
              autoComplete="current-password"
              required
              fullWidth
            />
            <Button type="submit" variant="contained" disabled={loginSubmitting}>
              {loginSubmitting ? "Đang đăng nhập..." : "Login"}
            </Button>
          </Stack>
        </Paper>

        <Divider />

        <Paper component="form" onSubmit={handleRegister} elevation={2} sx={{ p: { xs: 2, md: 3 } }}>
          <Typography variant="h5" sx={{ mb: 1 }}>Register</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Điền thông tin để tạo tài khoản mới. Các trường có dấu * là bắt buộc.
          </Typography>
          {registerMessage && (
            <Alert severity={registerMessage.type} sx={{ mb: 2 }}>
              {registerMessage.text}
            </Alert>
          )}

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <TextField label="Login name *" value={register.login_name} onChange={updateRegister("login_name")} required autoComplete="username" />
            <TextField label="First name *" value={register.first_name} onChange={updateRegister("first_name")} required />
            <TextField label="Last name *" value={register.last_name} onChange={updateRegister("last_name")} required />
            <TextField label="Location" value={register.location} onChange={updateRegister("location")} />
            <TextField label="Password *" type="password" value={register.password} onChange={updateRegister("password")} required autoComplete="new-password" />
            <TextField label="Re-enter password *" type="password" value={register.confirm_password} onChange={updateRegister("confirm_password")} required autoComplete="new-password" />
            <TextField label="Occupation" value={register.occupation} onChange={updateRegister("occupation")} />
            <TextField label="Description" value={register.description} onChange={updateRegister("description")} multiline minRows={2} />
          </Box>

          <Button type="submit" variant="contained" sx={{ mt: 2 }} disabled={registerSubmitting}>
            {registerSubmitting ? "Đang tạo tài khoản..." : "Register Me"}
          </Button>
        </Paper>
      </Stack>
    </Box>
  );
}

export default LoginRegister;
