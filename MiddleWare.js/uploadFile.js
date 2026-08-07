const multer = require('multer');
const path = require('path');

const FileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'upload/')
    },
    filename: function (req,file,cb) {
        cb(null,
        file.fieldname + "-" + Date.now() + path.extname(file.originalname));
    }
});

const checkFilter = (req, file, cb) => {
const allowedTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'video/mp4', 'video/quicktime', 'video/x-msvideo',
        'application/pdf', 'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
        'text/plain'
    ];
    if(allowedTypes.includes(file.mimetype)){
        cb(null, true);
    } else {
        cb(new Error('Invalid file type.'), false);
    }
}
const upload = multer({
    storage: FileStorage,
    fileFilter: checkFilter,
    limits: {
        fileSize: 100 * 1024 * 1024 // 100MB
    }
});



module.exports = {upload};