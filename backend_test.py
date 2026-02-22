#!/usr/bin/env python3

import requests
import sys
import time
from datetime import datetime
import json

class TempleAPITester:
    def __init__(self, base_url="https://areraj-mandir.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.session = requests.Session()
        
    def log_test(self, test_name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"\n{status} - {test_name}")
        if details:
            print(f"   Details: {details}")
        if success:
            self.tests_passed += 1
        else:
            self.failed_tests.append({"test": test_name, "details": details})
            
    def test_api_health(self):
        """Test API health endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/api/", timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                success = data.get("status") == "healthy"
                self.log_test("API Health Check", success, f"Status: {response.status_code}, Response: {data}")
            else:
                self.log_test("API Health Check", False, f"Status: {response.status_code}")
            return success
        except Exception as e:
            self.log_test("API Health Check", False, f"Error: {str(e)}")
            return False
            
    def test_contact_form_submission(self):
        """Test contact form submission with valid data"""
        test_data = {
            "name": "Test Devotee रामकुमार",
            "email": f"test.devotee.{int(time.time())}@example.com",
            "phone": "+91 9876543210",
            "message": "मंदिर के बारे में जानकारी चाहिए। This is a test message from automated testing."
        }
        
        try:
            response = self.session.post(
                f"{self.base_url}/api/contact",
                json=test_data,
                headers={'Content-Type': 'application/json'},
                timeout=15
            )
            
            success = response.status_code == 201
            if success:
                data = response.json()
                success = (
                    data.get("success") == True and
                    "message" in data and
                    "data" in data and
                    data["data"]["name"] == test_data["name"]
                )
                self.log_test("Contact Form Submission", success, f"Status: {response.status_code}, Success: {data.get('success')}")
            else:
                self.log_test("Contact Form Submission", False, f"Status: {response.status_code}, Response: {response.text}")
            return success
        except Exception as e:
            self.log_test("Contact Form Submission", False, f"Error: {str(e)}")
            return False
            
    def test_contact_form_validation(self):
        """Test contact form validation with invalid data"""
        invalid_cases = [
            {
                "name": "",
                "email": "invalid-email",
                "message": "short"
            },
            {
                "name": "A",  # Too short
                "email": "test@example.com",
                "message": "Valid message but name too short"
            },
            {
                "email": "test@example.com",
                "message": "Missing name field"
            }
        ]
        
        validation_passed = 0
        for i, case in enumerate(invalid_cases):
            try:
                response = self.session.post(
                    f"{self.base_url}/api/contact",
                    json=case,
                    headers={'Content-Type': 'application/json'},
                    timeout=10
                )
                
                # Should return 4xx status for invalid data
                if response.status_code in [400, 422]:
                    validation_passed += 1
                    print(f"   ✓ Validation case {i+1}: Correctly rejected (Status: {response.status_code})")
                else:
                    print(f"   ✗ Validation case {i+1}: Should be rejected but got {response.status_code}")
                    
            except Exception as e:
                print(f"   ✗ Validation case {i+1}: Error - {str(e)}")
        
        success = validation_passed == len(invalid_cases)
        self.log_test("Contact Form Validation", success, f"{validation_passed}/{len(invalid_cases)} validation cases passed")
        return success
        
    def test_newsletter_subscription(self):
        """Test newsletter subscription"""
        test_data = {
            "email": f"newsletter.test.{int(time.time())}@example.com",
            "language": "hi"
        }
        
        try:
            response = self.session.post(
                f"{self.base_url}/api/newsletter",
                json=test_data,
                headers={'Content-Type': 'application/json'},
                timeout=15
            )
            
            success = response.status_code == 201
            if success:
                data = response.json()
                success = (
                    data.get("success") == True and
                    "message" in data
                )
                self.log_test("Newsletter Subscription", success, f"Status: {response.status_code}, Success: {data.get('success')}")
            else:
                self.log_test("Newsletter Subscription", False, f"Status: {response.status_code}, Response: {response.text}")
            return success
        except Exception as e:
            self.log_test("Newsletter Subscription", False, f"Error: {str(e)}")
            return False
            
    def test_newsletter_duplicate_subscription(self):
        """Test duplicate newsletter subscription handling"""
        email = f"duplicate.test.{int(time.time())}@example.com"
        test_data = {
            "email": email,
            "language": "en"
        }
        
        try:
            # First subscription
            response1 = self.session.post(
                f"{self.base_url}/api/newsletter",
                json=test_data,
                headers={'Content-Type': 'application/json'},
                timeout=15
            )
            
            # Second subscription with same email
            response2 = self.session.post(
                f"{self.base_url}/api/newsletter",
                json=test_data,
                headers={'Content-Type': 'application/json'},
                timeout=15
            )
            
            success = (
                response1.status_code == 201 and
                response2.status_code == 201 and
                response2.json().get("success") == True
            )
            self.log_test("Newsletter Duplicate Handling", success, f"First: {response1.status_code}, Second: {response2.status_code}")
            return success
        except Exception as e:
            self.log_test("Newsletter Duplicate Handling", False, f"Error: {str(e)}")
            return False
            
    def test_admin_endpoints(self):
        """Test admin endpoints for retrieving data"""
        endpoints = [
            ("/api/contact-forms", "Contact Forms Retrieval"),
            ("/api/newsletter-subscribers", "Newsletter Subscribers Retrieval")
        ]
        
        admin_tests_passed = 0
        for endpoint, name in endpoints:
            try:
                response = self.session.get(
                    f"{self.base_url}{endpoint}",
                    timeout=10
                )
                
                success = response.status_code == 200
                if success:
                    data = response.json()
                    success = (
                        data.get("success") == True and
                        "total" in data and
                        "data" in data
                    )
                    print(f"   ✓ {name}: Status {response.status_code}, Total: {data.get('total', 'N/A')}")
                    if success:
                        admin_tests_passed += 1
                else:
                    print(f"   ✗ {name}: Status {response.status_code}")
                    
            except Exception as e:
                print(f"   ✗ {name}: Error - {str(e)}")
        
        success = admin_tests_passed == len(endpoints)
        self.log_test("Admin Endpoints", success, f"{admin_tests_passed}/{len(endpoints)} admin endpoints working")
        return success
        
    def test_cors_headers(self):
        """Test CORS headers"""
        try:
            response = self.session.options(f"{self.base_url}/api/contact")
            cors_headers = [
                "Access-Control-Allow-Origin",
                "Access-Control-Allow-Methods",
                "Access-Control-Allow-Headers"
            ]
            
            headers_present = 0
            for header in cors_headers:
                if header in response.headers:
                    headers_present += 1
                    print(f"   ✓ {header}: {response.headers[header]}")
                else:
                    print(f"   ✗ Missing: {header}")
            
            success = headers_present >= 2  # At least 2 CORS headers should be present
            self.log_test("CORS Headers", success, f"{headers_present}/{len(cors_headers)} CORS headers found")
            return success
        except Exception as e:
            self.log_test("CORS Headers", False, f"Error: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting Someshwar Nath Mandir Backend API Tests")
        print(f"📍 Testing endpoint: {self.base_url}")
        print("=" * 60)
        
        # Critical tests first
        if not self.test_api_health():
            print("\n❌ CRITICAL: API Health check failed - stopping further tests")
            return False
            
        # Core functionality tests
        self.test_contact_form_submission()
        self.test_contact_form_validation()
        self.test_newsletter_subscription()
        self.test_newsletter_duplicate_subscription()
        self.test_admin_endpoints()
        self.test_cors_headers()
        
        # Summary
        print("\n" + "=" * 60)
        print(f"📊 TEST SUMMARY")
        print(f"   Total Tests: {self.tests_run}")
        print(f"   Passed: {self.tests_passed}")
        print(f"   Failed: {len(self.failed_tests)}")
        print(f"   Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if self.failed_tests:
            print(f"\n❌ FAILED TESTS:")
            for failed in self.failed_tests:
                print(f"   - {failed['test']}: {failed['details']}")
        
        return len(self.failed_tests) == 0

def main():
    tester = TempleAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())