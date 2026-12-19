import { Router } from "express";
import { getProfile, getUsers, googleLogin, login, logout, register } from "../controllers/userController.ts";
import { authenticated } from "../middlewares/auth.moddleware.ts";
const UserRouter = Router();

UserRouter.get("/users", authenticated, getUsers);
UserRouter.get("/auth/profile", authenticated, getProfile);
UserRouter.post("/auth/register", register);
UserRouter.post("/auth/login", login);
UserRouter.post("/auth/google", googleLogin);
UserRouter.post("/auth/logout", authenticated, logout);

export default UserRouter;
