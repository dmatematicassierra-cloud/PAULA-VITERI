export interface ClassDistributionItem {
  activity: string;
  durationMin: number;
  description: string;
}

export interface ClassConcept {
  concept: string;
  explanation: string;
  example: string;
}

export interface DetailedSection {
  heading: string;
  content: string;
  highlightText?: string;
}

export interface PracticalActivity {
  name: string;
  instructions: string[];
  materials: string[];
  estimatedTimeMin: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface HomeworkChallenge {
  title: string;
  description: string;
  deliverable: string;
}

export interface LessonSlide {
  slideTitle: string;
  bulletPoints: string[];
}

export interface GeneratedClass {
  id: string; // Unique client-side or server-side ID
  title: string;
  theme: string;
  level: string;
  durationMin: number;
  focus: string;
  createdAt: string;
  hook: string;
  durationDistribution: ClassDistributionItem[];
  concepts: ClassConcept[];
  detailedSections: DetailedSection[];
  practicalActivity: PracticalActivity;
  quiz: QuizQuestion[];
  homeworkChallenge: HomeworkChallenge;
  slides: LessonSlide[];
}
