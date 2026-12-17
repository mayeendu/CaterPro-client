export interface SuggestedPackage {
  _id: string;
  name: string;
  image: string | null;
  category: string | null;
  caterer: string;
  pricePerPerson: number;
  minGuests: number;
  guests: number | null;
  totalForGuests: number | null;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  packages?: SuggestedPackage[];
}
