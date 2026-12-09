package main

import (
	"encoding/json"
	"net/http"
	"strings"
)

func (s service) dashboard(w http.ResponseWriter, r *http.Request, role string) {
	u, err := s.authorize(r, role)
	if err != nil {
		writeError(w, 401, "Active EL SPACE account required")
		return
	}
	owner, table := "client_id", "elspace_gigs"
	if role == "freelancer" {
		owner, table = "freelancer_id", "elspace_contracts"
	}
	var items []map[string]any
	if err := s.db(r.Context(), http.MethodGet, table+"?select=*&"+owner+"=eq."+u.ID+"&order=created_at.desc&limit=20", nil, &items); err != nil {
		writeError(w, 502, "Could not load dashboard")
		return
	}
	var wallet map[string]any
	if role == "freelancer" {
		var wallets []map[string]any
		if err := s.db(r.Context(), http.MethodGet, "elspace_wallets?select=available,in_escrow,pending_payout,lifetime_earned&user_id=eq."+u.ID, nil, &wallets); err == nil && len(wallets) > 0 {
			wallet = wallets[0]
		}
	}
	write(w, 200, map[string]any{"items": items, "wallet": wallet})
}

func (s service) contracts(w http.ResponseWriter, r *http.Request, role, id string) {
	u, err := s.authorize(r, role)
	if err != nil {
		writeError(w, 401, "Active EL SPACE account required")
		return
	}
	owner := "client_id"
	if role == "freelancer" {
		owner = "freelancer_id"
	}
	path := "elspace_contracts?select=*&" + owner + "=eq." + u.ID + "&order=created_at.desc"
	if id != "" {
		if !uuid(id) {
			writeError(w, 400, "Invalid contract id")
			return
		}
		path = "elspace_contracts?select=*&id=eq." + id + "&" + owner + "=eq." + u.ID
	}
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodGet, path, nil, &rows); err != nil {
		writeError(w, 502, "Could not load contracts")
		return
	}
	if id != "" && len(rows) != 1 {
		writeError(w, 404, "Contract not found")
		return
	}
	if id != "" {
		var milestones []map[string]any
		if err := s.db(r.Context(), http.MethodGet, "elspace_milestones?select=*&contract_id=eq."+id+"&order=sort_order.asc", nil, &milestones); err != nil {
			writeError(w, 502, "Could not load contract milestones")
			return
		}
		var escrow []map[string]any
		if err := s.db(r.Context(), http.MethodGet, "elspace_escrow_holds?select=id,amount,currency,status,funded_at,released_at&contract_id=eq."+id, nil, &escrow); err != nil {
			writeError(w, 502, "Could not load contract escrow")
			return
		}
		deliverables := []map[string]any{}
		if len(milestones) > 0 {
			if err := s.db(r.Context(), http.MethodGet, "elspace_deliverables?select=*&milestone_id=in.("+milestoneIDs(milestones)+")&order=submitted_at.desc", nil, &deliverables); err != nil {
				writeError(w, 502, "Could not load deliverables")
				return
			}
		}
		write(w, 200, map[string]any{"contract": rows[0], "milestones": milestones, "escrow": escrow, "deliverables": deliverables})
		return
	}
	write(w, 200, rows)
}

func milestoneIDs(rows []map[string]any) string {
	ids := make([]string, 0, len(rows))
	for _, row := range rows {
		if id, ok := row["id"].(string); ok && uuid(id) {
			ids = append(ids, id)
		}
	}
	return strings.Join(ids, ",")
}

func (s service) withdrawProposal(w http.ResponseWriter, r *http.Request, id string) {
	u, err := s.authorize(r, "freelancer")
	if err != nil {
		writeError(w, 401, "Active freelancer account required")
		return
	}
	if !uuid(id) {
		writeError(w, 400, "Invalid proposal id")
		return
	}
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodPatch, "elspace_proposals?id=eq."+id+"&freelancer_id=eq."+u.ID+"&status=eq.submitted", map[string]string{"status": "withdrawn"}, &rows); err != nil {
		writeError(w, 409, "Proposal cannot be withdrawn")
		return
	}
	if len(rows) != 1 {
		writeError(w, 409, "Only submitted proposals can be withdrawn")
		return
	}
	write(w, 200, rows[0])
}

func (s service) shortlistProposal(w http.ResponseWriter, r *http.Request, id string) {
	u, err := s.authorize(r, "client")
	if err != nil {
		writeError(w, 401, "Active client account required")
		return
	}
	if !uuid(id) {
		writeError(w, 400, "Invalid proposal id")
		return
	}
	var owned []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "elspace_proposals?select=id,gig_id&id=eq."+id+"&status=eq.submitted", nil, &owned); err != nil || len(owned) != 1 {
		writeError(w, 404, "Submitted proposal not found")
		return
	}
	var gigs []map[string]any
	gigID, ok := owned[0]["gig_id"].(string)
	if !ok || !uuid(gigID) {
		writeError(w, 404, "Proposal gig not found")
		return
	}
	if err := s.db(r.Context(), http.MethodGet, "elspace_gigs?select=id&id=eq."+gigID+"&client_id=eq."+u.ID, nil, &gigs); err != nil || len(gigs) != 1 {
		writeError(w, 404, "Proposal not found for your gig")
		return
	}
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodPatch, "elspace_proposals?id=eq."+id+"&status=eq.submitted", map[string]string{"status": "shortlisted"}, &rows); err != nil || len(rows) != 1 {
		writeError(w, 409, "Proposal could not be shortlisted")
		return
	}
	write(w, 200, rows[0])
}

func (s service) requestChanges(w http.ResponseWriter, r *http.Request, contractID, milestoneID string) {
	u, err := s.authorize(r, "client")
	if err != nil {
		writeError(w, 401, "Active client account required")
		return
	}
	if !uuid(contractID) || !uuid(milestoneID) {
		writeError(w, 400, "Invalid contract or milestone")
		return
	}
	var in struct {
		Feedback string `json:"feedback"`
	}
	if !decode(w, r, &in) || strings.TrimSpace(in.Feedback) == "" || len(in.Feedback) > 4000 {
		writeError(w, 400, "Feedback is required")
		return
	}
	var out map[string]any
	if err := s.db(r.Context(), http.MethodPost, "rpc/request_elspace_changes", map[string]any{"p_user": u.ID, "p_contract": contractID, "p_milestone": milestoneID, "p_feedback": strings.TrimSpace(in.Feedback)}, &out); err != nil {
		writeError(w, 409, "Milestone cannot accept change requests")
		return
	}
	write(w, 200, map[string]string{"status": "changes_requested"})
}

func (s service) raiseDispute(w http.ResponseWriter, r *http.Request, contractID string) {
	u, err := s.authorize(r, "client")
	if err != nil {
		u, err = s.authorize(r, "freelancer")
	}
	if err != nil {
		writeError(w, 401, "Active contract participant required")
		return
	}
	if !uuid(contractID) {
		writeError(w, 400, "Invalid contract id")
		return
	}
	var in struct {
		Reason   string          `json:"reason"`
		Evidence json.RawMessage `json:"evidence"`
	}
	if !decode(w, r, &in) || len(strings.TrimSpace(in.Reason)) < 10 {
		writeError(w, 400, "A dispute reason of at least 10 characters is required")
		return
	}
	if len(in.Evidence) == 0 {
		in.Evidence = json.RawMessage("[]")
	}
	if !json.Valid(in.Evidence) || in.Evidence[0] != '[' {
		writeError(w, 400, "Evidence must be an array")
		return
	}
	var out string
	if err := s.db(r.Context(), http.MethodPost, "rpc/raise_elspace_dispute", map[string]any{"p_user": u.ID, "p_contract": contractID, "p_reason": strings.TrimSpace(in.Reason), "p_evidence": in.Evidence}, &out); err != nil {
		writeError(w, 409, "Dispute cannot be raised for this contract")
		return
	}
	write(w, 201, map[string]string{"id": out, "status": "open"})
}

func (s service) profile(w http.ResponseWriter, r *http.Request, role string) {
	u, err := s.authorize(r, role)
	if err != nil {
		writeError(w, 401, "Active freelancer account required")
		return
	}
	if r.Method == http.MethodGet {
		var rows []map[string]any
		if err := s.db(r.Context(), http.MethodGet, "arm_profiles?select=user_id,full_name,metadata&user_id=eq."+u.ID+"&arm=eq.elspace", nil, &rows); err != nil || len(rows) != 1 {
			writeError(w, 404, "Profile not found")
			return
		}
		write(w, 200, rows[0])
		return
	}
	var fields map[string]json.RawMessage
	if !decode(w, r, &fields) || len(fields) == 0 {
		writeError(w, 400, "Profile changes are required")
		return
	}
	var rows []map[string]any
	if err := s.db(r.Context(), http.MethodGet, "arm_profiles?select=metadata&user_id=eq."+u.ID+"&arm=eq.elspace", nil, &rows); err != nil || len(rows) != 1 {
		writeError(w, 404, "Profile not found")
		return
	}
	meta, _ := rows[0]["metadata"].(map[string]any)
	if meta == nil {
		meta = map[string]any{}
	}
	allowed := map[string]bool{"skills": true, "experience_level": true, "hourly_rate_min": true, "hourly_rate_max": true, "portfolio_url": true, "country": true, "timezone": true, "bio": true, "availability": true, "headline": true}
	for key, raw := range fields {
		if !allowed[key] {
			writeError(w, 400, "Unsupported profile field: "+key)
			return
		}
		var value any
		if json.Unmarshal(raw, &value) != nil {
			writeError(w, 400, "Invalid profile field: "+key)
			return
		}
		meta[key] = value
	}
	var result []map[string]any
	if err := s.db(r.Context(), http.MethodPatch, "arm_profiles?user_id=eq."+u.ID+"&arm=eq.elspace", map[string]any{"metadata": meta}, &result); err != nil || len(result) != 1 {
		writeError(w, 500, "Could not update profile")
		return
	}
	write(w, 200, result[0])
}
