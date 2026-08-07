
require('dotenv').config(); // MUST BE LINE 1 BEFORE ANY OTHER REQUIRES

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const ChatMW = require('./MiddleWare.js/ChatMW.js');
const ChatApp = require('./Controller.js/ChatApp.js');
const ImageRouter = require('./Router/imageRouter.js');
const Router = require('./Router/userRoute');
const ConnectDB = require('./Database/database');

const app = express();

// Connect to Database AFTER dotenv is configured
ConnectDB();
const cookieParser = require('cookie-parser');
app.use(cookieParser());
app.use(express.json());
const server = http.createServer(app);
const io = new Server(server);

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html'); 
});
app.use('/api', Router);
app.use('/api', ImageRouter);
io.use(ChatMW);
ChatApp(io);

const port = process.env.PORT || 3000;
server.listen(port, () => {
    console.log(`Server is now running on http://localhost:${port}`);
});


