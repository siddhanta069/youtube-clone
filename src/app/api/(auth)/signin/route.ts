import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db"; 
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";    
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "your_fallback_secret_key";

const signinSchema = z.object({
    username: z.string().min(3),
    password: z.string().min(6),
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const parsedData = signinSchema.safeParse(body);

        if (!parsedData.success) {
            return NextResponse.json({
                error: "Validation Failed",
                details: parsedData.error
            }, { status: 400 });
        }

        const { username, password } = parsedData.data;

        const user = await prisma.user.findFirst({
            where: { username }
        });

        if (!user) {
            return NextResponse.json({
                error: "Invalid username or password"
            }, { status: 401 });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return NextResponse.json({
                error: "Invalid username or password"
            }, { status: 401 });
        }

        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1d' });

        return NextResponse.json({
            message: "Successfully signed in",
            token,
            userId: user.id
        }, { status: 200 });

    } catch (error) {
        console.error("Signin error:", error);
        return NextResponse.json({ 
            error: "Internal Server Error" 
        }, { status: 500 });
    }
}