import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcryptjs";
const UserSchema = new mongoose.Schema({
    email:{
        type:String,
        required:[true, "Email is required"],
        unique:[true, "Email already exists"],
        trim :true,
        lowercase:true,
        validate: {
            validator: function(value) {
                return validator.isEmail(value);
            },
            message: "Please enter a valid email"
        }
        
    },
    name:{
        type:String,
        required:[true, "Name is required"],
        trim:true

    },
    password:{
        type:String,
        required:[true, "Password is required"],
        minlength:[6, "Password must be at least 6 characters long"],
        select:false
    },
    systemUser:{
        type:Boolean,
        default:false,
        immutable:true,
        select:false
    }
},{timestamps:true});

UserSchema.pre("save", async function(){
    if(!this.isModified("password")){
        return ;
    }
    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash;
    

});
UserSchema.methods.comparePassword = async function(candidatePassword){
    return await bcrypt.compare(candidatePassword, this.password);
}



const User = mongoose.model("User", UserSchema);
export default User;