
const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

mongoose.connect('mongodb://127.0.0.1:27017/djskonek');

const messageSchema = new mongoose.Schema({
    user: String,
    club: String,
    icon: String,
    content: String,
    type: String,
    timestamp: { type: Date, default: Date.now, expires: '3d' }
});

const Message = mongoose.model('Message', messageSchema);

app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, uuidv4() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });
if (!require('fs').existsSync('uploads')) {
    require('fs').mkdirSync('uploads');
}

app.post('/upload', upload.single('file'), (req, res) => {
    res.json({ filePath: '/uploads/' + req.file.filename });
});

io.on('connection', (socket) => {
    socket.on('join', async () => {
        const messages = await Message.find().sort({ timestamp: 1 });
        socket.emit('loadMessages', messages);
    });

    socket.on('message', async (data) => {
        const msg = new Message(data);
        await msg.save();
        io.emit('message', data);
    });

    socket.on('typing', (user) => {
        socket.broadcast.emit('typing', user);
    });

    socket.on('seen', (user) => {
        socket.broadcast.emit('seen', user);
    });
});

server.listen(3000, () => console.log('Server running on http://localhost:3000'));
