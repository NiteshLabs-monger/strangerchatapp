package ws

import "sync"

type Hub struct {
	mu      sync.RWMutex
	clients map[string]*Client
}

func NewHub() *Hub {
	return &Hub{
		clients: make(map[string]*Client),
	}
}

func (h *Hub) Register(c *Client) {
	h.mu.Lock()
	h.clients[c.ID] = c
	count := len(h.clients)
	h.mu.Unlock()

	h.broadcastActiveUsers(count)
}

func (h *Hub) Unregister(c *Client) {
	h.mu.Lock()
	delete(h.clients, c.ID)
	count := len(h.clients)
	h.mu.Unlock()

	h.broadcastActiveUsers(count)
}

func (h *Hub) broadcastActiveUsers(count int) {
	h.mu.RLock()
	defer h.mu.RUnlock()

	msg := map[string]any{
		"type":  "active_users",
		"count": count,
	}

	for _, client := range h.clients {
		go client.SendJSON(msg)
	}
}
