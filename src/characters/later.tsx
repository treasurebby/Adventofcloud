// Characters for Days 3-12. Each is a coloured sticker with a simple white line glyph.
import type { Accessory, CharacterDef, Extra } from "./CharacterBase";

const W = "var(--color-text-on-dark)";

function mk(label: string, cat: string, accessory: Accessory, personality: string, d: string, extras?: Extra[]): CharacterDef {
  return {
    label,
    color: `var(--cat-${cat})`,
    accessory,
    extras,
    personality,
    glyph: <path d={d} stroke={W} stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />,
  };
}

export const laterCharacters: Record<string, CharacterDef> = {
  // Day 3: compute
  lambda: mk("Lambda, an orange spark who only wakes up when called", "compute", "santa-hat", "Naps between jobs, then works at lightning speed.", "M-10 -12 L-4 -12 L10 12 M-2 0 L-10 12"),
  ecs: mk("ECS, an orange crate-stacker", "compute", "scarf", "Loves neat boxes and tidy shipping schedules.", "M-12 -2 h10 v10 h-10 Z M2 -2 h10 v10 h-10 Z M-5 -14 h10 v10 h-10 Z"),
  eks: mk("EKS, an orange ship's captain at the Kubernetes wheel", "compute", "santa-hat", "Speaks fluent Kubernetes and steers big fleets.", "M0 -12 V12 M-12 0 H12 M-8 -8 L8 8 M8 -8 L-8 8", ["glasses"]),
  fargate: mk("Fargate, an orange crate with no server underneath", "compute", "scarf", "Hates babysitting servers, just runs your containers.", "M-10 -10 h20 v20 h-20 Z M-6 0 h12 M0 -6 v12"),
  lightsail: mk("Lightsail, an orange little sailboat", "compute", "santa-hat", "Keeps things simple: one plan, one bundle, go.", "M-2 -14 V8 L-12 8 Z M2 -8 L12 8 H2 M-14 12 H14"),
  beanstalk: mk("Elastic Beanstalk, an orange gardener growing apps", "compute", "scarf", "Plant your code, and it handles the soil and the water.", "M0 14 V-6 M0 -2 Q-10 -4 -10 -12 Q0 -12 0 -2 M0 4 Q10 2 10 -6 Q0 -6 0 4"),

  // Day 4: databases
  rds: mk("RDS, a magenta librarian with neat tables", "database", "santa-hat", "Backs up every night and never loses a record.", "M-11 -10 Q0 -16 11 -10 V10 Q0 16 -11 10 Z M-11 -10 Q0 -4 11 -10 M-11 0 Q0 6 11 0", ["glasses"]),
  aurora: mk("Aurora, a glowing magenta database star", "database", "scarf", "Built for the cloud and very proud of her speed.", "M0 -14 L4 -4 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -4 Z"),
  dynamodb: mk("DynamoDB, a magenta key-value sprinter", "database", "santa-hat", "Answers in milliseconds, never asks you to manage a server.", "M-12 -10 h8 M0 -10 h12 M-12 0 h8 M0 0 h12 M-12 10 h8 M0 10 h12", ["goggles"]),
  elasticache: mk("ElastiCache, a quick magenta memory keeper", "database", "scarf", "Remembers the hot answers so the database can rest.", "M-12 -6 h24 v12 h-24 Z M-6 -6 v12 M0 -6 v12 M6 -6 v12 M-8 -12 L-4 -6 M8 -12 L4 -6"),
  redshift: mk("Redshift, a magenta warehouse giant", "analytics", "santa-hat", "Chews through billions of rows for the big reports.", "M-12 12 V-2 L0 -12 L12 -2 V12 Z M-5 12 V4 h10 V12"),

  // Day 5: networking
  vpc: mk("VPC, a purple fence that marks your private plot", "networking", "scarf", "Draws the boundary and decides what's inside.", "M-13 -11 h26 v22 h-26 Z M-7 -5 h14 v10 h-14 Z"),
  subnet: mk("Subnet, a purple neighbourhood planner", "networking", "santa-hat", "Splits the estate into public streets and private closes.", "M-13 -11 h26 v22 h-26 Z M0 -11 v22 M-13 0 h13"),
  sg: mk("Security Group, a purple bouncer with a guest list", "security", "scarf", "If you're not on the list, you're not coming in.", "M-10 -12 h20 v24 h-20 Z M-5 -5 h10 M-5 0 h10 M-5 5 h6", ["glasses"]),
  natgw: mk("NAT Gateway, a purple one-way door", "networking", "santa-hat", "Lets private servers go out, never lets strangers in.", "M-12 0 H10 M4 -6 L10 0 L4 6 M-12 -12 V12"),
  elb: mk("Load Balancer, a purple traffic warden", "networking", "scarf", "Shares the crowd fairly and sends nobody to a sick server.", "M-12 0 H-2 M-2 0 L10 -10 M-2 0 L10 0 M-2 0 L10 10"),
  route53: mk("Route 53, a purple signpost who knows every address", "networking", "santa-hat", "Turns names into addresses faster than you can type them.", "M0 14 V-12 M0 -10 H12 L15 -6 L12 -2 H0 M0 2 H-12 L-15 6 L-12 10 H0"),
  cloudfront: mk("CloudFront, a purple delivery van", "networking", "scarf", "Brings your content to the nearest corner shop.", "M-13 -6 h16 v14 h-16 Z M3 -2 h6 l4 5 v5 h-10 M-8 11 v1 M8 11 v1", ["backpack"]),

  // Day 6: security
  kms: mk("KMS, a red locksmith with a key ring", "security", "santa-hat", "Makes the keys, guards the keys, logs every use.", "M-8 -4 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M-2 -4 H13 M8 -4 V2 M12 -4 V1"),
  secrets: mk("Secrets Manager, a red vault keeper", "security", "scarf", "Hides passwords and changes them on schedule.", "M-11 -11 h22 v22 h-22 Z M0 0 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M0 -5 V-2"),
  waf: mk("WAF, a red gatekeeper reading every request", "security", "santa-hat", "Spots the sneaky requests and turns them away.", "M-12 -12 h24 v24 h-24 Z M-12 -4 h24 M-12 4 h24 M-4 -12 v8 M4 -4 v8 M-4 4 v8", ["glasses"]),
  shield: mk("Shield, a red knight against floods of traffic", "security", "scarf", "Stands firm when the flood comes.", "M0 -14 L12 -9 V2 Q12 10 0 14 Q-12 10 -12 2 V-9 Z M-5 0 L-1 4 L6 -4"),
  guardduty: mk("GuardDuty, a red detective with a magnifier", "security", "santa-hat", "Reads the clues in your logs and shouts when something's off.", "M-3 -3 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M3 3 L12 12", ["goggles"]),

  // Day 7: serverless and messaging
  apigw: mk("API Gateway, a purple front-desk receptionist", "serverless", "santa-hat", "Greets every request and sends it to the right office.", "M-12 -10 V10 M12 -10 V10 M-12 0 H12 M-6 -6 L0 0 L-6 6"),
  sqs: mk("SQS, a pink queue keeper with a ticket roll", "integration", "scarf", "Nobody jumps the queue, and nothing gets lost.", "M-13 -6 h6 v12 h-6 Z M-4 -6 h6 v12 h-6 Z M5 -6 h6 v12 h-6 Z"),
  sns: mk("SNS, a pink town crier with a megaphone", "integration", "santa-hat", "Says it once, and everybody subscribed hears it.", "M-12 -4 h6 L6 -12 V12 L-6 4 h-6 Z M10 -6 Q14 0 10 6"),
  eventbridge: mk("EventBridge, a pink switchboard operator", "integration", "scarf", "Hears every event and routes it by the rules.", "M-12 -8 h6 M-12 0 h6 M-12 8 h6 M-6 -8 L6 0 M-6 0 H6 M-6 8 L6 0 M6 0 H12"),
  stepfunctions: mk("Step Functions, a pink stage manager with a run sheet", "integration", "santa-hat", "Every step in order, with a plan for when one fails.", "M-6 -13 h12 v6 h-12 Z M-6 -3 h12 v6 h-12 Z M-6 7 h12 v6 h-12 Z M0 -7 v4 M0 3 v4"),

  // Day 8: watchtower
  cloudtrail: mk("CloudTrail, a pink footprint tracker", "management", "scarf", "Writes down who did what, where and when.", "M-8 -10 m-3 0 a3 4 0 1 0 6 0 a3 4 0 1 0 -6 0 M6 -2 m-3 0 a3 4 0 1 0 6 0 a3 4 0 1 0 -6 0 M-6 8 m-3 0 a3 4 0 1 0 6 0 a3 4 0 1 0 -6 0"),
  config: mk("AWS Config, a pink inspector with a clipboard", "management", "santa-hat", "Remembers how everything was set up, and flags when it drifts.", "M-10 -12 h20 v24 h-20 Z M-5 -4 l2 2 l4 -4 M-5 6 l2 2 l4 -4", ["glasses"]),
  trustedadvisor: mk("Trusted Advisor, a pink wise owl", "management", "scarf", "Walks round your account and leaves helpful notes.", "M-6 -2 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M6 -2 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M-2 6 L0 10 L2 6"),
  health: mk("Health Dashboard, a pink nurse with a clipboard", "management", "santa-hat", "Tells you when AWS itself is having a bad day.", "M-4 -12 h8 v8 h8 v8 h-8 v8 h-8 v-8 h-8 v-8 h8 Z"),

  // Day 9: automation
  cloudformation: mk("CloudFormation, a pink builder with blueprints", "management", "scarf", "Reads the plan, builds it exactly, tears it down cleanly.", "M-12 -12 h24 v24 h-24 Z M-12 -4 h24 M-4 -4 v16 M-8 -8 h4"),
  cdk: mk("CDK, a pink coder who writes blueprints in code", "devtools", "santa-hat", "Prefers TypeScript to typing YAML by hand.", "M-6 -10 L-13 0 L-6 10 M6 -10 L13 0 L6 10 M2 -12 L-2 12", ["glasses"]),
  codepipeline: mk("CodePipeline, a pink conveyor belt", "devtools", "scarf", "Moves every change from commit to live, step by step.", "M-13 4 h26 M-13 4 m0 0 a3 3 0 1 0 0 0.1 M-10 -6 h6 v6 h-6 Z M2 -6 h6 v6 h-6 Z"),
  codebuild: mk("CodeBuild, a pink mechanic with a spanner", "devtools", "santa-hat", "Compiles, tests and packages, then goes home.", "M-10 10 L4 -4 M4 -4 m-2 -2 a6 6 0 1 1 6 6 L6 2"),
  ssm: mk("Systems Manager, a pink caretaker with a master key", "management", "scarf", "Patches and checks every server without needing SSH.", "M-12 -8 h24 v16 h-24 Z M-8 -2 l4 2 l-4 2 M0 4 h6", ["goggles"]),

  // Day 10: cost and architecture
  wellarchitected: mk("Well-Architected, a pink professor with six pillars", "management", "santa-hat", "Asks hard questions so your design survives real life.", "M-12 12 h24 M-12 -10 h24 L0 -16 Z M-9 -8 v18 M-3 -8 v18 M3 -8 v18 M9 -8 v18", ["glasses"]),
  costexplorer: mk("Cost Explorer, a pink accountant with charts", "management", "scarf", "Shows exactly where every naira went.", "M-12 12 V-12 M-12 12 H12 M-8 6 L-2 -2 L3 3 L11 -8"),
  pricing: mk("Pricing Calculator, a pink abacus", "management", "santa-hat", "Estimates the bill before you build anything.", "M-11 -12 h22 v24 h-22 Z M-7 -8 h14 v5 h-14 Z M-6 3 h1 M0 3 h1 M6 3 h1 M-6 8 h1 M0 8 h1 M6 8 h1"),
  purchase: mk("Savings Plans, a pink shopper with a loyalty card", "management", "scarf", "Commits early, saves later, never pays full price twice.", "M-12 -8 h24 v16 h-24 Z M-12 -3 h24 M-8 4 h6"),
  autoscaling: mk("Auto Scaling, an orange crowd counter", "compute", "santa-hat", "Adds servers when it's busy, removes them when it's quiet.", "M-12 8 h6 v4 h-6 Z M-3 2 h6 v10 h-6 Z M6 -6 h6 v18 h-6 Z M-10 -4 L-2 -10 L2 -8 L8 -12"),
  organizations: mk("Organizations, a pink family tree", "management", "scarf", "Keeps every account in the family under one roof.", "M0 -12 V-2 M-10 -2 H10 M-10 -2 V4 M10 -2 V4 M0 -2 V4 M-13 4 h6 v6 h-6 Z M-3 4 h6 v6 h-6 Z M7 4 h6 v6 h-6 Z"),

  // Day 11: data and AI
  athena: mk("Athena, a teal scholar who reads files with SQL", "analytics", "santa-hat", "Asks questions straight to your files in S3.", "M-12 -10 h10 v20 h-10 Z M2 -10 h10 v20 h-10 Z M-2 -10 v20", ["glasses"]),
  glue: mk("Glue, a teal tidy-up crew", "analytics", "scarf", "Finds your data, labels it and cleans it up.", "M-4 -12 h8 v8 l6 6 v10 h-20 v-10 l6 -6 Z"),
  kinesis: mk("Kinesis, a teal river of live data", "analytics", "santa-hat", "Never stops flowing, never waits for tomorrow.", "M-13 -6 Q-6 -12 0 -6 T13 -6 M-13 2 Q-6 -4 0 2 T13 2 M-13 10 Q-6 4 0 10 T13 10"),
  quicksight: mk("QuickSight, a teal storyteller with dashboards", "analytics", "scarf", "Turns rows of numbers into pictures people understand.", "M-12 -10 h24 v20 h-24 Z M-8 6 V2 M-3 6 V-2 M2 6 V0 M7 6 V-5"),
  sagemaker: mk("SageMaker, a teal trainer for machine-learning models", "aiml", "santa-hat", "Trains, tunes and serves your own models.", "M0 -12 L11 -6 V6 L0 12 L-11 6 V-6 Z M0 -12 V12 M-11 -6 L11 6 M11 -6 L-11 6", ["goggles"]),
  bedrock: mk("Bedrock, a teal foundation stone with big ideas", "aiml", "scarf", "Lends you powerful foundation models through one API.", "M-13 10 h26 M-10 10 V0 h20 V10 M-6 0 V-8 h12 V0 M-2 -8 V-13 h4 V-8"),
  rekognition: mk("Rekognition, a teal eye that understands pictures", "aiml", "santa-hat", "Spots faces, objects and text in images and video.", "M-13 0 Q0 -12 13 0 Q0 12 -13 0 Z M0 0 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0"),
  comprehend: mk("Comprehend, a teal reader of feelings", "aiml", "scarf", "Reads text and tells you if people are happy or cross.", "M-12 -10 h24 v16 h-14 l-6 6 v-6 h-4 Z M-6 -3 h12 M-6 1 h8"),
};
