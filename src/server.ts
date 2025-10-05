// src/server.ts
import express from 'express';
import http from 'http';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import userRouter from './routes/user';
import { userFromCookie } from './middleware/userFromCookie';
import cors from 'cors';

dotenv.config();

const app = express();
const server = http.createServer(app);

app.use(
  cors({
    origin: 'http://localhost:3000',
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use(userFromCookie);

app.use('/api/user', userRouter);

app.get('/health', (_req, res) => res.json({ ok: true }));

const port = parseInt(process.env.PORT || '4000', 10);
server.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on port ${port}`);
});
