import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/db"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import dotenv from "dotenv"
dotenv.config()

const JWT_SECRET = process.env.JWT_SECRET || "your_fallback_secret_key"

const signupSchema = z.object({ 
    username: z.string().min(3),
    password: z.string().min(6),
    email:z.email(),
    gender: z.enum(["Male", "Female", "Other"]),
    channelName: z.string().min(1),
})

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const parsedData = signupSchema.safeParse(body)
        
        if (!parsedData.success) {
            return NextResponse.json({
                error: parsedData.error.message
            }, { status: 400 })
        }

        const { username, password, gender, channelName, email } = parsedData.data

        const existingUser = await prisma.user.findFirst({
            where: { username }
        })

        if (existingUser) {
            return NextResponse.json({
                error: "User Already Exists"
            }, { status: 409 })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await prisma.user.create({
            data: {
                username,
                password: hashedPassword,
                email,
                gender,
                channelName
            }
        })

        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1d' })
        
        return NextResponse.json({
            token,
            userId: user.id
        }, { status: 201 })

    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}