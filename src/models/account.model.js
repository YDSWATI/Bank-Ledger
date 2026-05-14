import mongoose from "mongoose";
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

const Account = mongoose.model("Account", AccountSchema);
export default Account;