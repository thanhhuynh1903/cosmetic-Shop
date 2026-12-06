import validateCheckout from "./validateCheckout";
import { getTotals } from "./zustandCartState";

const valid = {
  email: "a@b.co", firstName: "An", lastName: "Nguyen", address: "1 Le Loi",
  city: "HCM", province: "HCM", postalCode: "700000", phone: "0901 234 567",
};

test("valid form has no errors", () => {
  expect(validateCheckout(valid)).toEqual({});
});

test("flags empty and malformed fields", () => {
  const errors = validateCheckout({ ...valid, email: "bad", firstName: "  ", postalCode: "12", phone: "123" });
  expect(Object.keys(errors).sort()).toEqual(["email", "firstName", "phone", "postalCode"]);
});

test("totals add 8% tax rounded to cents", () => {
  expect(getTotals([{ price: "10.5", quantity: 2 }, { price: null, quantity: 1 }])).toEqual({
    subtotal: 21, tax: 1.68, shipping: 0, total: 22.68,
  });
});
