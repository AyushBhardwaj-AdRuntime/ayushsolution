export const limits = { name: 100, email: 254, phone: 40, summary: 1200, projectTitle: 120 };
export const maxPayload = 10_000;
export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function enquiryErrors({ name, email, phone, summary }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Enter at least two characters.";
  if (!emailPattern.test(email.trim())) errors.email = "Enter a valid email address.";
  if (summary.trim().length < 10) errors.summary = "Enter at least ten characters about your project.";
  for (const [field, value] of Object.entries({ name, email, phone, summary })) {
    if (value.length > limits[field]) errors[field] = `Use ${limits[field]} characters or fewer.`;
  }
  return errors;
}

export async function sendEnquiry(payload) {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error("Enquiry request failed");
  const result = await response.json();
  if (result?.success !== true) throw new Error("Missing enquiry confirmation");
  return result.simulated === true ? "simulated" : "sent";
}
