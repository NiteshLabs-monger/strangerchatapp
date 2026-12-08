package main

import (
	"log"
	"net/http"
	"os"

	"backend/matchmaker"
	"backend/ws"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	hub := ws.NewHub()
	mm := matchmaker.NewMatchmaker()

	http.HandleFunc("/text", func(w http.ResponseWriter, r *http.Request) {
		ws.ServeWS(hub, mm, w, r)
	})

	http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("OK"))
	})

	log.Printf("Keep Secret server listening on :%s", port)
	if err := http.ListenAndServe(":"+port, nil); err != nil {
		log.Fatal("Server error:", err)
	}
}
