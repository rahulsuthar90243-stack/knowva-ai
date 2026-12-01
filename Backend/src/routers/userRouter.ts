import { Router } from "express";
import { getUsers, addUser } from "../controllers/userController.ts";

const UserRouter = Router();

UserRouter.get("/users", getUsers);
UserRouter.post("/user", addUser);

export default UserRouter;
