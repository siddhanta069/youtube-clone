import { NextRequest, NextResponse } from "next/server";
import  { prisma } from "@/lib/db";

export async function GET() {
    const videos = await prisma.uploads.findMany({
        include: {
            user: {
                select : {
                    id: true,
                    channelName: true,
                    profilePicture: true
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    })
    return NextResponse.json(videos, { status: 200 })

}