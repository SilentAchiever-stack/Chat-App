const Mongoose = require('mongoose');

const imageFiles = new Mongoose.Schema({
url : {
    type:String,
    required:true
},

publicId :{
type:String,
required:true
},
uploadedBy : {
    type : Mongoose.Schema.Types.ObjectId,
    ref : 'User',
    required: true
}
},{timestamps: true});

module.exports = Mongoose.model('Image', imageFiles)