package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"strings"
	"time"
)

type Track struct {
	Slug        string   `json:"slug"`
	Name        string   `json:"name"`
	Level       string   `json:"level"`
	Duration    string   `json:"duration"`
	Description string   `json:"description"`
	Outcomes    []string `json:"outcomes"`
	Modules     []string `json:"modules"`
	Color       string   `json:"color"`
}

type Mentor struct {
	ID        string   `json:"id"`
	Name      string   `json:"name"`
	Role      string   `json:"role"`
	Focus     string   `json:"focus"`
	Stack     []string `json:"stack"`
	Rank      string   `json:"rank"`
	Bio       string   `json:"bio"`
	Accent    string   `json:"accent"`
	Rating    float64  `json:"rating"`
	Reviews   int      `json:"reviews"`
	HourlyRate int     `json:"hourly_rate"`
	Currency  string   `json:"currency"`
	Status    string   `json:"status"`
	Timezone  string   `json:"timezone"`
}

type Course struct {
	ID          string   `json:"id"`
	Slug        string   `json:"slug"`
	Title       string   `json:"title"`
	Description string   `json:"description"`
	Summary     string   `json:"summary"`
	Stack       string   `json:"stack"`
	Rank        string   `json:"rank"`
	Price       int      `json:"price"`
	Lessons     int      `json:"lessons"`
	Duration    string   `json:"duration"`
	Outcomes    []string `json:"outcomes"`
	Status      string   `json:"status"`
}

type Session struct {
	ID          string `json:"id"`
	MentorID    string `json:"mentor_id"`
	MentorName  string `json:"mentor_name"`
	LearnerName string `json:"learner_name"`
	Stack       string `json:"stack"`
	Topic       string `json:"topic"`
	ScheduledAt string `json:"scheduled_at"`
	DurationMin int    `json:"duration_min"`
	Status      string `json:"status"`
	Amount      int    `json:"amount"`
	Currency    string `json:"currency"`
}

type Rank struct {
	Rank  string `json:"rank"`
	Label string `json:"label"`
	Note  string `json:"note"`
	Order int    `json:"order"`
}

type Enrollment struct {
	ID        string    `json:"id"`
	UserID    string    `json:"user_id"`
	TrackSlug string    `json:"track_slug"`
	Rank      string    `json:"rank"`
	Progress  int       `json:"progress"`
	Status    string    `json:"status"`
	CreatedAt time.Time `json:"created_at"`
}

type enrollRequest struct {
	UserID    string `json:"user_id"`
	TrackSlug string `json:"track_slug"`
	Rank      string `json:"rank"`
}

var tracks = []Track{
	{Slug: "frontend-engineering", Name: "Frontend Engineering", Level: "E to A", Duration: "16 weeks", Color: "blue", Description: "Build fast, accessible interfaces with HTML, CSS, JavaScript, React, and product thinking.", Outcomes: []string{"Responsive UI", "React apps", "Portfolio projects"}, Modules: []string{"Web foundations", "Modern JavaScript", "React & state", "Testing & performance", "Capstone project"}},
	{Slug: "backend-engineering", Name: "Backend Engineering", Level: "E to A", Duration: "18 weeks", Color: "green", Description: "Design reliable APIs, data models, and services with Node.js, databases, and production practices.", Outcomes: []string{"REST APIs", "Database design", "Auth & deployment"}, Modules: []string{"Programming fundamentals", "APIs & data", "Auth & security", "Systems & scale", "Capstone project"}},
	{Slug: "fullstack-builder", Name: "Fullstack Builder", Level: "D to S", Duration: "24 weeks", Color: "purple", Description: "Go end to end: ship a real product with a solid frontend, backend, and deployment pipeline.", Outcomes: []string{"End-to-end apps", "Team workflow", "Production habits"}, Modules: []string{"Frontend core", "Backend core", "Product architecture", "Deployment & CI", "Team capstone"}},
	{Slug: "mobile-development", Name: "Mobile Development", Level: "E to A", Duration: "16 weeks", Color: "blue", Description: "Create useful mobile apps with solid UX, offline patterns, and app store-ready delivery.", Outcomes: []string{"Cross-platform apps", "Native patterns", "Shipped app"}, Modules: []string{"Mobile basics", "UI & navigation", "Data & offline", "Device features", "Capstone app"}},
	{Slug: "data-and-ai", Name: "Data & AI Foundations", Level: "D to S", Duration: "20 weeks", Color: "purple", Description: "Learn practical data work and applied AI: from Python and analysis to LLM-powered features.", Outcomes: []string{"Python & data", "Model basics", "AI features"}, Modules: []string{"Python foundations", "Data analysis", "ML essentials", "LLM apps & RAG", "Capstone project"}},
	{Slug: "devops-and-cloud", Name: "DevOps & Cloud", Level: "C to S", Duration: "14 weeks", Color: "green", Description: "Ship with confidence: Linux, CI/CD, containers, cloud, and the habits that keep systems healthy.", Outcomes: []string{"CI/CD pipelines", "Containers", "Cloud deploys"}, Modules: []string{"Linux & networking", "Containers", "CI/CD", "Cloud fundamentals", "Reliability project"}},
}

var mentors = []Mentor{
	{ID: "m-1", Name: "Amara Osei", Role: "Senior Frontend Engineer", Focus: "Frontend & product UI", Stack: []string{"Frontend", "React"}, Rank: "S", Accent: "blue", Bio: "8 years building web products. Helps learners turn rough ideas into clean interfaces.", Rating: 4.9, Reviews: 38, HourlyRate: 15000, Currency: "NGN", Status: "active", Timezone: "Africa/Lagos"},
	{ID: "m-2", Name: "Daniel Mensah", Role: "Backend Architect", Focus: "APIs, systems, databases", Stack: []string{"Backend", "Go"}, Rank: "S", Accent: "green", Bio: "Designs reliable services and teaches the habits that make software last.", Rating: 4.8, Reviews: 24, HourlyRate: 18000, Currency: "NGN", Status: "active", Timezone: "Africa/Accra"},
	{ID: "m-3", Name: "Lina Park", Role: "Fullstack Lead", Focus: "From idea to shipped product", Stack: []string{"Fullstack"}, Rank: "S", Accent: "purple", Bio: "Guides builders through the full stack with a calm, practical approach.", Rating: 4.9, Reviews: 19, HourlyRate: 20000, Currency: "NGN", Status: "active", Timezone: "Africa/Lagos"},
	{ID: "m-4", Name: "Kwesi Boateng", Role: "DevOps Engineer", Focus: "Cloud, CI/CD, reliability", Stack: []string{"DevOps"}, Rank: "S", Accent: "green", Bio: "Makes deployment feel boring—in the best way. Strong on fundamentals.", Rating: 4.7, Reviews: 12, HourlyRate: 16000, Currency: "NGN", Status: "active", Timezone: "Africa/Accra"},
}

var ranks = []Rank{
	{Rank: "S", Label: "Elite / Top performer", Note: "Builds, leads, and ships at a professional standard. Can be promoted to mentor (stack-scoped).", Order: 6},
	{Rank: "A", Label: "Advanced", Note: "Solves hard problems independently and mentors others. Promotion by Mastery Director only.", Order: 5},
	{Rank: "B", Label: "Proficient", Note: "Comfortable with real projects and core systems. Can book peer/1:1 mentoring.", Order: 4},
	{Rank: "C", Label: "Intermediate", Note: "Understands the fundamentals and builds with guidance.", Order: 3},
	{Rank: "D", Label: "Beginner+", Note: "Knows the basics and is building consistency. Mentor AI access unlocked.", Order: 2},
	{Rank: "E", Label: "New learner", Note: "Starting the path with foundations and good habits. No Mentor AI access yet.", Order: 1},
}

var courses = []Course{
	{ID: "c-react-fund", Slug: "react-fundamentals", Title: "React Fundamentals", Description: "Components, props, state, and building real UIs the right way.", Summary: "Components, props, state, and building real UIs the right way.", Stack: "Frontend", Rank: "D", Price: 0, Lessons: 18, Duration: "6 hours", Outcomes: []string{"Build reusable components", "Manage state with confidence", "Ship a small React app"}, Status: "published"},
	{ID: "c-node-api", Slug: "node-api-design", Title: "Node.js API Design", Description: "Design clean REST APIs with auth, validation, and tests.", Summary: "Design clean REST APIs with auth, validation, and tests.", Stack: "Backend", Rank: "C", Price: 15000, Lessons: 24, Duration: "9 hours", Outcomes: []string{"Design REST endpoints", "Add auth & validation", "Test and document your API"}, Status: "published"},
	{ID: "c-fullstack-cap", Slug: "fullstack-capstone", Title: "Fullstack Capstone", Description: "Plan and ship a real product end to end with mentor reviews.", Summary: "Plan and ship a real product end to end with mentor reviews.", Stack: "Fullstack", Rank: "B", Price: 25000, Lessons: 12, Duration: "8 weeks", Outcomes: []string{"Scope a real product", "Build frontend + backend", "Deploy and present it"}, Status: "published"},
	{ID: "c-devops-intro", Slug: "devops-foundations", Title: "DevOps Foundations", Description: "Linux, containers, CI/CD, and reliable deploys.", Summary: "Linux, containers, CI/CD, and reliable deploys.", Stack: "DevOps", Rank: "C", Price: 15000, Lessons: 20, Duration: "7 hours", Outcomes: []string{"Use Linux confidently", "Build CI pipelines", "Deploy with containers"}, Status: "published"},
}

var sessions = []Session{
	{ID: "s-1", MentorID: "m-1", MentorName: "Amara Osei", LearnerName: "Learner", Stack: "Frontend", Topic: "React component structure review", ScheduledAt: time.Now().Add(24 * time.Hour).Format(time.RFC3339), DurationMin: 30, Status: "confirmed", Amount: 7500, Currency: "NGN"},
	{ID: "s-2", MentorID: "m-2", MentorName: "Daniel Mensah", LearnerName: "Learner", Stack: "Backend", Topic: "API design feedback", ScheduledAt: time.Now().Add(-48 * time.Hour).Format(time.RFC3339), DurationMin: 45, Status: "completed", Amount: 13500, Currency: "NGN"},
	{ID: "s-3", MentorID: "m-3", MentorName: "Lina Park", LearnerName: "Learner", Stack: "Fullstack", Topic: "Capstone scope planning", ScheduledAt: time.Now().Add(72 * time.Hour).Format(time.RFC3339), DurationMin: 30, Status: "pending_payment", Amount: 10000, Currency: "NGN"},
}

var enrollments = []Enrollment{
	{ID: "enr-1", UserID: "me", TrackSlug: "frontend-engineering", Rank: "C", Progress: 62, Status: "active", CreatedAt: time.Now().AddDate(0, -2, 0)},
}

func withCORS(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next(w, r)
	}
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func main() {
	mux := http.NewServeMux()

	mux.HandleFunc("/health", withCORS(func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{
			"status":  "ok",
			"service": "course-service",
			"academy": "ELITES",
			"time":    time.Now().UTC().Format(time.RFC3339),
		})
	}))

	mux.HandleFunc("/api/v1/academy/overview", withCORS(func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{
			"name":        "ELITES",
			"tagline":     "A tech academy built on real mentorship.",
			"ranks":       ranks,
			"track_count": len(tracks),
			"mentor_count": len(mentors),
			"role_colors": map[string]string{
				"learner":     "#2563EB",
				"tutor":       "#16A34A",
				"admin":       "#7C3AED",
				"super_admin": "#C89B2C",
			},
		})
	}))

	mux.HandleFunc("/api/v1/tracks", withCORS(func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"items": tracks, "count": len(tracks)})
	}))

	mux.HandleFunc("/api/v1/tracks/", withCORS(func(w http.ResponseWriter, r *http.Request) {
		slug := strings.TrimPrefix(r.URL.Path, "/api/v1/tracks/")
		for _, t := range tracks {
			if t.Slug == slug {
				writeJSON(w, http.StatusOK, t)
				return
			}
		}
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "track not found"})
	}))

	mux.HandleFunc("/api/v1/mentors", withCORS(func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"items": mentors, "count": len(mentors)})
	}))

	mux.HandleFunc("/api/v1/mentors/", withCORS(func(w http.ResponseWriter, r *http.Request) {
		id := strings.TrimPrefix(r.URL.Path, "/api/v1/mentors/")
		for _, m := range mentors {
			if m.ID == id {
				writeJSON(w, http.StatusOK, m)
				return
			}
		}
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "mentor not found"})
	}))

	mux.HandleFunc("/api/v1/courses", withCORS(func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"items": courses, "count": len(courses)})
	}))

	mux.HandleFunc("/api/v1/courses/", withCORS(func(w http.ResponseWriter, r *http.Request) {
		id := strings.TrimPrefix(r.URL.Path, "/api/v1/courses/")
		for _, c := range courses {
			if c.ID == id || c.Slug == id {
				writeJSON(w, http.StatusOK, c)
				return
			}
		}
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "course not found"})
	}))

	mux.HandleFunc("/api/v1/sessions", withCORS(func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"items": sessions, "count": len(sessions)})
	}))

	mux.HandleFunc("/api/v1/sessions/", withCORS(func(w http.ResponseWriter, r *http.Request) {
		id := strings.TrimPrefix(r.URL.Path, "/api/v1/sessions/")
		for _, sess := range sessions {
			if sess.ID == id {
				writeJSON(w, http.StatusOK, sess)
				return
			}
		}
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "session not found"})
	}))

	mux.HandleFunc("/api/v1/admin/mentor-applications", withCORS(func(w http.ResponseWriter, r *http.Request) {
		// Real applications come from Supabase; this endpoint returns empty when none are stored server-side.
		writeJSON(w, http.StatusOK, map[string]any{"items": []any{}, "count": 0})
	}))

	mux.HandleFunc("/api/v1/admin/payouts", withCORS(func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"items": []any{}, "count": 0})
	}))

	mux.HandleFunc("/api/v1/ranks", withCORS(func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"items": ranks})
	}))

	mux.HandleFunc("/api/v1/enrollments", withCORS(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			userID := r.URL.Query().Get("user_id")
			if userID == "" {
				writeJSON(w, http.StatusOK, map[string]any{"items": enrollments, "count": len(enrollments)})
				return
			}
			out := []Enrollment{}
			for _, e := range enrollments {
				if e.UserID == userID {
					out = append(out, e)
				}
			}
			writeJSON(w, http.StatusOK, map[string]any{"items": out, "count": len(out)})
		case http.MethodPost:
			var req enrollRequest
			if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
				writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid JSON body"})
				return
			}
			if req.UserID == "" || req.TrackSlug == "" {
				writeJSON(w, http.StatusBadRequest, map[string]string{"error": "user_id and track_slug are required"})
				return
			}
			rank := req.Rank
			if rank == "" {
				rank = "E"
			}
			enr := Enrollment{
				ID:        "enr-" + time.Now().UTC().Format("20060102150405"),
				UserID:    req.UserID,
				TrackSlug: req.TrackSlug,
				Rank:      rank,
				Progress:  0,
				Status:    "active",
				CreatedAt: time.Now().UTC(),
			}
			enrollments = append(enrollments, enr)
			writeJSON(w, http.StatusCreated, enr)
		default:
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method not allowed"})
		}
	}))

	mux.HandleFunc("/api/v1/stats", withCORS(func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{
			"tracks":      len(tracks),
			"mentors":     len(mentors),
			"enrollments": len(enrollments),
			"ranks":       []string{"E", "D", "C", "B", "A", "S"},
		})
	}))

	port := os.Getenv("PORT")
	if port == "" {
		port = "10005"
	}
	addr := ":" + port
	log.Printf("course-service (ELITES academy API) listening on %s", addr)
	if err := http.ListenAndServe(addr, mux); err != nil {
		log.Fatal(err)
	}
}
