require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors'); // add this

const ChatMW = require('./MiddleWare.js/ChatMW.js');
const ChatApp = require('./Controller.js/ChatApp.js');
const ImageRouter = require('./Router/imageRouter.js');
const Router = require('./Router/userRoute');
const landingPage = require('./landingpage.js')
const ConnectDB = require('./Database/database');

const app = express();

ConnectDB();

const cookieParser = require('cookie-parser');
app.use(cookieParser());

app.use(cors({
    origin: true, 
    credentials: true 
}));

app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: true,
        credentials: true
    }
});
app.get('/', (req, res) => {
  res.send(landingPage);
});
app.use('/api', Router);
app.use('/api', ImageRouter);
io.use(ChatMW);
ChatApp(io);

const port = process.env.PORT || 3001;
server.listen(port, () => {
    console.log(`Server is now running on http://localhost:${port}`);
});