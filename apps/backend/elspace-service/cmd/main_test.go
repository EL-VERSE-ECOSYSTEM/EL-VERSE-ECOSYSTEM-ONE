package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

type mockRoundTripper func(*http.Request) (*http.Response, error)

func (f mockRoundTripper) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

func TestListOpenGigsUsesOpenOnlyQuery(t *testing.T) {
	called := false
	c := service{supabaseURL: "https://supabase.test", serviceKey: "service-key", client: &http.Client{Transport: mockRoundTripper(func(r *http.Request) (*http.Response, error) {
		called = true
		if r.Method != http.MethodGet || !strings.Contains(r.URL.RawQuery, "status=eq.open") {
			t.Fatalf("unexpected gig query %s", r.URL.String())
		}
		return &http.Response{StatusCode: 200, Header: http.Header{}, Body: io.NopCloser(strings.NewReader(`[{"id":"gig-1","status":"open"}]`)), Request: r}, nil
	})}}
	r := httptest.NewRequest(http.MethodGet, "/v1/elspace/gigs", nil)
	w := httptest.NewRecorder()
	c.listOpenGigs(w, r)
	if !called || w.Code != 200 || !strings.Contains(w.Body.String(), "gig-1") {
		t.Fatalf("unexpected result called=%t status=%d body=%s", called, w.Code, w.Body.String())
	}
}

func TestValidateHelpers(t *testing.T) {
	if !uuid("12345678-1234-4abc-8def-123456789abc") || uuid("not-a-uuid") {
		t.Fatal("uuid validation mismatch")
	}
	if !positive("0.01") || positive("0") || positive("nope") {
		t.Fatal("positive amount validation mismatch")
	}
	if nullable("") != nil || nullable("2027-01-01") == nil {
		t.Fatal("nullable date conversion mismatch")
	}
}
