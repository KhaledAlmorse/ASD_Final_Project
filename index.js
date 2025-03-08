const path = require("path");

const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const dotenv = require("dotenv");
dotenv.config({ path: "config.env" });

const morgan = require("morgan");

const ApiError = require("./utils/apiError");
const globalError = require("./middlware/errMiddlware");
const dbConnection = require("./config/database");

//* import our routes
const userRoute = require("./routes/userRoutes");
const parentRoute = require("./routes/parentRoutes");
const authRoute = require("./routes/authRoutes");
const doctorRoute = require("./routes/doctorRoutes");
const appointmentRoute = require("./routes/appointmentRoutes");
const reviewRoute = require("./routes/reviewRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: "*" } });

const usersOnline = new Map();

//* Socket.io Setup
io.on("connection", (socket) => {
  console.log(` User Connected: ${socket.id}`);

  socket.on("joinRoom", (userId) => {
    socket.join(userId);
    usersOnline.set(userId, socket.id);
    io.emit("userOnline", { userId });
  });

  socket.on("sendMessage", async (data) => {
    const { sender, receiver, message } = data;

   
    io.to(receiver).emit("receiveMessage", { sender, message, status: "sent" });

    try {
      
      const notification = await Notification.create({
        recipient: receiver,
        sender: sender,
        type: "message",
        content: message,
        link: `/chat/${receiver}`,
      });

      io.to(receiver).emit("newNotification", notification);
    } catch (error) {
      console.error("Error saving notification:", error.message);
    }
  });

  socket.on("messageDelivered", (messageId, receiver) => {
    io.to(receiver).emit("messageDelivered", { messageId });
  });

  socket.on("messageRead", (messageId, receiver) => {
    io.to(receiver).emit("messageRead", { messageId });
  });

  socket.on("typing", (receiver) => {
    io.to(receiver).emit("typing", { sender: socket.id });
  });

  socket.on("stopTyping", (receiver) => {
    io.to(receiver).emit("stopTyping", { sender: socket.id });
  });

  socket.on("disconnect", () => {
    const userId = [...usersOnline.entries()].find(([key, value]) => value === socket.id)?.[0];

    if (userId) {
      usersOnline.delete(userId);
      io.emit("userOffline", { userId });
    }
  });
});


//* DB Connection
dbConnection();


//* Middlwares
app.use(express.json());
app.use(express.static(path.join(__dirname, "uploads")));

if (process.env.MODE_ENV === "development") {
  app.use(morgan("dev"));
  console.log(`Mode: ${process.env.MODE_ENV}`);
}

//*Mount Routes
app.use("/api/v1/users", userRoute);
app.use("/api/v1/parents", parentRoute);
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/doctors", doctorRoute);
app.use("/api/v1/appointment", appointmentRoute);
app.use("/api/v1/reviews", reviewRoute);
app.use("/api/v1/chats", chatRoutes);
//Mount Routes
app.get("/", (req, res) => {
  res.send("<h1>صلي علي النبي كدا</h1>");
});

app.all("*", (req, res, next) => {
  next(new ApiError(`can't find this route: ${req.originalUrl}`, 400));
});

//*Global error handel Middlware(inside the express)
app.use(globalError);

const PORT = process.env.PORT;
 server.listen(PORT, () => {
  console.log(`App Running On PORT: ${PORT}`);
});

//* Global error handle Middlware (outside the express || mongoodb || Server Error)
process.on("unhandledRejection", (err) => {
  console.error(`unhandledRejection Errors: ${err.name} | ${err.message}`);

  server.close(() => {
    console.error(`Shutting down....`);
    process.exit(1);
  });
});
