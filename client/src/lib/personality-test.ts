// This is a simplified representation of the 16 personalities test (Myers-Briggs Type Indicator).
// Each question is designed to measure one of the four dichotomies:
// 1. Introversion (I) vs. Extraversion (E)
// 2. Intuition (N) vs. Sensing (S)
// 3. Thinking (T) vs. Feeling (F)
// 4. Judging (J) vs. Perceiving (P)

export const questions = [
  {
    text: "After a social event, you feel:",
    options: [
      { text: "Energized", value: "E" },
      { text: "Drained", value: "I" },
    ],
  },
  {
    text: "You are more interested in:",
    options: [
      { text: "Facts and details", value: "S" },
      { text: "Ideas and concepts", value: "N" },
    ],
  },
  {
    text: "When making decisions, you prioritize:",
    options: [
      { text: "Logic and reason", value: "T" },
      { text: "People's feelings and harmony", value: "F" },
    ],
  },
  {
    text: "You prefer your life to be:",
    options: [
      { text: "Planned and organized", value: "J" },
      { text: "Spontaneous and flexible", value: "P" },
    ],
  },
  {
    text: "At a party, you are more likely to:",
    options: [
      { text: "Initiate conversations with new people", value: "E" },
      { text: "Talk to a few people you already know", value: "I" },
    ],
  },
  {
    text: "You are more drawn to:",
    options: [
      { text: "Practical and realistic ideas", value: "S" },
      { text: "Imaginative and theoretical possibilities", value: "N" },
    ],
  },
  {
    text: "You are more likely to be described as:",
    options: [
      { text: "Objective and critical", value: "T" },
      { text: "Warm and empathetic", value: "F" },
    ],
  },
  {
    text: "When working on a project, you prefer to:",
    options: [
      { text: "Have clear deadlines and a detailed plan", value: "J" },
      { text: "Keep your options open and adapt as you go", value: "P" },
    ],
  },
];

export const personalityTypes = {
    ISTJ: { type: "The Inspector", description: "Practical and fact-minded individuals, whose reliability cannot be doubted." },
    ISFJ: { type: "The Protector", description: "Very dedicated and warm protectors, always ready to defend their loved ones." },
    INFJ: { type: "The Advocate", description: "Quiet and mystical, yet very inspiring and tireless idealists." },
    INTJ: { type: "The Architect", description: "Imaginative and strategic thinkers, with a plan for everything." },
    ISTP: { type: "The Crafter", description: "Bold and practical experimenters, masters of all kinds of tools." },
    ISFP: { type: "The Artist", description: "Flexible and charming artists, always ready to explore and experience something new." },
    INFP: { type: "The Mediator", description: "Poetic, kind and altruistic people, always eager to help a good cause." },
    INTP: { type: "The Thinker", description: "Innovative inventors with an unquenchable thirst for knowledge." },
    ESTP: { type: "The Persuader", description: "Smart, energetic and very perceptive people, who truly enjoy living on the edge." },
    ESFP: { type: "The Entertainer", description: "Spontaneous, energetic and enthusiastic people – life is never boring around them." },
    ENFP: { type: "The Champion", description: "Enthusiastic, creative and sociable free spirits, who can always find a reason to smile." },
    ENTP: { type: "The Debater", description: "Smart and curious thinkers who cannot resist an intellectual challenge." },
    ESTJ: { type: "The Director", description: "Excellent administrators, unsurpassed at managing things – or people." },
    ESFJ: { type: "The Caregiver", description: "Extraordinarily caring, social and popular people, always eager to help." },
    ENFJ: { type: "The Protagonist", description: "Charismatic and inspiring leaders, able to mesmerize their listeners." },
    ENTJ: { type: "The Commander", description: "Bold, imaginative and strong-willed leaders, always finding a way – or making one." },
};

export function calculatePersonality(answers: string[]) {
  const counts: Record<string, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
  answers.forEach((answer) => {
    if (answer in counts) {
      counts[answer]++;
    }
  });

  const personality = [
    counts.E > counts.I ? "E" : "I",
    counts.S > counts.N ? "S" : "N",
    counts.T > counts.F ? "T" : "F",
    counts.J > counts.P ? "J" : "P",
  ].join("");

  return personalityTypes[personality as keyof typeof personalityTypes];
}
