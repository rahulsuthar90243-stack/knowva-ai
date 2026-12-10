import mongoose from "mongoose";

const askQuestionSchema = new mongoose.Schema ({
    question: {
        type: String,
        required: true
    }
},
{timestamps: true}
)

const AskQuestion = mongoose.model("AskQuestion", askQuestionSchema);