import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/app/api/video/uploadVideo/route";
import { prisma } from "@/lib/db";

export async function DELETE(req:NextRequest, { params }: { params: { id: string } }) {
    const userId = await getUserId(req)

    if (!userId) {
        return NextResponse.json( {
            error: "Unauthorized",
        },{status: 401})
    }

    const video = await prisma.uploads.findUnique({
        where: {
            id: params.id
        }
    })

    if(!video) {
        return NextResponse.json({
            error:"Video not found"
        },{status: 404})
    }
    if(video.userId !== userId){
        return NextResponse.json({
            error:"Forbidden"

        }, {status:403})
    }

    await prisma.uploads.delete({
        where:{
            id: params.id
        }
    })

    return NextResponse.json({
        message:"Deleted"
    })
}