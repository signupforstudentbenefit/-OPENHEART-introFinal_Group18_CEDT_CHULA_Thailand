// Stub classifier for prototype. Swap with real LLM later.
const EMOTIONS = ["Happy", "Sad", "Angry", "Worried", "Excited", "Calm"];

export async function classifyEmotion(text) {
  const t = (text || "").toLowerCase();
  let label = "Calm";
  if (/\b(happy|great|fun|joy|glad|awesome|delighted)\b/.test(t)) label = "Happy";
  else if (/\b(sad|down|blue|depressed|upset)\b/.test(t)) label = "Sad";
  else if (/\b(angry|mad|furious|irritated|annoyed)\b/.test(t)) label = "Angry";
  else if (/\b(worry|worried|anxious|scared|nervous|concerned)\b/.test(t)) label = "Worried";
  else if (/\b(excited|pumped|thrilled|hyped|ecstatic)\b/.test(t)) label = "Excited";

  // predictable demo: Calm triggers clarification more often
  const confidence = label === "Calm" ? 65 : 78; // threshold is 70 on FE
  return { label, confidence };
}

// TODO replace with real llm 