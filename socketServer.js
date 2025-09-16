const { birdEmitter, getConnectionStatus, getLastData } = require("./birdClient")

function initSocketServer(io) {
  console.log("Socket server initialized");
  
  setInterval(() => {
    const status = getConnectionStatus()
    io.emit("connectionStatus", status)
  }, 10000)
  
  birdEmitter.on("marketcap", (data) => {
    io.emit("marketcapData", data)
  })
  
  birdEmitter.on("connectionStatus", (status) => {
    io.emit("connectionStatus", {
      isConnected: status,
      timestamp: Date.now()
    })
  })
  
  io.on("connection", (socket) => {
    const status = getConnectionStatus()
    socket.emit("connectionStatus", status)
    const lastData = getLastData()
    if (lastData.marketcap !== null) {
      socket.emit("marketcapData", lastData)
    }
    socket.on("requestStatus", () => {
      const s = getConnectionStatus()
      socket.emit("connectionStatus", s) 
    })
    socket.on("requestData", () => {
      const ld = getLastData()
      if (ld.marketcap !== null) {
        socket.emit("marketcapData", ld)
      }
    })
    socket.on("disconnect", () => {})
  })
}
module.exports = { initSocketServer }
