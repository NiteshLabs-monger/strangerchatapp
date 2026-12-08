package matchmaker

import (
	"errors"
	"strings"
	"sync"
	"time"

	"backend/models"
)

// Peer avoids a circular import between matchmaker and ws
type Peer interface {
	GetID() string
	SendJSON(v any)
}

type QueueEntry struct {
	UserID   string
	Conn     Peer
	Prefs    models.MatchRequest
	JoinedAt time.Time
}

type MatchResult struct {
	Partner         *QueueEntry
	CommonInterests []string
}

type Matchmaker struct {
	mu    sync.Mutex
	queue []*QueueEntry
}

func NewMatchmaker() *Matchmaker {
	return &Matchmaker{
		queue: make([]*QueueEntry, 0),
	}
}

func ValidateAndSanitize(req *models.MatchRequest) error {
	req.MyGender = strings.ToLower(strings.TrimSpace(req.MyGender))
	switch req.MyGender {
	case "male", "female", "other":
	default:
		return errors.New("invalid myGender value")
	}

	req.PreferredGender = strings.ToLower(strings.TrimSpace(req.PreferredGender))
	if req.PreferredGender == "" {
		req.PreferredGender = "any"
	}
	switch req.PreferredGender {
	case "any", "male", "female":
	default:
		return errors.New("invalid preferredGender value")
	}

	if req.MyAge < 18 || req.MyAge > 99 {
		return errors.New("myAge must be between 18 and 99")
	}
	if req.MinAge < 18 {
		req.MinAge = 18
	}
	if req.MaxAge > 99 {
		req.MaxAge = 99
	}
	if req.MaxAge < req.MinAge {
		req.MaxAge = req.MinAge
	}

	req.MyCountry = strings.ToUpper(strings.TrimSpace(req.MyCountry))
	if len(req.MyCountry) != 2 {
		return errors.New("myCountry must be a 2-letter ISO code")
	}

	req.PreferredCountry = strings.ToUpper(strings.TrimSpace(req.PreferredCountry))
	if req.PreferredCountry == "" {
		req.PreferredCountry = "ANY"
	}
	if req.PreferredCountry != "ANY" && len(req.PreferredCountry) != 2 {
		return errors.New("preferredCountry must be ANY or a 2-letter ISO code")
	}

	cleaned := make([]string, 0, len(req.Interests))
	seen := make(map[string]bool)
	for _, rawTag := range req.Interests {
		tag := strings.ToLower(strings.TrimSpace(rawTag))
		if len(tag) == 0 || len(tag) > 24 || seen[tag] {
			continue
		}
		seen[tag] = true
		cleaned = append(cleaned, tag)
		if len(cleaned) >= 6 {
			break
		}
	}
	req.Interests = cleaned
	return nil
}

func isMutuallyCompatible(a, b models.MatchRequest) bool {
	aAcceptsBGender := a.PreferredGender == "any" || a.PreferredGender == b.MyGender
	bAcceptsAGender := b.PreferredGender == "any" || b.PreferredGender == a.MyGender
	if !aAcceptsBGender || !bAcceptsAGender {
		return false
	}

	aAcceptsBAge := b.MyAge >= a.MinAge && b.MyAge <= a.MaxAge
	bAcceptsAAge := a.MyAge >= b.MinAge && a.MyAge <= b.MaxAge
	if !aAcceptsBAge || !bAcceptsAAge {
		return false
	}

	aAcceptsBCountry := a.PreferredCountry == "ANY" || a.PreferredCountry == b.MyCountry
	bAcceptsACountry := b.PreferredCountry == "ANY" || b.PreferredCountry == a.MyCountry
	if !aAcceptsBCountry || !bAcceptsACountry {
		return false
	}

	return true
}

func getSharedInterests(a, b []string) []string {
	if len(a) == 0 || len(b) == 0 {
		return []string{}
	}
	set := make(map[string]bool, len(a))
	for _, tag := range a {
		set[tag] = true
	}
	shared := make([]string, 0)
	for _, tag := range b {
		if set[tag] {
			shared = append(shared, tag)
		}
	}
	return shared
}

func (m *Matchmaker) FindOrEnqueue(entry *QueueEntry) (*MatchResult, error) {
	if err := ValidateAndSanitize(&entry.Prefs); err != nil {
		return nil, err
	}

	m.mu.Lock()
	defer m.mu.Unlock()

	m.removeLocked(entry.UserID)

	bestIdx := -1
	bestScore := -1.0

	for i, candidate := range m.queue {
		if !isMutuallyCompatible(entry.Prefs, candidate.Prefs) {
			continue
		}

		shared := getSharedInterests(entry.Prefs.Interests, candidate.Prefs.Interests)
		score := float64(len(shared)) * 10.0

		if len(entry.Prefs.Interests) == 0 && len(candidate.Prefs.Interests) == 0 {
			score += 5.0
		}

		waitSec := time.Since(candidate.JoinedAt).Seconds()
		if waitSec > 25 {
			waitSec = 25
		}
		score += waitSec * 0.2

		if score > bestScore {
			bestScore = score
			bestIdx = i
		}
	}

	if bestIdx != -1 {
		partner := m.queue[bestIdx]
		m.queue = append(m.queue[:bestIdx], m.queue[bestIdx+1:]...)

		return &MatchResult{
			Partner:         partner,
			CommonInterests: getSharedInterests(entry.Prefs.Interests, partner.Prefs.Interests),
		}, nil
	}

	entry.JoinedAt = time.Now()
	m.queue = append(m.queue, entry)
	return nil, nil
}

func (m *Matchmaker) Remove(userID string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.removeLocked(userID)
}

func (m *Matchmaker) removeLocked(userID string) {
	for i, u := range m.queue {
		if u.UserID == userID {
			m.queue = append(m.queue[:i], m.queue[i+1:]...)
			return
		}
	}
}
