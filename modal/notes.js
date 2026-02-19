import { kMaxLength } from "buffer";
import mongoose from "mongoose";

const NotesSchema= new mongoose.Schema({
    title:{
        type:String,
        minLength:3,
        maxLength:20,
        required:true
    },
    content:{
        type:String,
        minLength:10,
        maxLength:1000,
        required:true
    }
})

const Notes = mongoose.models.Notes || mongoose.model("Notes", NotesSchema);

export default Notes;
