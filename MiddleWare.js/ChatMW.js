const jwt = require('jsonwebtoken');

const ChatMW = (socket,next)=>{
     const token = socket.handshake.auth.access;
    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET_KEY);
        socket.user = decoded.userId;
        next();
    }catch(err){
        console.error('Token verification failed:', err);
          next(new Error('Authentication failed'));
    }
}

module.exports = ChatMW;