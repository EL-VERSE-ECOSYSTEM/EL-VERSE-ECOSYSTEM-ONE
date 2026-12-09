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
	url, anon, service string
	client             *http.Client
}
type identity struct {
	ID string `json:"id"`
}
type deliverableInput struct {
	Title       string          `json:"title"`
	Description string          `json:"description"`
	Files       json.RawMessage `json:"files"`
	GitCommit   string          `json:"gitCommit"`
}

func main() {
	s := service{url: strings.TrimRight(os.Getenv("SUPABASE_URL"), "/"), anon: os.Getenv("SUPABASE_ANON_KEY"), service: os.Getenv("SUPABASE_SERVICE_ROLE_KEY"), client: &http.Client{Timeout: 12 * time.Second}}
	m := http.NewServeMux()
	m.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		respond(w, 200, map[string]string{"status": "ok", "service": "elcoders-service"})
	})
	m.HandleFunc("GET /v1/elcoders/client/projects", func(w http.ResponseWriter, r *http.Request) { s.projects(w, r, "client") })
	m.HandleFunc("GET /v1/elcoders/developer/projects", func(w http.ResponseWriter, r *http.Request) { s.projects(w, r, "developer") })
	m.HandleFunc("GET /v1/elcoders/client/dashboard", func(w http.ResponseWriter, r *http.Request) { s.dashboard(w, r, "client") })
	m.HandleFunc("GET /v1/elcoders/developer/dashboard", func(w http.ResponseWriter, r *http.Request) { s.dashboard(w, r, "developer") })
	m.HandleFunc("GET /v1/elcoders/client/projects/{id}", func(w http.ResponseWriter, r *http.Request) { s.project(w, r, "client", r.PathValue("id")) })
	m.HandleFunc("GET /v1/elcoders/developer/projects/{id}", func(w http.ResponseWriter, r *http.Request) { s.project(w, r, "developer", r.PathValue("id")) })
	m.HandleFunc("POST /v1/elcoders/developer/projects/{id}/deliverables", func(w http.ResponseWriter, r *http.Request) { s.submitDeliverable(w, r, r.PathValue("id")) })
	m.HandleFunc("GET /v1/elcoders/client/projects/{id}/deliverables", func(w http.ResponseWriter, r *http.Request) { s.deliverables(w, r, r.PathValue("id")) })
	m.HandleFunc("POST /v1/elcoders/client/projects/{id}/deliverables/{deliverable}/approve", func(w http.ResponseWriter, r *http.Request) {
		s.reviewDeliverable(w, r, r.PathValue("id"), r.PathValue("deliverable"), "approve")
	})
	m.HandleFunc("POST /v1/elcoders/client/projects/{id}/deliverables/{deliverable}/request-changes", func(w http.ResponseWriter, r *http.Request) {
		s.reviewDeliverable(w, r, r.PathValue("id"), r.PathValue("deliverable"), "changes")
	})
	m.HandleFunc("POST /v1/elcoders/developer/time-entries/start", func(w http.ResponseWriter, r *http.Request) { s.timer(w, r, "start", "") })
	m.HandleFunc("POST /v1/elcoders/developer/time-entries/{id}/stop", func(w http.ResponseWriter, r *http.Request) { s.timer(w, r, "stop", r.PathValue("id")) })
	m.HandleFunc("GET /v1/elcoders/developer/time-entries", func(w http.ResponseWriter, r *http.Request) { s.timeEntries(w, r) })
	m.HandleFunc("POST /v1/elcoders/admin/projects/{id}/assign", func(w http.ResponseWriter, r *http.Request) { s.assign(w, r, r.PathValue("id")) })
	m.HandleFunc("GET /v1/elcoders/client/invoices", func(w http.ResponseWriter, r *http.Request) { s.invoices(w, r) })
	m.HandleFunc("GET /v1/elcoders/developer/earnings", func(w http.ResponseWriter, r *http.Request) { s.earnings(w, r) })
	port := os.Getenv("PORT")
	if port == "" {
		port = "10011"
	}
	server := &http.Server{Addr: ":" + port, Handler: m, ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 15 * time.Second, WriteTimeout: 20 * time.Second, IdleTimeout: 60 * time.Second}
	log.Printf("EL CODERS service listening on :%s", port)
	log.Fatal(server.ListenAndServe())
}

func (s service) projects(w http.ResponseWriter, r *http.Request, kind string) {
	role := "client"
	column := "client_id"
	if kind == "developer" {
		role = "developer_senior"
		column = "developer_id"
	}
	u, err := s.authorize(r, role)
	if err != nil && kind == "developer" {
		u, err = s.authorize(r, "developer_junior")
	}
	if err != nil {
		fail(w, 401, "Active EL CODERS account required")
		return
	}
	path := "elcoders_projects?select=id,title,description,developer_id,senior_dev_id,status,budget,currency,deadline,created_at&" + column + "=eq." + u.ID + "&order=created_at.desc"
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodGet, path, nil, &rows); err != nil {
		fail(w, 502, "Could not load projects")
		return
	}
	respond(w, 200, rows)
}
func (s service) project(w http.ResponseWriter, r *http.Request, kind, id string) {
	if !validUUID(id) {
		fail(w, 400, "Invalid project id")
		return
	}
	role := "client"
	if kind == "developer" {
		role = "developer_senior"
	}
	u, err := s.authorize(r, role)
	if err != nil && kind == "developer" {
		u, err = s.authorize(r, "developer_junior")
	}
	if err != nil {
		fail(w, 401, "Active EL CODERS account required")
		return
	}
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "elcoders_projects?select=*&id=eq."+id, nil, &rows); err != nil || len(rows) != 1 {
		fail(w, 404, "Project not found")
		return
	}
	p := rows[0]
	allowed := p["client_id"] == u.ID || p["developer_id"] == u.ID || p["senior_dev_id"] == u.ID
	if kind == "client" && p["client_id"] != u.ID {
		allowed = false
	}
	if kind == "developer" && p["developer_id"] != u.ID && p["senior_dev_id"] != u.ID {
		allowed = false
	}
	if !allowed {
		fail(w, 404, "Project not found")
		return
	}
	respond(w, 200, p)
}
func (s service) submitDeliverable(w http.ResponseWriter, r *http.Request, projectID string) {
	u, err := s.authorize(r, "developer_senior")
	if err != nil {
		u, err = s.authorize(r, "developer_junior")
	}
	if err != nil {
		fail(w, 401, "Active EL CODERS developer account required")
		return
	}
	if !validUUID(projectID) {
		fail(w, 400, "Invalid project id")
		return
	}
	var projects []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "elcoders_projects?select=id&id=eq."+projectID+"&or=(developer_id.eq."+u.ID+",senior_dev_id.eq."+u.ID+")", nil, &projects); err != nil || len(projects) != 1 {
		fail(w, 404, "Assigned project not found")
		return
	}
	var in deliverableInput
	if !decode(w, r, &in) || strings.TrimSpace(in.Title) == "" {
		fail(w, 400, "Title is required")
		return
	}
	files := in.Files
	if len(files) == 0 {
		files = json.RawMessage("[]")
	}
	if !json.Valid(files) || files[0] != '[' {
		fail(w, 400, "Files must be a JSON array")
		return
	}
	row := map[string]any{"project_id": projectID, "developer_id": u.ID, "title": strings.TrimSpace(in.Title), "description": strings.TrimSpace(in.Description), "files": files, "git_commit": nullable(in.GitCommit), "status": "pending_review"}
	var out []map[string]any
	if err := s.db(r.Context(), http.MethodPost, "elcoders_deliverables", row, &out); err != nil || len(out) != 1 {
		fail(w, 500, "Could not submit deliverable")
		return
	}
	respond(w, 201, out[0])
}
func (s service) deliverables(w http.ResponseWriter, r *http.Request, id string) {
	u, err := s.authorize(r, "client")
	if err != nil {
		fail(w, 401, "Active EL CODERS client account required")
		return
	}
	if !validUUID(id) {
		fail(w, 400, "Invalid project id")
		return
	}
	var p []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "elcoders_projects?select=id&id=eq."+id+"&client_id=eq."+u.ID, nil, &p); err != nil || len(p) != 1 {
		fail(w, 404, "Project not found")
		return
	}
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "elcoders_deliverables?select=id,project_id,milestone_id,developer_id,title,description,files,git_commit,status,feedback,submitted_at,revision_count&project_id=eq."+id+"&order=submitted_at.desc", nil, &rows); err != nil {
		fail(w, 502, "Could not load deliverables")
		return
	}
	respond(w, 200, rows)
}
func (s service) reviewDeliverable(w http.ResponseWriter, r *http.Request, project, id, action string) {
	u, err := s.authorize(r, "client")
	if err != nil {
		fail(w, 401, "Active EL CODERS client account required")
		return
	}
	if !validUUID(project) || !validUUID(id) {
		fail(w, 400, "Invalid project or deliverable id")
		return
	}
	rpc := "approve_elcoders_deliverable"
	args := map[string]any{"p_user": u.ID, "p_project": project, "p_deliverable": id}
	if action == "changes" {
		rpc = "request_elcoders_changes"
		var in struct {
			Feedback string `json:"feedback"`
		}
		if !decode(w, r, &in) || strings.TrimSpace(in.Feedback) == "" {
			fail(w, 400, "Feedback is required")
			return
		}
		args["p_feedback"] = strings.TrimSpace(in.Feedback)
	}
	if err := s.db(r.Context(), http.MethodPost, "rpc/"+rpc, args, nil); err != nil {
		fail(w, 409, "Deliverable cannot be reviewed in its current state")
		return
	}
	respond(w, 200, map[string]string{"status": action})
}
func (s service) timer(w http.ResponseWriter, r *http.Request, action, id string) {
	u, err := s.authorize(r, "developer_senior")
	if err != nil {
		u, err = s.authorize(r, "developer_junior")
	}
	if err != nil {
		fail(w, 401, "Active EL CODERS developer account required")
		return
	}
	if action == "start" {
		var in struct {
			ProjectID string `json:"projectId"`
		}
		if !decode(w, r, &in) || !validUUID(in.ProjectID) {
			fail(w, 400, "Valid projectId required")
			return
		}
		var out string
		if err := s.db(r.Context(), http.MethodPost, "rpc/start_elcoders_timer", map[string]string{"p_user": u.ID, "p_project": in.ProjectID}, &out); err != nil {
			fail(w, 409, "Could not start timer for project")
			return
		}
		respond(w, 201, map[string]string{"id": out, "status": "running"})
		return
	}
	if !validUUID(id) {
		fail(w, 400, "Invalid time entry id")
		return
	}
	if err := s.db(r.Context(), http.MethodPost, "rpc/stop_elcoders_timer", map[string]string{"p_user": u.ID, "p_entry": id}, nil); err != nil {
		fail(w, 409, "Running timer not found")
		return
	}
	respond(w, 200, map[string]string{"id": id, "status": "completed"})
}
func (s service) timeEntries(w http.ResponseWriter, r *http.Request) {
	u, err := s.authorize(r, "developer_senior")
	if err != nil {
		u, err = s.authorize(r, "developer_junior")
	}
	if err != nil {
		fail(w, 401, "Active EL CODERS developer account required")
		return
	}
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "elcoders_time_entries?select=*&developer_id=eq."+u.ID+"&order=started_at.desc&limit=100", nil, &rows); err != nil {
		fail(w, 502, "Could not load time entries")
		return
	}
	respond(w, 200, rows)
}
func (s service) assign(w http.ResponseWriter, r *http.Request, id string) {
	u, err := s.authorize(r, "md_elcoders")
	if err != nil {
		fail(w, 403, "EL CODERS MD access required")
		return
	}
	if !validUUID(id) {
		fail(w, 400, "Invalid project id")
		return
	}
	var in struct {
		DeveloperID string `json:"developerId"`
	}
	if !decode(w, r, &in) || !validUUID(in.DeveloperID) {
		fail(w, 400, "Valid developerId required")
		return
	}
	var out string
	if err := s.db(r.Context(), http.MethodPost, "rpc/assign_elcoders_project", map[string]string{"p_md": u.ID, "p_project": id, "p_developer": in.DeveloperID}, &out); err != nil {
		fail(w, 409, "Project assignment failed")
		return
	}
	respond(w, 200, map[string]string{"conversation_id": out})
}
func (s service) invoices(w http.ResponseWriter, r *http.Request) {
	u, err := s.authorize(r, "client")
	if err != nil {
		fail(w, 401, "Active EL CODERS client account required")
		return
	}
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "elcoders_invoices?select=id,project_id,milestone_id,amount,currency,status,due_date,issued_at,paid_at&client_id=eq."+u.ID+"&order=issued_at.desc", nil, &rows); err != nil {
		fail(w, 502, "Could not load invoices")
		return
	}
	respond(w, 200, rows)
}

func (s service) dashboard(w http.ResponseWriter,r *http.Request,kind string){
	role,column:="client","client_id";if kind=="developer"{role,column="developer_senior","developer_id"}
	u,err:=s.authorize(r,role);if err!=nil&&kind=="developer"{u,err=s.authorize(r,"developer_junior")};if err!=nil{fail(w,401,"Active EL CODERS account required");return}
	var projects []map[string]any
	if err:=s.db(r.Context(),http.MethodGet,"elcoders_projects?select=id,title,status,budget,currency,deadline,developer_id,client_id&"+column+"=eq."+u.ID+"&order=created_at.desc&limit=100",nil,&projects);err!=nil{fail(w,502,"Could not load dashboard projects");return}
	result:=map[string]any{"projects":projects}
	if kind=="client" { var invoices []map[string]any;if err:=s.db(r.Context(),http.MethodGet,"elcoders_invoices?select=id,amount,currency,status,due_date,project_id&client_id=eq."+u.ID+"&order=issued_at.desc&limit=100",nil,&invoices);err!=nil{fail(w,502,"Could not load dashboard invoices");return};result["invoices"]=invoices }
	if kind=="developer" { var entries []map[string]any;if err:=s.db(r.Context(),http.MethodGet,"elcoders_time_entries?select=id,project_id,started_at,ended_at,duration_secs,status&developer_id=eq."+u.ID+"&order=started_at.desc&limit=100",nil,&entries);err!=nil{fail(w,502,"Could not load dashboard time entries");return};result["time_entries"]=entries;var wallet []map[string]any;if err:=s.db(r.Context(),http.MethodGet,"elcoders_wallets?select=available,pending_payout,lifetime_earned&user_id=eq."+u.ID,nil,&wallet);err==nil&&len(wallet)>0{result["wallet"]=wallet[0]} }
	respond(w,200,result)
}
func(s service) earnings(w http.ResponseWriter,r *http.Request){u,err:=s.authorize(r,"developer_senior");if err!=nil{u,err=s.authorize(r,"developer_junior")};if err!=nil{fail(w,401,"Active developer account required");return};var wallet []map[string]any;if err:=s.db(r.Context(),http.MethodGet,"elcoders_wallets?select=available,pending_payout,lifetime_earned,currency&user_id=eq."+u.ID,nil,&wallet);err!=nil{fail(w,502,"Could not load earnings");return};var payouts []map[string]any;if err:=s.db(r.Context(),http.MethodGet,"elcoders_payouts?select=id,amount,currency,status,requested_at,paid_at,rejection_reason&developer_id=eq."+u.ID+"&order=requested_at.desc",nil,&payouts);err!=nil{fail(w,502,"Could not load payout history");return};respond(w,200,map[string]any{"wallet":wallet,"payouts":payouts})}
func (s service) authorize(r *http.Request, role string) (identity, error) {
	if s.url == "" || s.anon == "" || s.service == "" {
		return identity{}, errors.New("service not configured")
	}
	token := ""
	if h := r.Header.Get("Authorization"); strings.HasPrefix(h, "Bearer ") {
		token = strings.TrimPrefix(h, "Bearer ")
	}
	if token == "" {
		if c, e := r.Cookie("elcoders_session"); e == nil {
			token = c.Value
		}
	}
	if token == "" {
		return identity{}, errors.New("session missing")
	}
	req, e := http.NewRequestWithContext(r.Context(), http.MethodGet, s.url+"/auth/v1/user", nil)
	if e != nil {
		return identity{}, e
	}
	req.Header.Set("apikey", s.anon)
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
	if json.NewDecoder(io.LimitReader(res.Body, 1<<20)).Decode(&u) != nil || !validUUID(u.ID) {
		return identity{}, errors.New("invalid identity")
	}
	var roles []any
	if e = s.db(r.Context(), http.MethodGet, "user_roles?select=id&user_id=eq."+u.ID+"&arm=eq.elcoders&role=eq."+url.QueryEscape(role)+"&status=eq.active", nil, &roles); e != nil || len(roles) == 0 {
		return identity{}, errors.New("role missing")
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
	req, e := http.NewRequestWithContext(ctx, method, s.url+"/rest/v1/"+path, rd)
	if e != nil {
		return e
	}
	req.Header.Set("apikey", s.service)
	req.Header.Set("Authorization", "Bearer "+s.service)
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
func validUUID(v string) bool {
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
func nullable(v string) any {
	if strings.TrimSpace(v) == "" {
		return nil
	}
	return strings.TrimSpace(v)
}
func respond(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
func fail(w http.ResponseWriter, status int, msg string) {
	respond(w, status, map[string]string{"error": msg})
}
