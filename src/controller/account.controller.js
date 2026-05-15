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

const getUserAccounts = async(req, res) => {
    const user = req.user;
    const accounts = await Account.find({user:user._id})
        .populate("user");
    res.status(200).json({
        accounts
    });
}  

const getAccountBalance = async(req, res) => {
    const user = req.user;
    const account = await Account.findOne({user:user._id, status:"ACTIVE"});
    if(!account){
        return res.status(404).json({
            message:"Account not found"
        });
    }
    const balance = await account.getBalance();
    res.status(200).json({
        balance
    });
}

export {createAccount, getUserAccounts, getAccountBalance};