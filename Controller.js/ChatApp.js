const Message = require('../Model.js/Message.js');
const User = require('../Model.js/User.js'); 
//const getAIResponse = require('../AiService/aiService.js');

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log('a user connected');

//user joining a group chat
   socket.on('joinRoom',(data)=>{
        socket.join(data.room);

        socket.to(data.room).emit('userjoined',{ username: data.username, message: `${data.username} has joined the room.` });
   });

//user typing in a group chaat
  socket.on('usertyping',(data)=>{  
console.log('User is typing', data)

socket.to(data.room).emit('usertyping',{
    message:`${data.name} is typing`,
 });
  });

 socket.on('stoptyping',(data)=>{
    socket.to(data.room).emit('stoptyping',{
        message:`${data.name} has stopped typing`,
     });
    });

 //user sending message in a group chat
socket.on('sendMessage', async (data) => {

    const user = await User.findById(socket.userId);

    if (!user) {
        return socket.emit('errorMessage', { message: 'User not found' });
    }

    const newMessage = await Message.create({
        userId: socket.userId,
        username: user.username,
        message: data.message || null,
        fileUrl: data.fileUrl || null,
        fileType: data.fileType || null,
        room: data.room
    });

    io.to(data.room).emit('sendMessage', {
        message: newMessage
    });

});

//user is online in a group chat
socket.on('userOnline',(data)=>{
    console.log('User is online', data)

    socket.to(data.room).emit('userOnline',{
        message:`${data.name} is online`,
    })
});

//user is offline in a group chat
socket.on('useroffline',(data)=>{
    console.log('User is offline', data)

    socket.to(data.room).emit('userOffline',{
        message:`${data.name} is offline`,
    });
});

//user leaving a group chat
socket.on('leaveRoom',(data)=>{
    socket.leave(data.room);

    socket.to(data.room).emit('userleft',{
        message:`${data.username} has left the room.`,
 
  });

});


//single user chat

socket.on('sendPrivateMessage', async (data) => {
const roomId = [socket.userId, data.receiverid].sort().join('-');
   socket.join(roomId);

   const user = await User.findById(socket.userId);

   if (!user) {
       return socket.emit('errorMessage', { message: 'User not found' });
   }

   const newMessage = await Message.create({
    userId: socket.userId,
    username: user.username,  
    room: roomId,
    message: data.message || null,
    fileUrl: data.fileUrl || null,
    fileType: data.fileType || null,
});

socket.to(roomId).emit('senddirectMessage', {
    message:newMessage
 });
});

//user openin Ai chat 
socket.on('openAichat',async (data)=>{
    const user = await User.findById(socket.userId); 

    if (!user) {
        return socket.emit('errorMessage', { message: 'User not found' });
    }

    const hours = new Date().getHours();

    let greeting;
    if (hours < 12) {
        greeting = `Good morning, ${user.username}! How can I assist you today?`;
    } else if (hours < 16) {
        greeting = `Good afternoon, ${user.username}! How can I assist you today?`;
    } else {
        greeting = `Good evening, ${user.username}! How can I assist you today?`;
    };

    io.to(data.room).emit('receiveGreetingFromAI', {
        message: greeting
    });

})

/* //user chatting with Ai
socket.on('sendMessageToAI', async (data) => {
    const aiResponse = await getAIResponse(data.message);

    const newMessage = await Message.create({
        userId: socket.userId,
        username: 'AI',
        message: aiResponse,
        fileUrl: data.fileUrl || null,
        fileType: data.fileType || null,
        room: data.room
    });
    io.to(data.room).emit('receiveMessageFromAI', {
        message:newMessage,
    });
});

  })
} */
/* If the person is just sending plain text, no file attached → data.fileUrl was never included in what the client sent → it doesn't exist → falls back to null
If the person is sending an image/video/document with no caption text → data.fileUrl does exist (the file's real address) → it gets saved as-is, the real URL, not null */