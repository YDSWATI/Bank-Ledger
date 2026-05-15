import mongoose from "mongoose";


const LedgerSchema = new mongoose.Schema({

    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Account",
        required:[true, "Ledger entry must be associated with an account"],
        index:true,
        immutable:true

    },

    amount:{
        type:Number,
        required:[true, "Amount is required"],
        immutable:true
    },
    transaction:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Transaction",
        required:[true, "Ledger entry must be associated with a transaction"],
        index:true,
        immutable:true
    },

    type:{
        type:String,
        enum:{
            values:["DEBIT","CREDIT"],
            message:"Type must be either DEBIT or CREDIT"
        },
        required:[true, "Type is required"],
        immutable:true
    }
},{timestamps:true});



const preventLedgerModification = function(){  
    throw new Error("Ledger entries cannot be modified after creation");   
}
LedgerSchema.pre("findOneAndUpdate", preventLedgerModification);
LedgerSchema.pre("findOneAndReplace", preventLedgerModification);
LedgerSchema.pre("findOneAndDelete", preventLedgerModification);
LedgerSchema.pre("updateOne", preventLedgerModification);
LedgerSchema.pre("updateMany", preventLedgerModification);
LedgerSchema.pre("update", preventLedgerModification);
LedgerSchema.pre("remove", preventLedgerModification);
LedgerSchema.pre("deleteOne", preventLedgerModification);

export const Ledger = mongoose.model("Ledger", LedgerSchema);