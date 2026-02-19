import Dbconnect from "@/lib/dbConnect";        
import Notes from "@/modal/notes.js";
import { NextResponse } from "next/server";



export const PUT=async(req,{params}) =>
{
    try {
         await  Dbconnect();
        const {id} =await params;
        const body=await req.json();


       
       const Update= await Notes.findByIdAndUpdate(
            id,
    {title:body.title,
        content:body.content
            },

                  { returnDocument: "after" } ,// ✅ instead of { new: true }
            
        )
        if(!Update){
            return NextResponse.json({success:false,message:"Note not found"},{status:404})
        }
        return NextResponse.json({success:true,message:"Note updated successfully",data:Update},{status:200})

    }
    catch(error){
        return NextResponse.json({success:false,message:"Internal server error"},{status:500})
    }
}

export const DELETE=async(req,{params}) =>{
    try {
   await Dbconnect();

    const {id} = await params;
    //this is your for getting id from uerl

    await Notes.findByIdAndDelete(id);

    return NextResponse.json({success:true,message:"Note deleted successfully"},{status:200})
    }
    catch(error){
        return NextResponse.json({success:false,message:"Internal server error"},{status:500})
    }
}




    










        


   
  


