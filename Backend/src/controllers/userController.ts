import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import userModel from "../models/user.model.ts"; // adjust path

const addUser = async (req: Request, res: Response) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password)
            return res.status(400).json({ message: "All fields are required" });

        if (await userModel.exists({ email }))
            return res.status(409).json({ message: "Email already registered" });

        const user = await userModel.create({
            username,
            email,
            password: await bcrypt.hash(password, 10),
        });

        return res.status(201).json({
            message: "User added successfully",
            user: { id: user._id, username, email },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error" });
    }
};

const getUsers = async (_req: Request, res: Response) => {
    try {
        const users = await userModel.find().select("-password");
        return res.status(200).json(users);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error" });
    }
};

export { getUsers, addUser };
