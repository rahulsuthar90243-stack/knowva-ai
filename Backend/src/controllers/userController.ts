// controllers/auth.controller.ts
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import userModel from "../models/user.model.ts";
import type { Request, Response } from "express";
import { config } from "dotenv";

type RequestWithUserId = Request & { userId?: string };

export const getUsers = async (_req: Request, res: Response) => {
  try {
    const users = await userModel.find().select("username email");
    return res.status(200).json(users);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not load users." });
  }
};

export const getProfile = async (req: RequestWithUserId, res: Response) => {
  try {
    const user = await userModel.findById(req.userId).select("username email");
    if (!user) return res.status(404).json({ message: "User not found." });
    return res.status(200).json({ user: { id: user._id, username: user.username, email: user.email } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not load your profile." });
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;

    if (
      typeof username !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !username.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (password.length < 8 || !/[\d\W]/.test(password)) {
      return res
        .status(400)
        .json({
          message: "Use at least 8 characters with a number or symbol.",
        });
    }

    const jwtSecret = process.env.JWT_SECRET;
    
    if (!jwtSecret) {
      return res.status(500).json({ message: "Authentication is not configured." });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const exists = await userModel.findOne({ email: normalizedEmail });
    if (exists) {
      return res
        .status(409)
        .json({ message: "This email is already registered." });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await userModel.create({
      username: String(username).trim(),
      email: normalizedEmail,
      password: hashed,
    });

    const token = jwt.sign(
      {
        id: user._id.toString(),
      },
      jwtSecret,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Register successfully",
      user: { id: user._id, username: user.username, email: user.email },
    });

  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Something went wrong. Try again." });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      return res.status(500).json({ message: "Authentication is not configured." });
    }

    const user = await userModel.findOne({
      email: String(email).toLowerCase().trim(),
    });

    if (!user?.password || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

     const token = jwt.sign(
      {
        id: user._id.toString(),
      },
      jwtSecret,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login successful.",
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: "Something went wrong. Try again." });
  }
};

export const googleLogin = async (req: Request, res: Response) => {
  const { credential } = req.body ?? {};
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const jwtSecret = process.env.JWT_SECRET;

  if (!clientId) {
    return res.status(503).json({ message: "Google sign-in is not configured." });
  }
  if (!jwtSecret) {
    return res.status(500).json({ message: "Authentication is not configured." });
  }
  if (typeof credential !== "string" || !credential) {
    return res.status(400).json({ message: "A Google credential is required." });
  }

  let googleUser;
  try {
    const ticket = await new OAuth2Client(clientId).verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    googleUser = ticket.getPayload();
  } catch {
    return res.status(401).json({ message: "Google sign-in could not be verified." });
  }

  if (!googleUser?.sub || !googleUser.email || googleUser.email_verified !== true) {
    return res.status(401).json({ message: "Google did not provide a verified email address." });
  }

  try {
    const email = googleUser.email.toLowerCase().trim();
    let user = await userModel.findOne({ googleId: googleUser.sub });

    if (!user) {
      user = await userModel.findOne({ email });
      if (user?.googleId && user.googleId !== googleUser.sub) {
        return res.status(409).json({ message: "This account is linked to a different Google account." });
      }
    }

    if (!user) {
      user = await userModel.create({
        username: googleUser.name?.trim() || email.split("@")[0],
        email,
        googleId: googleUser.sub,
      });
    } else {
      user.googleId = googleUser.sub;
      user.email = email;
      if (googleUser.name?.trim()) user.username = googleUser.name.trim();
      await user.save();
    }

    const token = jwt.sign({ id: user._id.toString() }, jwtSecret, { expiresIn: "1d" });
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Google sign-in successful.",
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (error) {
    console.error("Google sign-in error:", error);
    return res.status(500).json({ message: "Could not sign in with Google. Try again." });
  }
};


export const logout = async (_req: Request, res: Response) => {
 try {
    const token =
      _req.cookies?.token ||
      _req.headers.authorization?.split(" ")[1];

    if (token && process.env.JWT_SECRET) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (typeof decoded !== "string" && decoded.id) {
          await userModel.findByIdAndUpdate(decoded.id, {
            isOnline: false,
            lastSeen: new Date(),
          });
        }
      } catch (error) {
        // Expired or invalid token: still clear the cookie
        const tokenErrors = new Set([
          "JsonWebTokenError",
          "TokenExpiredError",
          "NotBeforeError",
        ]);
        if (!(error instanceof Error) || !tokenErrors.has(error.name)) {
          throw error;
        }
      }
    }

    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });

    return res.status(200).json({
      message: "Logout successful.",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      message: "Logout failed.",
    });
  }
};

