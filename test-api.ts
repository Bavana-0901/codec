// Test API connectivity
async function testAdminLogin() {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;
  console.log("Testing API call to:", baseUrl);

  try {
    const res = await fetch(`${baseUrl}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: "admin123" }),
    });

    console.log("Response Status:", res.status);
    const data = await res.json();
    console.log("Response Data:", data);

    if (res.ok) {
      console.log("✅ Login successful! Admin ID:", data.adminId);
    } else {
      console.log("❌ Login failed:", data.message || "Unknown error");
    }
  } catch (error) {
    console.error("❌ Network error:", error);
  }
}

// Run the test
testAdminLogin();
