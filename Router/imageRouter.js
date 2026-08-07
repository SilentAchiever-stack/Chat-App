const express = require('express');
const router = express.Router();
const { UploadImagetocloudinary } = require('../Controller.js/image');
const {upload} = require('../MiddleWare.js/uploadFile');
const {auth} = require('../MiddleWare.js/AuthMiddleware');

router.post('/upload',auth, upload.single('file'), UploadImagetocloudinary);

module.exports = router;

