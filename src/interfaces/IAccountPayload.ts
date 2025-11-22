interface IAccountPayload {
  id: string;
  email: string;
  accountType: "user" | "pharmacy";
  username?: string;
  pharmacyName?: string;
}