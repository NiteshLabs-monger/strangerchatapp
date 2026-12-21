package models

import "encoding/json"

// IncomingEvent is the JSON wrapper sent from React over WebSocket
type IncomingEvent struct {
	Type    string          `json:"type"`
	Payload json.RawMessage `json:"payload"`
}

// MatchRequest holds the user's profile and partner filter preferences
type MatchPrefs struct {
	MyGender         string   `json:"myGender"`         // "male" | "female" | "other"
	MyAge            int      `json:"myAge"`            // 18 - 99
	MyCountry        string   `json:"myCountry"`        // 2-letter ISO code e.g. "IN", "US"
	PreferredGender  string   `json:"preferredGender"`  // "any" | "male" | "female"
	MinAge           int      `json:"minAge"`           // 18 - 99
	MaxAge           int      `json:"maxAge"`           // 18 - 99
	PreferredCountry string   `json:"preferredCountry"` // "ANY" or 2-letter ISO code
	Interests        []string `json:"interests"`        // Max 6 tags
}

type MatchRequest struct {
	Type  string     `json:"type"`
	Prefs MatchPrefs `json:"preferences"`
}
