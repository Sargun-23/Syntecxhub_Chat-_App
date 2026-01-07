import React, { useState, useEffect } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

function Chat() {
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);
  const [user, setUser] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    socket.on("receiveMessage", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("chatHistory", (history) => {
      setMessages(history);
    });

    return () => {
      socket.off("receiveMessage");
      socket.off("chatHistory");
    };
  }, []);

  const joinRoom = () => {
    if (room && user) {
      socket.emit("joinRoom", room);
      setJoined(true);
    }
  };

  const sendMessage = () => {
    if (message) {
      socket.emit("sendMessage", {
        room,
        user,
        message
      });
      setMessage("");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      {!joined ? (
        <>
          <h2>Join Chat Room</h2>
          <input
            placeholder="Username"
            onChange={(e) => setUser(e.target.value)}
          />
          <br /><br />
          <input
            placeholder="Room Name"
            onChange={(e) => setRoom(e.target.value)}
          />
          <br /><br />
          <button onClick={joinRoom}>Join</button>
        </>
      ) : (
        <>
          <h2>Room: {room}</h2>
          <div style={{ border: "1px solid black", height: "300px", overflowY: "scroll" }}>
            {messages.map((msg, i) => (
              <p key={i}>
                <strong>{msg.user}:</strong> {msg.message}
              </p>
            ))}
          </div>
          <br />
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type message..."
          />
          <button onClick={sendMessage}>Send</button>
        </>
      )}
    </div>
  );
}

export default Chat;
