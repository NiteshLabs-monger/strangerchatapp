package ws

import (
	"backend/matchmaker"
	"backend/models"
	"encoding/json"

	"log"
	"net/http"

	"github.com/google/uuid"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {

		return true
	},
}

func ServeWS(hub *Hub, mm *matchmaker.Matchmaker, w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("WebSocket upgrade failed:", err)
		return
	}

	// Limit incoming messages to 16 KB to prevent memory abuse
	conn.SetReadLimit(16 * 1024)

	client := NewClient(uuid.NewString(), conn)
	hub.Register(client)

	// Cleanup when user closes tab or loses connection
	defer func() {
		mm.Remove(client.ID)
		if partner := client.ClearPartner(); partner != nil {
			partner.ClearPartner()
			partner.SendJSON(map[string]any{"type": "partner_disconnected"})
		}
		hub.Unregister(client)
		conn.Close()
	}()

	for {
		_, rawMsg, err := conn.ReadMessage()
		if err != nil {
			break
		}

		var event models.IncomingEvent
		if err := json.Unmarshal(rawMsg, &event); err != nil {
			client.SendJSON(map[string]any{"type": "error", "message": "error parsing message"})
			continue
		}

		switch event.Type {
		case "find_match", "skip":

			// If user was already chatting, notify old partner before searching again
			if oldPartner := client.ClearPartner(); oldPartner != nil {
				oldPartner.ClearPartner()
				oldPartner.SendJSON(map[string]any{"type": "Stranger has disconnected"})
			}

			var req models.MatchPrefs
			if err := json.Unmarshal(event.Payload, &req); err != nil {
				client.SendJSON(map[string]any{"type": "error", "message": "Invalid filter payload"})
				continue
			}

			result, err := mm.FindOrEnqueue(&matchmaker.QueueEntry{
				UserID: client.ID,
				Conn:   client,
				Prefs:  req,
			})

			if err != nil {
				client.SendJSON(map[string]any{"type": "error", "message": err.Error()})
				continue
			}

			if result != nil {
				partnerClient, ok := result.Partner.Conn.(*Client)
				if !ok {
					continue
				}

				client.SetPartner(partnerClient)
				partnerClient.SetPartner(client)

				clientMatchPayload := map[string]any{
					"type":            "match_found",
					"commonInterests": result.CommonInterests,
					"Country":         result.Partner.Prefs.MyCountry,
				}
				partnerMatchPayload := map[string]any{
					"type":            "match_found",
					"commonInterests": result.CommonInterests,
					"Country":         req.MyCountry,
				}

				client.SendJSON(clientMatchPayload)
				partnerClient.SendJSON(partnerMatchPayload)
			} else {
				client.SendJSON(map[string]any{"type": "searching"})
			}

		// Relay chat messages, reactions, typing indicators, and WebRTC video signaling directly to partner
		case "message", "reaction", "typing", "remove-reaction",
			"call_request", "call_accept", "call_reject", "call_end",
			"webrtc_offer", "webrtc_answer", "webrtc_ice":
			if partner := client.GetPartner(); partner != nil {
				partner.SendRaw(rawMsg)
			}
		}
	}
}
