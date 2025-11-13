const logger = require("../utils/logger");
const {
  registerUser,
  loginUser,
  getUserById,
  updateUser,
  refreshAccessToken,
} = require("../services/authService");
const { sendMail } = require("../utils/mailer");

// 🧩 Register
async function register(req, res) {
  try {
    const { email, password, firstName, lastName } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const user = await registerUser(email, password, firstName, lastName);
    await sendMail(
      email,
      "Welcome 🎉",
      `<h3>Hi ${firstName || "User"},</h3><p>Thanks for registering!</p>`
    );

    res.status(201).json({ message: "User registered successfully. Email sent." });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

// 🧩 Login
async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const user = await loginUser(email, password);

    res.status(200).json({
      message: "Login successful",
      token: user.accessToken,
      refreshToken: user.refreshToken,
      user: {
        userId: user.userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

// 🧩 Refresh token
async function refreshToken(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ message: "Refresh token required" });

    const accessToken = await refreshAccessToken(refreshToken);
    res.status(200).json({ accessToken });
  } catch (err) {
    res.status(403).json({ message: err.message });
  }
}

// 🧩 Get user by ID
async function getUser(req, res) {
  try {
    const { userId } = req.params;
    const user = await getUserById(userId);
    res.status(200).json({ user });
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
}

// 🧩 Update user
async function updateUserController(req, res) {
  try {
    const { userId } = req.params;
    const { firstName, lastName, email, password } = req.body;

    const updatedUser = await updateUser(userId, {
      firstName,
      lastName,
      email,
      password,
    });

    res.status(200).json({ message: "User updated successfully", user: updatedUser });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

module.exports = { register, login, refreshToken, getUser, updateUserController };
