export const business = {
  name: "Top Level Tutoring",
  founder: "Arie Keuning",
  founderRole: "Founder and Lead Tutor",
  serviceAreas: ["Greater Sacramento", "Folsom", "El Dorado Hills"],
  hourlyRate: 50,
  formats: ["Either / No preference", "In-person", "Online"],
};

export const RATE = `$${business.hourlyRate} per hour`;
export const localArea = `${business.serviceAreas[0]}, including ${business.serviceAreas.slice(1).join(" and ")}`;

export const levels = [
  {
    label: "Elementary School (K–5)",
    guardian: true,
    subjects: ["Counting, addition and subtraction", "Multiplication, fractions and basic science"],
    example: "Adding numbers, times tables or plants",
    master: "What would be fun to practice together?",
    test: "What will the next class quiz cover?",
    study: "Which homework needs a little extra practice?",
    detail: "For example, adding two-digit numbers or comparing fractions",
  },
  {
    label: "Middle School (6–8)",
    guardian: true,
    subjects: ["Ratios, percentages and pre-algebra", "Life and earth science"],
    example: "Ratios, equations or ecosystems",
    master: "Which class or homework topic needs more practice?",
    test: "What topic is on the next quiz or unit test?",
    study: "Which classes are hardest to keep organized?",
    detail: "For example, solving equations or reviewing the water cycle",
  },
  {
    label: "High School (9–12)",
    subjects: ["Algebra I & II, Advanced Algebra II", "Geometry, trigonometry and pre-calculus",
      "AP Calculus AB/BC, AP Chemistry, AP Biology and AP Physics 1/2 & C"],
    example: "Algebra II, biology or AP Chemistry",
    master: "Which course or skill needs extra attention?",
    test: "Which class test, final or AP exam is coming up?",
    study: "Which classes need a better study routine?",
    detail: "For example, factoring quadratics or balancing chemical equations",
  },
  {
    label: "College / University",
    subjects: ["Calculus I/II, general chemistry I/II", "Biology, general physics, physical earth science and geology"],
    example: "Calculus I, general chemistry or physics",
    master: "Which course or problem set should we work through?",
    test: "Which course and midterm or final should we prepare for?",
    study: "Which courses need a more effective study plan?",
    detail: "For example, integration techniques or thermodynamics",
  },
];
