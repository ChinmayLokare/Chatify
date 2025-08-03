const express = require('express');
const cors = require("cors");
const mongoose = require("mongoose");
const userRoutes = require('./routes/userRoutes');
const messageRoutes = require('./routes/messagesRoute');
const avatarRoutes = require('./routes/avatarRoutes')

const app = express();
const socket = require('socket.io');
require("dotenv").config();

const corsOptions = {
    origin: process.env.FRONTEND_URL,
    credentials: true,
}
app.use(cors(corsOptions));

app.use(express.json());
app.use('/api/auth', userRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/avatars', avatarRoutes);

mongoose.connect(process.env.MONGO_URL, {
    // useNewUrlParser: true,
    // useUnifiedTopology: true,
}).then(() => {
    console.log('DB connected');
}).catch((e) => {
    console.error("DB Connection Error:", e.message);
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
    console.log(`Server started on ${PORT}`);
});

const io = socket(server, {
    cors: {
        origin: process.env.FRONTEND_URL,
        credentials: true,
    },
});

global.onlineUsers = new Map();

io.on('connection', (socket) => {
    global.chatSocket = socket;
    socket.on("add-user", (userId) => {
        onlineUsers.set(userId, socket.id);
        io.emit("get-users", Array.from(onlineUsers.keys()));
    });
    socket.on("send-msg", (data) => {
        //console.log('data', data);
        const sendUserSocket = onlineUsers.get(data.to);
        if (sendUserSocket) {
            // console.log('data', data);
            socket.to(sendUserSocket).emit("msg-receive", data.message);
        }
    });

    socket.on('disconnect', () => {
        // Find and remove the user who disconnected
        for (let [userId, socketId] of onlineUsers.entries()) {
            if (socketId === socket.id) {
                onlineUsers.delete(userId);
                break;
            }
        }
        io.emit("get-users", Array.from(onlineUsers.keys())); // Inform all clients the user has gone offline
    });

});