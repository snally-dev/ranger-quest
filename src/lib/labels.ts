import type { Feeling, Weather } from "../types";

export const feelingOptions: { value: Feeling; label: string; emoji: string }[] = [
  { value: "amazing", label: "Amazing", emoji: "🤩" },
  { value: "happy", label: "Happy", emoji: "😊" },
  { value: "proud", label: "Proud", emoji: "🥾" },
  { value: "tired", label: "Tired", emoji: "😮‍💨" },
  { value: "challenged", label: "Challenged", emoji: "💪" },
  { value: "disliked", label: "Disliked it", emoji: "🙁" },
];
export const weatherOptions: { value: Weather; label: string; emoji: string }[] = [
  { value: "sunny", label: "Sunny", emoji: "☀️" },
  { value: "cloudy", label: "Cloudy", emoji: "☁️" },
  { value: "windy", label: "Windy", emoji: "🍃" },
  { value: "rainy", label: "Rainy", emoji: "🌧️" },
  { value: "snowy", label: "Snowy", emoji: "❄️" },
  { value: "cold", label: "Cold", emoji: "🧣" },
];

export const labelFor = <T extends string>(options: { value: T; label: string }[], value?: T) =>
  options.find((option) => option.value === value)?.label ?? "";
