const { client: WebSocketClient } = require("websocket")
const util = require("util")
const EventEmitter = require("events")

class BirdEmitter extends EventEmitter {}
const birdEmitter = new BirdEmitter()

let isConnected = false
let lastMarketcap = null
let lastPrice = null
let reconnectTimeout = null

function connectToBird() {
  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout)
  }
  
  const client = new WebSocketClient()
  
  client.on("connectFailed", (error) => {
    console.error("[Birdeye] Connect error:", error)
    handleDisconnect()
  })
  
  client.on("connect", (connection) => {
    console.log("[Birdeye] WebSocket connected.")
    isConnected = true
    birdEmitter.emit('connectionStatus', true)
    
    connection.on("error", (error) => {
      console.error("[Birdeye] Connection error:", error)
      handleDisconnect()
    })
    
    connection.on("close", () => {
      console.log("[Birdeye] Connection closed. Reconnecting...")
      handleDisconnect()
    })
    
    connection.on("message", (message) => {
      if (message.type === "utf8") {
        try {
          const data = JSON.parse(message.utf8Data)
          if (data.type === "PRICE_DATA") {
            const price = parseFloat(data.data.c) || 0
            const marketcapValue = isNaN(price) ? 0 : Math.floor(price * 1000000000)
            
            if (!isNaN(marketcapValue) && marketcapValue > 0) {
              lastPrice = price
              lastMarketcap = marketcapValue
              birdEmitter.emit("marketcap", {
                value: marketcapValue,
                price: price,
                timestamp: Date.now()
              })
            }
          }
        } catch (err) {
          console.error("[Birdeye] JSON parse error:", err)
        }
      }
    })
    
    const msg = {
      type: "SUBSCRIBE_PRICE",
      data: {
        chartType: "1m",
        currency: "usd",
        address: process.env.CONTRACT
      }
    }
    
    connection.sendUTF(JSON.stringify(msg))
    console.log(`[Birdeye] Subscription sent for token: ${process.env.CONTRACT}`)
  })
  
  const apiKey = process.env.BIRDEYE_API
  const chain = process.env.CHAIN || "base"
  const wsUrl = util.format(
    "wss://public-api.birdeye.so/socket/%s?x-api-key=%s",
    chain,
    apiKey
  )
  
  client.connect(wsUrl, "echo-protocol", "https://birdeye.so")
}

function handleDisconnect() {
  isConnected = false
  birdEmitter.emit('connectionStatus', false)
  if (!reconnectTimeout) {
    reconnectTimeout = setTimeout(() => {
      reconnectTimeout = null
      connectToBird()
    }, 5000)
  }
}

function getConnectionStatus() {
  return {
    isConnected,
    lastUpdate: lastMarketcap ? Date.now() : null
  }
}

function getLastData() {
  return {
    marketcap: lastMarketcap,
    price: lastPrice,
    timestamp: Date.now()
  }
}

module.exports = {
  connectToBird,
  birdEmitter,
  getConnectionStatus,
  getLastData
}
