import mongoose from "mongoose";
import Account from "../models/account.model.js";
import { Transaction } from "../models/transaction.model.js";
import { Ledger } from "../models/ledger.model.js";

const createTransaction = async(req, res) => {

}

const createInitialFundsTransaction = async(req,res) => {

    const {toAccount, amount, idempotencyKey} = req.body;

    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:"To account, amount and idempotency key are required"
        });
    }

    const session = await mongoose.startSession();

    try{

        session.startTransaction();

        const toUserAccount = await Account.findById(toAccount);

        if(!toUserAccount){
            return res.status(404).json({
                message:"To account not found"
            });
        }

        const fromUserAccount = await Account.findOne({
            systemUser:true,
            user:req.user._id
        });

        console.log("from Account:", fromUserAccount);
        console.log("User:", req.user);
        if(!fromUserAccount){
            return res.status(404).json({
                message:"System account for user not found"
            });
        }

        const transactionArray = await Transaction.create([{
            fromAccount:fromUserAccount._id,
            toAccount:toUserAccount._id,
            amount,
            idempotencyKey,
            status:"PENDING"
        }], {session});

        const transaction = transactionArray[0];

        await Ledger.create([{
            account:fromUserAccount._id,
            amount,
            transaction:transaction._id,
            type:"DEBIT",
        }], {session});

        await Ledger.create([{
            account:toUserAccount._id,
            amount,
            transaction:transaction._id,
            type:"CREDIT",
        }], {session});

        transaction.status = "COMPLETED";

        await transaction.save({session});

        await session.commitTransaction();

        res.status(201).json({
            message:"Initial funds transaction completed successfully",
            transaction
        });

    }catch(error){

        await session.abortTransaction();

        res.status(500).json({
            message:error.message
        });

    }finally{

        session.endSession();

    }
}

export {createTransaction, createInitialFundsTransaction};