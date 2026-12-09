package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

type config struct{ URL, AnonKey, ServiceKey string }
type authReply struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	User         struct {
		ID          string     `json:"id"`
		Email       string     `json:"email"`
		ConfirmedAt *time.Time `json:"email_confirmed_at"`
	} `json:"user"`
}
type request struct {
	Email         string         `json:"email"`
	Password      string         `json:"password"`
	FullName      string         `json:"full_name"`
	Role          string         `json:"role"`
	Metadata      map[string]any `json:"metadata"`
	TermsAccepted bool           `json:"terms_accepted"`
}
type roleRow struct {
	Role   string `json:"role"`
	Status string `json:"status"`
}

func main() {
	cfg := config{URL: strings.TrimRight(os.Getenv("SUPABASE_URL"), "/"), AnonKey: os.Getenv("SUPABASE_ANON_KEY"), ServiceKey: os.Getenv("SUPABASE_SERVICE_ROLE_KEY")}
	if cfg.URL == "" || cfg.AnonKey == "" || cfg.ServiceKey == "" {
		log.Fatal("SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are required")
	}
	mux := http.NewServeMux()
	for _, arm := range []string{"elcoders", "elspace"} {
		mux.HandleFunc("POST /v1/"+arm+"/auth/register", func(w http.ResponseWriter, r *http.Request) { register(w, r, cfg, arm) })
		mux.HandleFunc("POST /v1/"+arm+"/auth/login", func(w http.ResponseWriter, r *http.Request) { login(w, r, cfg, arm) })
		mux.HandleFunc("POST /v1/"+arm+"/auth/logout", func(w http.ResponseWriter, r *http.Request) { logout(w, r, arm) })
		mux.HandleFunc("POST /v1/"+arm+"/auth/refresh", func(w http.ResponseWriter, r *http.Request) { refresh(w, r, cfg, arm) })
		mux.HandleFunc("POST /v1/"+arm+"/auth/forgot-password", func(w http.ResponseWriter, r *http.Request) { passwordLink(w, r, cfg, arm) })
		mux.HandleFunc("POST /v1/"+arm+"/auth/reset-password", func(w http.ResponseWriter, r *http.Request) { resetPassword(w, r, cfg) })
		mux.HandleFunc("GET /v1/"+arm+"/auth/me", func(w http.ResponseWriter, r *http.Request) { me(w, r, cfg, arm) })
	}
	port := os.Getenv("PORT")
	if port == "" {
		port = "10001"
	}
	server := &http.Server{Addr: ":" + port, Handler: securityHeaders(mux), ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second, WriteTimeout: 15 * time.Second, IdleTimeout: 60 * time.Second}
	log.Printf("Auth service listening on :%s", port)
	log.Fatal(server.ListenAndServe())
}

func register(w http.ResponseWriter, r *http.Request, c config, arm string) {
	var in request
	if !decode(w, r, &in) || !validCredentials(in) || !validRole(arm, in.Role) || !validRegistrationDetails(arm, in) {
		http.Error(w, "Valid email, password and arm role are required", 400)
		return
	}
	// Supabase has one auth identity per email. On a second-arm registration,
	// authenticate the existing identity first, then attach only this arm's role.
	var auth authReply
	// Keep confirmation links on the registration arm. A shared Supabase
	// project must not send EL CODERS users through EL SPACE (or vice versa).
	verifyURL := strings.TrimRight(os.Getenv(strings.ToUpper(arm)+"_SITE_URL"), "/")
	if verifyURL == "" {
		verifyURL = "https://" + arm + ".elverse.com"
	}
	verifyURL += "/verify-email?verified=1"
	err := call(r, http.MethodPost, c.URL+"/auth/v1/signup?redirect_to="+url.QueryEscape(verifyURL), c.AnonKey, "", map[string]any{"email": in.Email, "password": in.Password, "data": map[string]any{"full_name": in.FullName}}, &auth)
	if err != nil {
		err = call(r, http.MethodPost, c.URL+"/auth/v1/token?grant_type=password", c.AnonKey, "", map[string]any{"email": in.Email, "password": in.Password}, &auth)
		if err != nil || auth.User.ID == "" {
			http.Error(w, "This email already has an account. Sign in here to register for this arm.", 409)
			return
		}
	}
	status := "active"
	if arm == "elcoders" && strings.HasPrefix(in.Role, "developer_") || arm == "elspace" && in.Role == "freelancer" {
		status = "pending"
	}
	role := map[string]any{"user_id": auth.User.ID, "arm": arm, "role": in.Role, "status": status}
	if err := call(r, http.MethodPost, c.URL+"/rest/v1/user_roles?on_conflict=user_id,arm,role", c.ServiceKey, "resolution=ignore-duplicates,return=minimal", role, nil); err != nil {
		http.Error(w, "Could not create arm registration", 500)
		return
	}
	legacyRole, profileRole := in.Role, "client"
	if strings.HasPrefix(in.Role, "developer_") {
		legacyRole, profileRole = "client", "developer"
	}
	if in.Role == "freelancer" {
		legacyRole, profileRole = "freelancer", "client"
	}
	armLabel := "EL CODERS"
	if arm == "elspace" {
		armLabel = "EL SPACE"
	}
	armAccess := []string{armLabel}
	var oldProfiles []struct {
		ArmAccess []string `json:"arm_access"`
	}
	if err := call(r, http.MethodGet, c.URL+"/rest/v1/profiles?select=arm_access&user_id=eq."+auth.User.ID, c.ServiceKey, "", nil, &oldProfiles); err == nil && len(oldProfiles) > 0 {
		armAccess = oldProfiles[0].ArmAccess
		found := false
		for _, existing := range armAccess {
			if existing == armLabel {
				found = true
			}
		}
		if !found {
			armAccess = append(armAccess, armLabel)
		}
	}
	legacyProfile := map[string]any{"user_id": auth.User.ID, "full_name": in.FullName, "email": in.Email, "role": legacyRole, "user_role": profileRole, "arm_access": armAccess}
	if err := call(r, http.MethodPost, c.URL+"/rest/v1/profiles?on_conflict=user_id", c.ServiceKey, "resolution=merge-duplicates,return=minimal", legacyProfile, nil); err != nil {
		http.Error(w, "Could not create shared profile", 500)
		return
	}
	profile := map[string]any{"user_id": auth.User.ID, "arm": arm, "full_name": in.FullName, "metadata": in.Metadata}
	if err := call(r, http.MethodPost, c.URL+"/rest/v1/arm_profiles?on_conflict=user_id,arm", c.ServiceKey, "resolution=merge-duplicates,return=minimal", profile, nil); err != nil {
		http.Error(w, "Could not save registration details", 500)
		return
	}
	respond(w, 200, map[string]string{"redirect": "/verify-email", "message": "Check your email to verify your account."})
}

func login(w http.ResponseWriter, r *http.Request, c config, arm string) {
	var in request
	if !decode(w, r, &in) || in.Email == "" || in.Password == "" {
		http.Error(w, "Email and password are required", 400)
		return
	}
	var auth authReply
	if err := call(r, http.MethodPost, c.URL+"/auth/v1/token?grant_type=password", c.AnonKey, "", map[string]any{"email": in.Email, "password": in.Password}, &auth); err != nil || auth.AccessToken == "" {
		http.Error(w, "Email or password is incorrect", 401)
		return
	}
	var roles []roleRow
	err := call(r, http.MethodGet, c.URL+"/rest/v1/user_roles?select=role,status&user_id=eq."+auth.User.ID+"&arm=eq."+arm, c.ServiceKey, "", nil, &roles)
	if err != nil {
		http.Error(w, "Unable to check arm registration", 502)
		return
	}
	if len(roles) == 0 {
		http.Error(w, "No account for this arm. Register at /register.", 403)
		return
	}
	var active *roleRow
	for i := range roles {
		if roles[i].Status == "active" {
			active = &roles[i]
			break
		}
	}
	if active == nil {
		for _, role := range roles {
			if role.Status == "suspended" {
				respond(w, 403, map[string]string{"redirect": "/suspended"})
				return
			}
		}
		for _, role := range roles {
			if role.Status == "pending" {
				respond(w, 403, map[string]string{"redirect": "/pending-approval"})
				return
			}
		}
		http.Error(w, "No active account for this arm", 403)
		return
	}
	secure := r.TLS != nil || r.Header.Get("X-Forwarded-Proto") == "https"
	http.SetCookie(w, &http.Cookie{Name: arm + "_session", Value: auth.AccessToken, Domain: "." + arm + ".elverse.com", Path: "/", HttpOnly: true, Secure: secure, SameSite: http.SameSiteLaxMode, MaxAge: 3600})
	http.SetCookie(w, &http.Cookie{Name: arm + "_refresh", Value: auth.RefreshToken, Domain: "." + arm + ".elverse.com", Path: "/", HttpOnly: true, Secure: secure, SameSite: http.SameSiteLaxMode, MaxAge: 30 * 24 * 3600})
	redirect := "/client"
	switch active.Role {
	case "md_" + arm:
		redirect = "/admin"
	case "support_" + arm:
		redirect = "/support"
	case "freelancer":
		redirect = "/freelancer"
	case "developer_senior", "developer_junior":
		redirect = "/developer"
	}
	respond(w, 200, map[string]string{"redirect": redirect})
}

func me(w http.ResponseWriter, r *http.Request, c config, arm string) {
	token, err := r.Cookie(arm + "_session")
	if err != nil {
		http.Error(w, "Not authenticated", 401)
		return
	}
	var out map[string]any
	if err := call(r, http.MethodGet, c.URL+"/auth/v1/user", c.AnonKey, token.Value, nil, &out); err != nil {
		http.Error(w, "Not authenticated", 401)
		return
	}
	respond(w, 200, out)
}
func refresh(w http.ResponseWriter, r *http.Request, c config, arm string) {
	cookie, err := r.Cookie(arm + "_refresh")
	if err != nil {
		http.Error(w, "Session expired", 401)
		return
	}
	var out authReply
	if call(r, http.MethodPost, c.URL+"/auth/v1/token?grant_type=refresh_token", c.AnonKey, "", map[string]string{"refresh_token": cookie.Value}, &out) != nil {
		http.Error(w, "Session expired", 401)
		return
	}
	secure := r.TLS != nil || r.Header.Get("X-Forwarded-Proto") == "https"
	http.SetCookie(w, &http.Cookie{Name: arm + "_session", Value: out.AccessToken, Domain: "." + arm + ".elverse.com", Path: "/", HttpOnly: true, Secure: secure, SameSite: http.SameSiteLaxMode, MaxAge: 3600})
	http.SetCookie(w, &http.Cookie{Name: arm + "_refresh", Value: out.RefreshToken, Domain: "." + arm + ".elverse.com", Path: "/", HttpOnly: true, Secure: secure, SameSite: http.SameSiteLaxMode, MaxAge: 30 * 24 * 3600})
	respond(w, 200, map[string]bool{"ok": true})
}
func logout(w http.ResponseWriter, r *http.Request, arm string) {
	for _, name := range []string{arm + "_session", arm + "_refresh"} {
		http.SetCookie(w, &http.Cookie{Name: name, Value: "", Domain: "." + arm + ".elverse.com", Path: "/", HttpOnly: true, SameSite: http.SameSiteLaxMode, MaxAge: -1})
	}
	respond(w, 200, map[string]bool{"ok": true})
}
func passwordLink(w http.ResponseWriter, r *http.Request, c config, arm string) {
	var in request
	if !decode(w, r, &in) || in.Email == "" {
		http.Error(w, "Email is required", 400)
		return
	}
	if err := call(r, http.MethodPost, c.URL+"/auth/v1/recover", c.AnonKey, "", map[string]string{"email": in.Email}, nil); err != nil {
		http.Error(w, "Could not send password email", 502)
		return
	}
	respond(w, 200, map[string]bool{"ok": true})
}
func resetPassword(w http.ResponseWriter, r *http.Request, c config) {
	token := r.Header.Get("Authorization")
	var in struct {
		Password string `json:"password"`
	}
	if !decode(w, r, &in) || len(in.Password) < 8 || token == "" {
		http.Error(w, "A valid recovery session and password are required", 400)
		return
	}
	if err := call(r, http.MethodPut, c.URL+"/auth/v1/user", c.AnonKey, strings.TrimPrefix(token, "Bearer "), map[string]string{"password": in.Password}, nil); err != nil {
		http.Error(w, "Password reset failed", 400)
		return
	}
	respond(w, 200, map[string]bool{"ok": true})
}

func call(r *http.Request, method, url, key, bearer string, body, out any) error {
	var rd io.Reader
	if body != nil {
		b, e := json.Marshal(body)
		if e != nil {
			return e
		}
		rd = bytes.NewReader(b)
	}
	req, e := http.NewRequestWithContext(r.Context(), method, url, rd)
	if e != nil {
		return e
	}
	req.Header.Set("apikey", key)
	req.Header.Set("Content-Type", "application/json")
	if strings.Contains(url, "/rest/v1/") {
		req.Header.Set("Authorization", "Bearer "+key)
		if bearer != "" {
			req.Header.Set("Prefer", bearer)
		}
	} else if bearer != "" {
		req.Header.Set("Authorization", "Bearer "+bearer)
	} else {
		req.Header.Set("Authorization", "Bearer "+key)
	}
	resp, e := http.DefaultClient.Do(req)
	if e != nil {
		return e
	}
	defer resp.Body.Close()
	b, e := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if e != nil {
		return e
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("upstream status %d", resp.StatusCode)
	}
	if out != nil && len(b) > 0 {
		return json.Unmarshal(b, out)
	}
	return nil
}
func decode(w http.ResponseWriter, r *http.Request, v any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	return json.NewDecoder(r.Body).Decode(v) == nil
}
func validCredentials(v request) bool {
	if !strings.Contains(v.Email, "@") || len(v.Password) < 8 || strings.TrimSpace(v.FullName) == "" || !v.TermsAccepted {
		return false
	}
	var upper, lower, digit, symbol bool
	for _, r := range v.Password {
		switch {
		case r >= 'A' && r <= 'Z':
			upper = true
		case r >= 'a' && r <= 'z':
			lower = true
		case r >= '0' && r <= '9':
			digit = true
		default:
			symbol = true
		}
	}
	return upper && lower && digit && symbol
}
func validRegistrationDetails(arm string, v request) bool {
	if v.Metadata == nil {
		return false
	}
	get := func(key string) string { s, _ := v.Metadata[key].(string); return strings.TrimSpace(s) }
	if arm == "elcoders" {
		if v.Role == "client" {
			tier := get("client_type")
			return (tier != "Business" && tier != "Enterprise") || get("company_name") != ""
		}
		if v.Role == "developer_senior" {
			years, _ := v.Metadata["years_experience"].(float64)
			return years >= 2 && get("github_url") != ""
		}
		return true
	}
	if v.Role == "client" {
		return get("company_name") != ""
	}
	if v.Role == "freelancer" {
		skills, ok := v.Metadata["skills"].([]any)
		return ok && len(skills) > 0 && len([]rune(get("bio"))) >= 100 && get("country") != ""
	}
	return false
}
func validRole(arm, role string) bool {
	if arm == "elcoders" {
		return role == "client" || role == "developer_senior" || role == "developer_junior"
	}
	return role == "client" || role == "freelancer"
}
func respond(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
func securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")
		next.ServeHTTP(w, r)
	})
}
