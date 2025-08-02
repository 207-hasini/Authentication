import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import transporter from '../config/nodemailer.js';

export const register= async(req, res)=> {
    const{name, email, password} = req.body;
    if (!name ||!email ||!password) {
        return res.json({success: false, message: "Missing Details"});}
        
    try{
        const existingUser = await userModel.findOne({email});
        if(existingUser){
            return res.json({success: false, message: "Email already exists"});
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        const user = new userModel({ name, email, password: hashedPassword });
        await user.save();  

        const token=jwt.sign({id:user._id}, process.env.JWT_SECRET, {expiresIn: '7d'});
        res.cookie('token', token, {httpOnly: true, 
            secure: process.env.NODE_ENV === 'production', 
            sameSite: process.env.NODE_ENV === 'production'? 'none' : 'strict',
            maxAge: 7*24*3600*1000});
        
        const mailOptions={
            from: process.env.SENDER_EMAIL,
            to: email,
            subject:"Welcome to our Quizlet",
            text: `Welcome to Quizlet! Your account for Quizlet has been created with the email ID: ${email}`
        }
        await transporter.sendMail(mailOptions) ;

        return res.json({success: true, message: "User registered successfully"});

    } catch(error){
        res.json({success: false, message: error.message});
    }}

export const login= async(req, res)=> {
    const {email, password} = req.body;
    if (!email ||!password) {
        return res.json({success: false, message: "Missing Details"});
    }
    try{

        const user= await userModel.findOne({email});
        if(!user){
            return res.json({success: false, message: "User not found"});
        }
        const isMatch= await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.json({success: false, message: "Password is incorrect"});
        }
        const token=jwt.sign({id:user._id}, process.env.JWT_SECRET, {expiresIn: '7d'});
        res.cookie('token', token, {httpOnly: true, 
            secure: process.env.NODE_ENV === 'production', 
            sameSite: process.env.NODE_ENV === 'production'? 'none' : 'strict',
            maxAge: 7*24*3600*1000});

            return res.json({success: true, message: "User logged in successfully"});

    }
    catch(error){
        res.json({success: false, message: error.message});
    }}

export const logout= async(req, res)=> {
            try{
                res.clearCookie('token', {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: process.env.NODE_ENV === 'production'? 'none' :'strict',
                });
                return res.json({success: true, message: "Logged out successfully"});
            }
            catch(error){
                res.json({success: false, message: error.message});
            }
        }

export const sendVerifyOtp= async(req, res)=>{
    try{
        const {userId}=req.body;
        const user=await userModel.findById(userId);
        if (!user){
            return res.json({success:false, message: "User not found"});
        }
        if(user.isAccountVerified){
            return  res.json({success:false, message: "Account already verified"});
    }
        const otp=String(Math.floor(Math.random()*900000 +100000));
        user.verifyOtp=otp;
        user.verifiedOtpExpireAt=Date.now() + 48*30*60*1000;
        await user.save();
        const mailOptions={
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject:"Quizlet ACcount verification OTP",
            text: `Your verification OTP is: ${otp}`

    }
    await transporter.sendMail(mailOptions) ;
    res.json({success: true, message: "OTP sent successfully"});
}
    catch(error){
        res.json({success: false, message: error.message});
    }
}

export const verifyEmail=async(req,res)=>{
    console.log("📨 /verify-account hit");
    const {userId, otp}=req.body;
    if (!userId ||!otp) {
        return res.json({success: false, message: "Missing Details"});
    }
    try{
        const user= await userModel.findById(userId);
        if (!user){
            return res.json({success: false, message: "User not found"});
        }
        if (user.verifyOtp!== otp || user.verifyOtp===''){
            return res.json({success: false, message: "Invalid OTP"});
        }
        if (user.verifiedOtpExpireAt<Date.now()){
            return res.json({success:false, message:"OTP expired"});
        }
        user.isAccountVerified=true;
        user.verifyOtp='';
        user.verifiedOtpExpireAt=0;
        await user.save();
        return res.json({success:true, message: "Account verified successfully"});
    }catch(error){res.json({success: false, message: error.message});

}}
  
export const isAuthenticated = async(req, res)=>{
    try{

        res.json({success: true, isAuthenticated:!!req.cookies.token});

    }catch(error){
        res.json({success: false, message: error.message});
    }
}
    
export const sendResetOtp= async(req, res)=>{
    const {email}=req.body;
    if (!email) {
        return res.json({success: false, message: "Missing Details"});
    }
    try{

        const user= await userModel.findOne({email});
        if (!user){
            return res.json({success: false, message: "User not found"});
        }
        const otp=String(Math.floor(Math.random()*900000 +100000));
        user.resetOtp=otp;
        user.resetOtpExpireAt=Date.now() + 15*60*1000;
        await user.save();
        const mailOptions={
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject:"Password Reset OTP",
            text: `Your password reset OTP is: ${otp}`

    }
    await transporter.sendMail(mailOptions) ;
    return res.json({success: true, message: "OTP sent successfully"});
} catch(error){
        res.json({success: false, message: error.message});}
    
}

export const resetPassword=async(req,res)=>{
    const {email, otp, newPassword}=req.body;
    if (!email ||!otp ||!newPassword) {
        return res.json({success: false, message: "Missing Details"});
    }
    try{

        const user= await userModel.findOne({email});
        if (!user){
            return res.json({success: false, message: "User not found"});
        }
        if (user.resetOtp!== otp || user.resetOtp===''){
            return res.json({success: false, message: "Invalid OTP"});
        }
        if (user.resetOtpExpireAt<Date.now()){
            return res.json({success:false, message:"OTP expired"});
        }
        const hashedPassword=await bcrypt.hash(newPassword, 10);
        user.password=hashedPassword;
        user.resetOtp='';
        user.resetOtpExpireAt=0;
        await user.save();
        return res.json({success:true, message: "Password reset successfully"});

    }catch(error){
        res.json({success: false, message: error.message});}
    }

