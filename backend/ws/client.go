package ws

import (
	"sync"

	"github.com/gorilla/websocket"
)

type Client struct {
	ID      string
	Conn    *websocket.Conn
	partner *Client
	roomID  string
	writeMu sync.Mutex
	stateMu sync.Mutex
}

func NewClient(id string, conn *websocket.Conn) *Client {
	return &Client{
		ID:   id,
		Conn: conn,
	}
}

func (c *Client) GetID() string {
	return c.ID
}

// SendJSON safely serializes and writes JSON over the WebSocket
func (c *Client) SendJSON(v any) {
	c.writeMu.Lock()
	defer c.writeMu.Unlock()
	_ = c.Conn.WriteJSON(v)
}

// SendRaw safely forwards raw JSON bytes (used for WebRTC signaling)
func (c *Client) SendRaw(data []byte) {
	c.writeMu.Lock()
	defer c.writeMu.Unlock()
	_ = c.Conn.WriteMessage(websocket.TextMessage, data)
}

func (c *Client) SetPartner(partner *Client, roomID string) {
	c.stateMu.Lock()
	defer c.stateMu.Unlock()
	c.partner = partner
	c.roomID = roomID
}

func (c *Client) GetPartner() *Client {
	c.stateMu.Lock()
	defer c.stateMu.Unlock()
	return c.partner
}

func (c *Client) ClearPartner() *Client {
	c.stateMu.Lock()
	defer c.stateMu.Unlock()
	old := c.partner
	c.partner = nil
	c.roomID = ""
	return old
}
