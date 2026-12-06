const RULES = {
  email: (v) => (!v ? "Email is required" : !/\S+@\S+\.\S+/.test(v) && "Enter a valid email"),
  firstName: (v) => !v && "First name is required",
  lastName: (v) => !v && "Last name is required",
  address: (v) => !v && "Address is required",
  province: (v) => !v && "Select a province / city",
  city: (v) => !v && "Select a ward / commune",
  postalCode: (v) => (!v ? "Postal code is required" : !/^\d{5,6}$/.test(v) && "Enter a 5–6 digit postal code"),
  phone: (v) =>
    !v ? "Phone is required" : !/^[0-9]{10,11}$/.test(v.replace(/[^0-9]/g, "")) && "Enter a 10–11 digit phone number",
};

// Returns { field: message } for every invalid required field.
export default function validateCheckout(form) {
  return Object.fromEntries(
    Object.entries(RULES)
      .map(([name, rule]) => [name, rule(String(form[name] ?? "").trim())])
      .filter(([, error]) => error)
  );
}
