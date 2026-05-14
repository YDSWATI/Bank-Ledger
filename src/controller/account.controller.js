import Account from "../models/account.model.js";



const createAccount = async(req, res) => {
    const user = req.user;

        const account = await Account.create({
            user:user._id,
            status:"ACTIVE",
            currency:"INR"
        });

        const accountData = await Account.findById(account._id)
            .populate("user");

        res.status(201).json({
            message:"Account created successfully",
            account:accountData
        });
}

export {createAccount};