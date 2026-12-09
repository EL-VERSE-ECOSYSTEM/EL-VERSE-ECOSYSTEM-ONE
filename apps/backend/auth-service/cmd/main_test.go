package main

import "testing"

func TestRegistrationRequiresTermsAndStrongPassword(t *testing.T) {
	base := request{Email: "person@example.test", Password: "Str0ng!Pass", FullName: "Ada", Role: "client", TermsAccepted: true, Metadata: map[string]any{"company_name": "Example", "client_type": "Business"}}
	if !validCredentials(base) || !validRegistrationDetails("elspace", base) {
		t.Fatal("valid client registration rejected")
	}
	base.TermsAccepted = false
	if validCredentials(base) {
		t.Fatal("registration accepted without terms")
	}
	base.TermsAccepted = true
	base.Password = "weakpass"
	if validCredentials(base) {
		t.Fatal("weak password accepted")
	}
}

func TestSeniorDeveloperAndFreelancerRegistrationRequirements(t *testing.T) {
	senior := request{Role: "developer_senior", Metadata: map[string]any{"years_experience": float64(3), "github_url": "https://github.com/example"}}
	if !validRegistrationDetails("elcoders", senior) {
		t.Fatal("valid senior profile rejected")
	}
	senior.Metadata["github_url"] = ""
	if validRegistrationDetails("elcoders", senior) {
		t.Fatal("senior profile without GitHub accepted")
	}
	freelancer := request{Role: "freelancer", Metadata: map[string]any{"skills": []any{"Go"}, "bio": "This is a detailed professional biography that exceeds the minimum one hundred characters for profile quality and completeness.", "country": "Nigeria"}}
	if !validRegistrationDetails("elspace", freelancer) {
		t.Fatal("valid freelancer profile rejected")
	}
}
