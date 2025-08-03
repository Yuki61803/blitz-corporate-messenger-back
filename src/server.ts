require('dotenv').config();

import { Request, Response, NextFunction, Application } from 'express';

const express = require('express');
const https = require('https');
const http = require('http');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const { Server } = require('socket.io');
const accessLogStream = fs.createWriteStream(path.resolve(__dirname, '../access.log'), { flags: 'a' });
const userApiBootstrap = require('./controllers/http/bootstrap').default;

const admin = require("firebase-admin");
const serviceAccount = require(path.resolve(__dirname, "../firebase_key.json"));

//Нужно указать https://{project ID}.firebaseio.com
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  database: '',
});

export const db: any = admin.firestore();

const options = {
  key: fs.readFileSync(path.join(__dirname, '../ssl/private.key')),
  cert: fs.readFileSync(path.join(__dirname, '../ssl/certificate.crt')),
};
const app: Application = express();

// CORS
app.use(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  res.header('Access-Control-Allow-Origin', 'https://honest-ads-double.loca.lt'); //URL фронтенда http://192.168.1.42:5173
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  next();
});
//

var qs = require('qs')
app.set('query parser', function (str: string) {
  return qs.parse(str, { /* custom options */ })
})
app.use(cookieParser());
app.use(express.json());
app.use(express.static(path.resolve(__dirname, '../public/')))
app.use(morgan('combined', { stream: accessLogStream }));
app.use('/api/v1', userApiBootstrap);


app.get('/', function (req: Request, res: Response) {
  res.send('Hi!');
})

const server = http.createServer(/*options,*/ app); //http заменить на https, когда будет нужно
export const io = new Server(server, {
  cors: {
    origin: "https://honest-ads-double.loca.lt", //URL фронтенда http://192.168.1.42:5173
    methods: ["GET", "POST", "DELETE"],
    credentials: true,
  },
});
import './controllers/websocket/websocket';

server.listen(process.env['PORT'], () => {
  console.log('server started at: ' + process.env['PORT']);
});