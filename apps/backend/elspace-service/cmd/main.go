package main

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

type service struct {
	supabaseURL, anonKey, serviceKey string
	client                           *http.Client
}
type identity struct {
	ID    string `json:"id"`
	Email string `json:"email"`
}
type gigInput struct {
	Title       string          `json:"title"`
	Description string          `json:"description"`
	Category    string          `json:"category"`
	Skills      []string        `json:"skills"`
	BudgetType  string          `json:"budget_type"`
	BudgetMin   json.Number     `json:"budget_min"`
	BudgetMax   json.Number     `json:"budget_max"`
	Currency    string          `json:"currency"`
	Deadline    string          `json:"deadline"`
	Attachments json.RawMessage `json:"attachments"`
	Status      string          `json:"status"`
}
type proposalInput struct {
	GigID       string          `json:"gigId"`
	CoverLetter string          `json:"coverLetter"`
	Bid         json.Number     `json:"bid"`
	Timeline    int             `json:"timeline"`
	Milestones  json.RawMessage `json:"milestones"`
	Attachments json.RawMessage `json:"attachments"`
}
type deliverableInput struct {
	Description string          `json:"description"`
	Files       json.RawMessage `json:"files"`
}

func main() {
	s := service{supabaseURL: strings.TrimRight(os.Getenv("SUPABASE_URL"), "/"), anonKey: os.Getenv("SUPABASE_ANON_KEY"), serviceKey: os.Getenv("SUPABASE_SERVICE_ROLE_KEY"), client: &http.Client{Timeout: 12 * time.Second}}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		write(w, 200, map[string]string{"status": "ok", "service": "elspace-service"})
	})
	mux.HandleFunc("GET /v1/elspace/talent", func(w http.ResponseWriter, r *http.Request) { s.listTalent(w, r) })
	mux.HandleFunc("GET /v1/elspace/talent/{id}", func(w http.ResponseWriter, r *http.Request) { s.getTalent(w, r, r.PathValue("id")) })
	mux.HandleFunc("GET /v1/elspace/gigs", func(w http.ResponseWriter, r *http.Request) { s.listOpenGigs(w, r) })
	mux.HandleFunc("GET /v1/elspace/gigs/{id}", func(w http.ResponseWriter, r *http.Request) { s.getOpenGig(w, r, r.PathValue("id")) })
	mux.HandleFunc("POST /v1/elspace/gigs", func(w http.ResponseWriter, r *http.Request) { s.createGig(w, r) })
	mux.HandleFunc("POST /v1/elspace/client/gigs", func(w http.ResponseWriter, r *http.Request) { s.createGig(w, r) })
	mux.HandleFunc("PATCH /v1/elspace/client/gigs/{id}", func(w http.ResponseWriter, r *http.Request) { s.updateGig(w, r, r.PathValue("id")) })
	mux.HandleFunc("GET /v1/elspace/client/gigs", func(w http.ResponseWriter, r *http.Request) { s.clientGigs(w, r) })
	mux.HandleFunc("GET /v1/elspace/freelancer/dashboard", func(w http.ResponseWriter, r *http.Request) { s.dashboard(w, r, "freelancer") })
	mux.HandleFunc("GET /v1/elspace/client/dashboard", func(w http.ResponseWriter, r *http.Request) { s.dashboard(w, r, "client") })
	mux.HandleFunc("GET /v1/elspace/freelancer/contracts", func(w http.ResponseWriter, r *http.Request) { s.contracts(w, r, "freelancer", "") })
	mux.HandleFunc("GET /v1/elspace/client/contracts", func(w http.ResponseWriter, r *http.Request) { s.contracts(w, r, "client", "") })
	mux.HandleFunc("GET /v1/elspace/freelancer/contracts/{id}", func(w http.ResponseWriter, r *http.Request) { s.contracts(w, r, "freelancer", r.PathValue("id")) })
	mux.HandleFunc("GET /v1/elspace/client/contracts/{id}", func(w http.ResponseWriter, r *http.Request) { s.contracts(w, r, "client", r.PathValue("id")) })
	mux.HandleFunc("GET /v1/elspace/client/gigs/{id}/proposals", func(w http.ResponseWriter, r *http.Request) { s.gigProposals(w, r, r.PathValue("id")) })
	mux.HandleFunc("POST /v1/elspace/freelancer/proposals", func(w http.ResponseWriter, r *http.Request) { s.createProposal(w, r) })
	mux.HandleFunc("GET /v1/elspace/freelancer/proposals", func(w http.ResponseWriter, r *http.Request) { s.freelancerProposals(w, r) })
	mux.HandleFunc("POST /v1/elspace/freelancer/proposals/{id}/withdraw", func(w http.ResponseWriter, r *http.Request) { s.withdrawProposal(w, r, r.PathValue("id")) })
	mux.HandleFunc("POST /v1/elspace/client/proposals/{id}/shortlist", func(w http.ResponseWriter, r *http.Request) { s.shortlistProposal(w, r, r.PathValue("id")) })
	mux.HandleFunc("POST /v1/elspace/client/proposals/{id}/accept", func(w http.ResponseWriter, r *http.Request) { s.acceptProposal(w, r, r.PathValue("id")) })
	mux.HandleFunc("POST /v1/elspace/freelancer/contracts/{contract}/milestones/{milestone}/deliverables", func(w http.ResponseWriter, r *http.Request) {
		s.submitDeliverable(w, r, r.PathValue("contract"), r.PathValue("milestone"))
	})
	mux.HandleFunc("POST /v1/elspace/client/contracts/{contract}/milestones/{milestone}/approve", func(w http.ResponseWriter, r *http.Request) {
		s.approveMilestone(w, r, r.PathValue("contract"), r.PathValue("milestone"))
	})
	mux.HandleFunc("POST /v1/elspace/client/contracts/{contract}/milestones/{milestone}/request-changes", func(w http.ResponseWriter, r *http.Request) {
		s.requestChanges(w, r, r.PathValue("contract"), r.PathValue("milestone"))
	})
	mux.HandleFunc("POST /v1/elspace/client/contracts/{contract}/disputes", func(w http.ResponseWriter, r *http.Request) { s.raiseDispute(w, r, r.PathValue("contract")) })
	mux.HandleFunc("GET /v1/elspace/freelancer/profile", func(w http.ResponseWriter, r *http.Request) { s.profile(w, r, "freelancer") })
	mux.HandleFunc("PATCH /v1/elspace/freelancer/profile", func(w http.ResponseWriter, r *http.Request) { s.profile(w, r, "freelancer") })
	port := os.Getenv("PORT")
	if port == "" {
		port = "10010"
	}
	server := &http.Server{Addr: ":" + port, Handler: headers(mux), ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 15 * time.Second, WriteTimeout: 20 * time.Second, IdleTimeout: 60 * time.Second}
	log.Printf("EL SPACE service listening on :%s", port)
	log.Fatal(server.ListenAndServe())
}

func (s service) listOpenGigs(w http.ResponseWriter, r *http.Request) {
	path := "elspace_gigs?select=id,client_id,title,description,category,skills,budget_type,budget_min,budget_max,currency,deadline,status,created_at&status=eq.open&order=created_at.desc&limit=100"
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodGet, path, nil, &rows); err != nil {
		writeError(w, 502, "Could not load gigs")
		return
	}
	write(w, 200, rows)
}
func (s service) listTalent(w http.ResponseWriter, r *http.Request) {
	var profiles []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "arm_profiles?select=user_id,full_name,metadata&arm=eq.elspace&limit=500", nil, &profiles); err != nil {
		writeError(w, 502, "Could not load talent")
		return
	}
	ids := make([]string, 0, len(profiles))
	byID := map[string]map[string]any{}
	for _, p := range profiles {
		id, ok := p["user_id"].(string)
		if ok && uuid(id) {
			ids = append(ids, id)
			byID[id] = p
		}
	}
	if len(ids) == 0 {
		write(w, 200, []any{})
		return
	}
	var roles []struct {
		UserID string `json:"user_id"`
	}
	filter := "user_id=in.(" + strings.Join(ids, ",") + ")"
	if err := s.db(r.Context(), http.MethodGet, "user_roles?select=user_id&arm=eq.elspace&role=eq.freelancer&status=eq.active&"+filter, nil, &roles); err != nil {
		writeError(w, 502, "Could not load approved freelancer accounts")
		return
	}
	results := make([]map[string]any, 0, len(roles))
	for _, role := range roles {
		profile, ok := byID[role.UserID]
		if !ok {
			continue
		}
		metadata, _ := profile["metadata"].(map[string]any)
		results = append(results, map[string]any{"id": role.UserID, "full_name": profile["full_name"], "skills": metadata["skills"], "experience_level": metadata["experience_level"], "hourly_rate_min": metadata["hourly_rate_min"], "hourly_rate_max": metadata["hourly_rate_max"], "portfolio_url": metadata["portfolio_url"], "country": metadata["country"], "bio": metadata["bio"]})
	}
	write(w, 200, results)
}
func (s service) getTalent(w http.ResponseWriter, r *http.Request, id string) {
	if !uuid(id) {
		writeError(w, 400, "Invalid freelancer id")
		return
	}
	var profiles []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "arm_profiles?select=user_id,full_name,metadata&user_id=eq."+id+"&arm=eq.elspace", nil, &profiles); err != nil || len(profiles) != 1 {
		writeError(w, 404, "Freelancer not found")
		return
	}
	var roles []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "user_roles?select=id&user_id=eq."+id+"&arm=eq.elspace&role=eq.freelancer&status=eq.active", nil, &roles); err != nil || len(roles) == 0 {
		writeError(w, 404, "Freelancer not found")
		return
	}
	p := profiles[0]
	meta, _ := p["metadata"].(map[string]any)
	write(w, 200, map[string]any{"id": id, "full_name": p["full_name"], "skills": meta["skills"], "experience_level": meta["experience_level"], "hourly_rate_min": meta["hourly_rate_min"], "hourly_rate_max": meta["hourly_rate_max"], "portfolio_url": meta["portfolio_url"], "country": meta["country"], "bio": meta["bio"]})
}
func (s service) getOpenGig(w http.ResponseWriter, r *http.Request, id string) {
	if !uuid(id) {
		writeError(w, 400, "Invalid gig id")
		return
	}
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "elspace_gigs?select=id,client_id,title,description,category,skills,budget_type,budget_min,budget_max,currency,deadline,attachments,status,created_at&id=eq."+id+"&status=eq.open", nil, &rows); err != nil || len(rows) != 1 {
		writeError(w, 404, "Gig not found")
		return
	}
	write(w, 200, rows[0])
}
func (s service) createGig(w http.ResponseWriter, r *http.Request) {
	user, err := s.authorize(r, "client")
	if err != nil {
		writeError(w, 401, "Active EL SPACE client account required")
		return
	}
	var in gigInput
	if !decode(w, r, &in) || strings.TrimSpace(in.Title) == "" || strings.TrimSpace(in.Description) == "" || in.Category == "" || (in.BudgetType != "fixed" && in.BudgetType != "hourly") || !budgetRange(in.BudgetMin, in.BudgetMax) {
		writeError(w, 400, "Title, description, category and valid budget type are required")
		return
	}
	status := in.Status
	if status == "" {
		status = "draft"
	}
	if status != "draft" && status != "open" {
		writeError(w, 400, "New gigs can only be draft or open")
		return
	}
	currency := in.Currency
	if currency == "" {
		currency = "NGN"
	}
	attachments := in.Attachments
	if len(attachments) == 0 {
		attachments = json.RawMessage("[]")
	}
	row := map[string]any{"client_id": user.ID, "title": strings.TrimSpace(in.Title), "description": strings.TrimSpace(in.Description), "category": in.Category, "skills": in.Skills, "budget_type": in.BudgetType, "budget_min": in.BudgetMin, "budget_max": in.BudgetMax, "currency": currency, "deadline": nullable(in.Deadline), "attachments": attachments, "status": status}
	var out []map[string]any
	if err := s.db(r.Context(), http.MethodPost, "elspace_gigs", row, &out); err != nil || len(out) != 1 {
		writeError(w, 500, "Could not save gig")
		return
	}
	write(w, 201, out[0])
}
func (s service) updateGig(w http.ResponseWriter, r *http.Request, id string) {
	user, err := s.authorize(r, "client")
	if err != nil {
		writeError(w, 401, "Active EL SPACE client account required")
		return
	}
	if !uuid(id) {
		writeError(w, 400, "Invalid gig id")
		return
	}
	var in map[string]json.RawMessage
	if !decode(w, r, &in) {
		writeError(w, 400, "Invalid request")
		return
	}
	allowed := map[string]bool{"title": true, "description": true, "category": true, "skills": true, "budget_type": true, "budget_min": true, "budget_max": true, "currency": true, "deadline": true, "attachments": true, "status": true}
	patch := map[string]json.RawMessage{}
	for k, v := range in {
		if !allowed[k] {
			writeError(w, 400, "Unsupported field: "+k)
			return
		}
		patch[k] = v
	}
	if len(patch) == 0 {
		writeError(w, 400, "No changes provided")
		return
	}
	var out []map[string]any
	if err := s.db(r.Context(), http.MethodPatch, "elspace_gigs?id=eq."+id+"&client_id=eq."+user.ID, patch, &out); err != nil {
		writeError(w, 500, "Could not update gig")
		return
	}
	if len(out) != 1 {
		writeError(w, 404, "Gig not found")
		return
	}
	write(w, 200, out[0])
}
func (s service) clientGigs(w http.ResponseWriter, r *http.Request) {
	user, err := s.authorize(r, "client")
	if err != nil {
		writeError(w, 401, "Active EL SPACE client account required")
		return
	}
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "elspace_gigs?select=id,title,category,budget_type,budget_min,budget_max,currency,status,created_at&client_id=eq."+user.ID+"&order=created_at.desc", nil, &rows); err != nil {
		writeError(w, 502, "Could not load your gigs")
		return
	}
	write(w, 200, rows)
}
func (s service) gigProposals(w http.ResponseWriter, r *http.Request, gigID string) {
	user, err := s.authorize(r, "client")
	if err != nil {
		writeError(w, 401, "Active EL SPACE client account required")
		return
	}
	if !uuid(gigID) {
		writeError(w, 400, "Invalid gig id")
		return
	}
	var gigs []struct {
		ID string `json:"id"`
	}
	if err := s.db(r.Context(), http.MethodGet, "elspace_gigs?select=id&id=eq."+gigID+"&client_id=eq."+user.ID, nil, &gigs); err != nil || len(gigs) != 1 {
		writeError(w, 404, "Gig not found")
		return
	}
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "elspace_proposals?select=id,gig_id,freelancer_id,cover_letter,bid_amount,timeline_days,milestones,attachments,status,created_at&gig_id=eq."+gigID+"&order=created_at.asc", nil, &rows); err != nil {
		writeError(w, 502, "Could not load proposals")
		return
	}
	write(w, 200, rows)
}
func (s service) createProposal(w http.ResponseWriter, r *http.Request) {
	user, err := s.authorize(r, "freelancer")
	if err != nil {
		writeError(w, 401, "Active EL SPACE freelancer account required")
		return
	}
	var in proposalInput
	if !decode(w, r, &in) || !uuid(in.GigID) || len(strings.TrimSpace(in.CoverLetter)) < 200 || in.Timeline <= 0 || !positive(in.Bid) {
		writeError(w, 400, "Gig, 200-character cover letter, positive bid and timeline are required")
		return
	}
	var gigs []struct {
		ID       string `json:"id"`
		ClientID string `json:"client_id"`
	}
	if err := s.db(r.Context(), http.MethodGet, "elspace_gigs?select=id,client_id&id=eq."+in.GigID+"&status=eq.open", nil, &gigs); err != nil || len(gigs) != 1 {
		writeError(w, 404, "Open gig not found")
		return
	}
	milestones := in.Milestones
	if len(milestones) == 0 {
		milestones = json.RawMessage("[]")
	}
	attachments := in.Attachments
	if len(attachments) == 0 {
		attachments = json.RawMessage("[]")
	}
	row := map[string]any{"gig_id": in.GigID, "freelancer_id": user.ID, "cover_letter": strings.TrimSpace(in.CoverLetter), "bid_amount": in.Bid, "timeline_days": in.Timeline, "milestones": milestones, "attachments": attachments, "status": "submitted"}
	var out []map[string]any
	if err := s.db(r.Context(), http.MethodPost, "elspace_proposals", row, &out); err != nil || len(out) != 1 {
		writeError(w, 409, "You may already have a proposal for this gig")
		return
	}
	write(w, 201, out[0])
}
func (s service) freelancerProposals(w http.ResponseWriter, r *http.Request) {
	user, err := s.authorize(r, "freelancer")
	if err != nil {
		writeError(w, 401, "Active EL SPACE freelancer account required")
		return
	}
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "elspace_proposals?select=id,gig_id,cover_letter,bid_amount,timeline_days,status,created_at&freelancer_id=eq."+user.ID+"&order=created_at.desc", nil, &rows); err != nil {
		writeError(w, 502, "Could not load proposals")
		return
	}
	write(w, 200, rows)
}
func (s service) acceptProposal(w http.ResponseWriter, r *http.Request, id string) {
	user, err := s.authorize(r, "client")
	if err != nil {
		writeError(w, 401, "Active EL SPACE client account required")
		return
	}
	if !uuid(id) {
		writeError(w, 400, "Invalid proposal id")
		return
	}
	var contractID string
	if err := s.db(r.Context(), http.MethodPost, "rpc/accept_elspace_proposal", map[string]string{"p_user": user.ID, "p_proposal": id}, &contractID); err != nil || !uuid(contractID) {
		writeError(w, 409, "Proposal is no longer available")
		return
	}
	write(w, 201, map[string]string{"contract_id": contractID, "redirect": "/client/contracts/" + contractID + "/fund"})
}
func (s service) submitDeliverable(w http.ResponseWriter, r *http.Request, contractID, milestoneID string) {
	user, err := s.authorize(r, "freelancer")
	if err != nil {
		writeError(w, 401, "Active EL SPACE freelancer account required")
		return
	}
	if !uuid(contractID) || !uuid(milestoneID) {
		writeError(w, 400, "Invalid contract or milestone id")
		return
	}
	var contracts []struct {
		ID string `json:"id"`
	}
	if err := s.db(r.Context(), http.MethodGet, "elspace_contracts?select=id&id=eq."+contractID+"&freelancer_id=eq."+user.ID+"&status=eq.active", nil, &contracts); err != nil || len(contracts) != 1 {
		writeError(w, 404, "Active contract not found")
		return
	}
	var milestones []struct {
		ID string `json:"id"`
	}
	if err := s.db(r.Context(), http.MethodGet, "elspace_milestones?select=id&id=eq."+milestoneID+"&contract_id=eq."+contractID+"&status=in.(pending,in_progress,changes_requested)", nil, &milestones); err != nil || len(milestones) != 1 {
		writeError(w, 409, "Milestone is not accepting deliverables")
		return
	}
	var in deliverableInput
	if !decode(w, r, &in) || strings.TrimSpace(in.Description) == "" {
		writeError(w, 400, "Description is required")
		return
	}
	files := in.Files
	if len(files) == 0 {
		files = json.RawMessage("[]")
	}
	var deliverableID string
	args := map[string]any{"p_user": user.ID, "p_contract": contractID, "p_milestone": milestoneID, "p_description": strings.TrimSpace(in.Description), "p_files": files}
	if err := s.db(r.Context(), http.MethodPost, "rpc/submit_elspace_deliverable", args, &deliverableID); err != nil || !uuid(deliverableID) {
		writeError(w, 500, "Could not submit deliverable")
		return
	}
	var out []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "elspace_deliverables?select=id,milestone_id,description,files,status,submitted_at&id=eq."+deliverableID, nil, &out); err != nil || len(out) != 1 {
		writeError(w, 500, "Deliverable saved but could not be loaded")
		return
	}
	write(w, 201, out[0])
}
func (s service) approveMilestone(w http.ResponseWriter, r *http.Request, contractID, milestoneID string) {
	user, err := s.authorize(r, "client")
	if err != nil {
		writeError(w, 401, "Active EL SPACE client account required")
		return
	}
	if !uuid(contractID) || !uuid(milestoneID) {
		writeError(w, 400, "Invalid contract or milestone id")
		return
	}
	if err := s.db(r.Context(), http.MethodPost, "rpc/approve_elspace_milestone", map[string]string{"p_user": user.ID, "p_contract": contractID, "p_milestone": milestoneID}, nil); err != nil {
		writeError(w, 409, "Milestone cannot be approved in its current state")
		return
	}
	write(w, 200, map[string]string{"status": "approved"})
}

func (s service) authorize(r *http.Request, role string) (identity, error) {
	if s.supabaseURL == "" || s.anonKey == "" || s.serviceKey == "" {
		return identity{}, errors.New("service is not configured")
	}
	arm := "elspace"
	token := ""
	if h := r.Header.Get("Authorization"); strings.HasPrefix(h, "Bearer ") {
		token = strings.TrimPrefix(h, "Bearer ")
	}
	if token == "" {
		if c, e := r.Cookie(arm + "_session"); e == nil {
			token = c.Value
		}
	}
	if token == "" {
		return identity{}, errors.New("session missing")
	}
	req, e := http.NewRequestWithContext(r.Context(), http.MethodGet, s.supabaseURL+"/auth/v1/user", nil)
	if e != nil {
		return identity{}, e
	}
	req.Header.Set("apikey", s.anonKey)
	req.Header.Set("Authorization", "Bearer "+token)
	res, e := s.client.Do(req)
	if e != nil {
		return identity{}, e
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		return identity{}, errors.New("invalid session")
	}
	var u identity
	if json.NewDecoder(io.LimitReader(res.Body, 1<<20)).Decode(&u) != nil || u.ID == "" {
		return identity{}, errors.New("invalid identity")
	}
	var roles []struct {
		Role   string `json:"role"`
		Status string `json:"status"`
	}
	if e := s.db(r.Context(), http.MethodGet, "user_roles?select=role,status&user_id=eq."+u.ID+"&arm=eq.elspace&role=eq."+url.QueryEscape(role)+"&status=eq.active", nil, &roles); e != nil || len(roles) == 0 {
		return identity{}, errors.New("arm role missing or inactive")
	}
	return u, nil
}
func (s service) db(ctx context.Context, method, path string, body, out any) error {
	var rd io.Reader
	if body != nil {
		b, e := json.Marshal(body)
		if e != nil {
			return e
		}
		rd = bytes.NewReader(b)
	}
	req, e := http.NewRequestWithContext(ctx, method, s.supabaseURL+"/rest/v1/"+path, rd)
	if e != nil {
		return e
	}
	req.Header.Set("apikey", s.serviceKey)
	req.Header.Set("Authorization", "Bearer "+s.serviceKey)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Prefer", "return=representation")
	resp, e := s.client.Do(req)
	if e != nil {
		return e
	}
	defer resp.Body.Close()
	data, e := io.ReadAll(io.LimitReader(resp.Body, 2<<20))
	if e != nil {
		return e
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("database status %d", resp.StatusCode)
	}
	if out != nil && len(data) > 0 {
		return json.Unmarshal(data, out)
	}
	return nil
}
func decode(w http.ResponseWriter, r *http.Request, out any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	return json.NewDecoder(r.Body).Decode(out) == nil
}
func positive(v json.Number) bool { f, e := v.Float64(); return e == nil && f > 0 }
func budgetRange(min, max json.Number) bool {
	low, e1 := min.Float64()
	high, e2 := max.Float64()
	return e1 == nil && e2 == nil && low > 0 && high >= low
}
func nullable(v string) any {
	if v == "" {
		return nil
	}
	return v
}
func uuid(v string) bool {
	if len(v) != 36 {
		return false
	}
	for i, c := range v {
		if i == 8 || i == 13 || i == 18 || i == 23 {
			if c != '-' {
				return false
			}
			continue
		}
		if !((c >= '0' && c <= '9') || (c >= 'a' && c <= 'f') || (c >= 'A' && c <= 'F')) {
			return false
		}
	}
	return true
}
func write(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
func writeError(w http.ResponseWriter, status int, msg string) {
	write(w, status, map[string]string{"error": msg})
}
func headers(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		next.ServeHTTP(w, r)
	})
}
