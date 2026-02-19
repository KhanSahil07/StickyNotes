import dbConnect from "@/lib/dbConnect";
import Notes from "@/modal/notes";

import { NextResponse } from "next/server";

export const POST = async (req) => {
  try {
    await dbConnect();

    const body = await req.json();
    console.log(body);

    const user=await Notes.create(
      {
        title: body.title,
        content: body.content
      }
    )

    return NextResponse.json({ message: "Note created successfully" });
  } catch (error) {
    console.error("POST /api/notes error", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}; 

export const GET = async () => {
  try {
    await dbConnect();

    const notes = await Notes.find();

    return NextResponse.json({ notes });
  } catch (error) {
    console.error("GET /api/notes error", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
};  
