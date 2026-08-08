import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { z } from "zod";
import dotenv from "dotenv";
import { prisma } from "@/lib/db";
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "your_fallback_secret_key"

const uploadSchema = z.object({
    videoUrl: z.url(),
    thumbnailUrl: z.url(),
})

export const getUserId = async (req: NextRequest) => {
    const auth = req.headers.get("Authorization")
    if(!auth?.startsWith("Bearer ")) {
        throw new Error("Unauthorized")
    }
    try{
        const authToken = jwt.verify(auth.slice(7),JWT_SECRET) as { userId: string }
        return authToken.userId
    }catch(err) {
        throw new Error("Unauthorized")
    }

}

export async function POST(req: NextRequest) {
    try {
        const userId = await getUserId(req)

        const body = await req.json()
        const parsedData = uploadSchema.safeParse(body)

        if (!parsedData.success) {
            return NextResponse.json({
                error: "Validation Failed",
                details: parsedData.error
            }, { status: 400 })
        }

        const { videoUrl, thumbnailUrl } = parsedData.data

        const upload = await prisma.uploads.create({
            data: {
                videoUrl,
                thumbnailUrl,
                userId,
                slug: crypto.randomUUID(),
            },
            include: {
                user: {
                    select: {
                        id: true,
                        channelName: true,
                        profilePicture: true
                    }
                }
            }
        })

        return NextResponse.json(upload, { status: 201 })

    } catch (error) {
        if (error instanceof Error && error.message === "Unauthorized") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }
        console.error("Upload error:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}