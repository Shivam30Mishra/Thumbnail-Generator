import type { Request, Response } from "express";
import UserModel from "../models/User.js";
import bcrypt from "bcrypt";

export const registerUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" })
    }

    const user = await UserModel.findOne({ email })

    if (user) {
      return res.status(400).json({ message: "User already exists" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newUser = await UserModel.create({ name, email, password: hashedPassword })
    await newUser.save()

    //setting user data in session
    req.session.isLoggedIn = true;
    req.session.userId = newUser._id.toString();

    return res.status(201).json({
      message: "User registered successfully",
      user : {
        name : newUser.name,
        email : newUser.email,
        _id : newUser._id.toString()
      }
    })
  } catch (err : any) {
    console.log(err);
    return res.status(500).json({ message: err.message })
  }
}

