import mongoose from "mongoose";
import Account from "../models/account.model.js";
import { Transaction } from "../models/transaction.model.js";
import { Ledger } from "../models/ledger.model.js";

const createTransaction = async(req, res) => {


        //Validate Request

        const {fromAccount, toAccount, amount, idempotencyKey} = req.body;
        if(!fromAccount || !toAccount || !amount || !idempotencyKey){
            return res.status(400).json({
                message:"From account, to account, amount and idempotency key are required"
            });
        }

        const  fromUserAccount = await Account.findOne({
            _id:fromAccount,
            
        });
        const toUserAccount = await Account.findOne({
            _id:toAccount,  
        });
        if(!fromUserAccount || !toUserAccount){
            return res.status(404).json({
                message:"From account or to account not found"
            });
        }

        //Validate idempotency key
        const existingTransaction = await Transaction.findOne({idempotencyKey});
        if(existingTransaction){
            if(existingTransaction.status === "COMPLETED"){
                return res.status(200).json({
                    message:"Transaction with the same idempotency key already completed"
                });
            }
            if(existingTransaction.status === "PENDING"){
                return res.status(200).json({
                    message:"Transaction with the same idempotency key is already in progress"
                });
            }
            if(existingTransaction.status === "FAILED"){
                return res.status(200).json({
                    message:"Transaction with the same idempotency key already failed"
                });
            }
            if(existingTransaction.status === "REVERSED"){
                return res.status(200).json({
                    message:"Transaction with the same idempotency key has been reversed"
                });
            }
        }

        //check Account Status
        if(fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE"){
            return res.status(400).json({
                message:"From account and to account must be active"
            });
        }

        //check Sufficient Balance
       const balance = await fromUserAccount.getBalance();
        if(balance < amount){
            return res.status(400).json({
                message:"Insufficient balance in from account"
            });
        }

        //create Transaction(PENDING)
        const session = await mongoose.startSession();
        session.startTransaction();
        const transaction = await Transaction.create([{
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status:"PENDING"
        }], {session});
        
        const debitLedgerEntry = await Ledger.create([{
            account:fromAccount,
            amount,
            transaction:transaction[0]._id,
            type:"DEBIT",
        }], {session});
        const creditLedgerEntry = await Ledger.create([{
            account:toAccount,
            amount,
            transaction:transaction[0]._id,
            type:"CREDIT",
        }], {session});
        transaction[0].status = "COMPLETED";
        await transaction[0].save({session});
        await session.commitTransaction();
        session.endSession();

        res.status(201).json({
            message:"Transaction completed successfully",
            transaction:transaction[0]
        });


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