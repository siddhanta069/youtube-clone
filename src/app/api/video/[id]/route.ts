import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest,  { params }: { params: { id: string } }) {
    const video = await prisma.uploads.findUnique({
        where: {
            id: params.id,
        },
        include: {
            user: {
                select: {
                    id: true,
                    channelName: true,
                    profilePicture: true,
                    suscriberCount: true
                }
            }
        }
    })

    if(!video) {
        return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    return NextResponse.json(video, { status: 200 });

}