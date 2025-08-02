import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import cookieParser from 'cookie-parser';

import connectDb from './config/mongodb.js';
import authRouter from './routes/authRoutes.js';
import userRouter from './routes/userRoutes.js';

const allowedOrigins=['http://localhost:5173'];

connectDb();
const app=express();
const port=process.env.PORT || 5000;
app.use(cors({origin: allowedOrigins, credentials: true}));
app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {res.send('Hello hiiii!')});
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);


app.listen(port, () => console.log(`Server running on port ${port}`));
