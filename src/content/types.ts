// Data contracts for room content (brief sections 6-8).

interface PuzzleBase {
  id: string;
  prompt: string;
  points: number;
  hint?: string;
  /** Why the right answer is right and why each wrong option is wrong. */
  explanation: string;
}

export interface Option { id: string; text: string }

export interface ScenarioPuzzle extends PuzzleBase { type: "scenario"; options: Option[]; answerId: string }
export interface MatchPuzzle extends PuzzleBase { type: "match"; pairs: { id: string; service: string; scenario: string }[] }
export interface DiagramNode { id: string; label: string; x: number; y: number }
export interface SpotMistakePuzzle extends PuzzleBase {
  type: "spot-mistake";
  /** The diagram is drawn from these nodes and links; every node is a tappable hotspot. */
  hotspots: DiagramNode[];
  links: [string, string][];
  wrongHotspotId: string;
}
export interface OrderPuzzle extends PuzzleBase { type: "order"; steps: string[] }
export interface SnippetPuzzle extends PuzzleBase {
  type: "snippet";
  template: string;
  blanks: { id: string; accepted: string[] }[];
}
export type PartPuzzle = ScenarioPuzzle | MatchPuzzle | SpotMistakePuzzle | OrderPuzzle | SnippetPuzzle;
export interface BossPuzzle extends PuzzleBase { type: "boss"; parts: PartPuzzle[] }
export type Puzzle = PartPuzzle | BossPuzzle;

export interface Service {
  id: string;
  name: string;
  /** Key in the character registry. */
  character: string;
  job: string;
  useWhen: string;
  avoidWhen: string;
  example: string;
  info: string;
}

export interface Showdown {
  intro: string;
  factors: string[];
  rows: { serviceId: string; values: string[] }[];
  scene: { title: string; setting: string; lines: { serviceId: string; text: string }[]; verdict: string };
}

export interface LabVerifyItem {
  id: string;
  label: string;
  help: string;
  /** Regex source. Checks format only: answers are visible in client code. */
  pattern: string;
  example: string;
}

export interface Lab {
  outcome: string;
  title: string;
  intro: string;
  safety: string;
  steps: { text: string; expect: string }[];
  cleanup: string[];
  verify: LabVerifyItem[];
  trackB: {
    intro: string;
    exhibitTitle: string;
    exhibit: string;
    questions: { id: string; prompt: string; options: Option[]; answerId: string; explanation: string }[];
  };
}

export interface DayContent {
  day: number;
  story: { title: string; paragraphs: string[]; cloudy: string[] };
  services: Service[];
  showdown: Showdown;
  puzzles: Puzzle[];
  lab: Lab;
  glossary: { term: string; text: string }[];
}
