import mongoose from "mongoose";
import { Ledger } from "./ledger.model.js";
const AccountSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:[true, "Account must be associated with a user"],
        index:true
    },
    status:{
        type:String,
        enum:{
            values:["ACTIVE","FROZEN","CLOSED"],
            message:"Status must be either ACTIVE, FROZEN, or CLOSED"
         
        },
    },
    currency:{
        type:String,
        required:[true, "Currency is required"],
        uppercase:true,
        default:"INR"
    },
    

},{timestamps:true});

AccountSchema.index({user:1,status:1});//compound index to optimize queries based on user and status






AccountSchema.methods.getBalance = async function(){
    const Ledger = mongoose.model("Ledger");
    const debitEntries = await Ledger.aggregate([
        {$match:{account:this._id, type:"DEBIT"}},
        {$group:{_id:null, totalDebit:{$sum:"$amount"}}}
    ]);
    const creditEntries = await Ledger.aggregate([
        {$match:{account:this._id, type:"CREDIT"}},
        {$group:{_id:null, totalCredit:{$sum:"$amount"}}}
    ]); 
    const totalDebit = debitEntries[0]?.totalDebit || 0;
    const totalCredit = creditEntries[0]?.totalCredit || 0;
    return totalCredit - totalDebit;
}




const Account = mongoose.model("Account", AccountSchema);
export default Account;