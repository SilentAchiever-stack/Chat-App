const Mongoose = require('mongoose');

const MessageSchema = new Mongoose.Schema({
    username: String,
    room: String,
    message: String,
}, { timestamps: true });

module.exports = Mongoose.model('Message', MessageSchema);