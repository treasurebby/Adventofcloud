import type { DayContent } from "./types";

export const day9: DayContent = {
  day: 9,
  story: {
    title: "The Elf Who Clicked Everything by Hand",
    paragraphs: [
      "Only one elf, Ebuka, knows how the toy app's servers were set up, because he clicked through the console for three days to build them. He's going on his New Year leave tomorrow, the test environment looks nothing like production, and every release means copying files by hand at midnight.",
      "Your mission: write the infrastructure down as code, build and test every change automatically, and manage the servers without logging in to each one.",
      "Then we open the bill, and Mrs Claus isn't happy.",
    ],
    cloudy: [
      "Welcome to the Automation Elves! If you did it twice by hand, it's time to automate it.",
      "Infrastructure as code means your whole setup lives in a file you can review, copy and roll back.",
      "In the lab you'll deploy a CloudFormation stack that creates a bucket, then delete the whole stack in one go.",
    ],
  },
  services: [
    {
      id: "cloudformation",
      name: "AWS CloudFormation",
      character: "cloudformation",
      job: "Creates and updates AWS resources from a template file (YAML or JSON), as one unit called a stack.",
      useWhen: "You want repeatable environments, reviewed changes and clean deletion of everything you created together.",
      avoidWhen: "Don't change stack resources by hand in the console afterwards. The template and reality will drift apart.",
      example: "A bank builds identical test and production environments from the same template, with only the parameters changed.",
      info: "A template lists Resources, and can have Parameters (inputs) and Outputs (values to share). Change sets preview what an update will do. Deleting a stack deletes the resources it created (with some exceptions you choose to keep).",
    },
    {
      id: "cdk",
      name: "AWS CDK",
      character: "cdk",
      job: "Lets you define infrastructure in a programming language like TypeScript or Python, then turns it into CloudFormation.",
      useWhen: "Your team prefers code with loops, functions and reusable components to long YAML files.",
      avoidWhen: "Don't pick it if nobody on the team writes code. Plain templates may be easier to review.",
      example: "A start-up writes its VPC, database and Lambda functions in TypeScript with the CDK, and reuses one 'web service' component for every app.",
      info: "CDK 'synthesizes' your code into a CloudFormation template, then deploys it as a stack. Constructs are reusable building blocks.",
    },
    {
      id: "codepipeline",
      name: "AWS CodePipeline",
      character: "codepipeline",
      job: "Automates the release steps from source to build to test to deploy, every time code changes.",
      useWhen: "You want every commit to go through the same checks and reach production without manual copying.",
      avoidWhen: "Don't keep midnight manual deployments once you have more than one person shipping code.",
      example: "When a developer merges to the main branch, a pipeline builds the app, runs tests and deploys to staging, then waits for approval before production.",
      info: "A pipeline is made of stages (Source, Build, Test, Deploy) and actions. It integrates with CodeBuild, CloudFormation, Elastic Beanstalk, ECS, Lambda and third-party tools like GitHub.",
    },
    {
      id: "codebuild",
      name: "AWS CodeBuild",
      character: "codebuild",
      job: "A managed build service that compiles code, runs tests and produces packages, with no build server to look after.",
      useWhen: "You need builds and tests run automatically in a clean environment.",
      avoidWhen: "Don't run builds on a developer's laptop and ship whatever comes out.",
      example: "Each pull request runs the unit tests in CodeBuild, and the result shows next to the code change.",
      info: "Build steps are written in a buildspec.yml file. You pay for build minutes. Check the CodeBuild pricing page.",
    },
    {
      id: "ssm",
      name: "AWS Systems Manager",
      character: "ssm",
      job: "Manages your servers at scale: patching, running commands, storing parameters and opening shells without SSH.",
      useWhen: "You want to patch many instances, run a command everywhere at once, or connect without opening port 22.",
      avoidWhen: "Don't open SSH to the world just so admins can log in. Use Session Manager.",
      example: "A telecom patches 200 Linux servers every Sunday with Patch Manager and connects through Session Manager, so no SSH port is open.",
      info: "Session Manager gives browser or CLI shell access, logged and controlled by IAM. Run Command runs scripts on many instances. Parameter Store holds configuration values and secrets.",
    },
  ],
  showdown: {
    intro: "Automation tools replace clicking with code and pipelines. Each automates a different part of the job.",
    factors: ["What it automates", "You write", "Removes the pain of"],
    rows: [
      { serviceId: "cloudformation", values: ["Creating and changing infrastructure", "YAML or JSON templates", "Hand-built, unrepeatable setups"] },
      { serviceId: "cdk", values: ["Infrastructure, written as real code", "TypeScript, Python and more", "Huge copy-pasted templates"] },
      { serviceId: "codepipeline", values: ["Release flow from commit to live", "Pipeline stages", "Midnight manual deployments"] },
      { serviceId: "codebuild", values: ["Builds and tests", "A buildspec file", "'It works on my laptop'"] },
      { serviceId: "ssm", values: ["Server operations", "Commands and patch rules", "Logging in to servers one by one"] },
    ],
    scene: {
      title: "Handover Day: Ebuka Goes on Leave",
      setting: "Ebuka must hand over everything he built by hand, and the elves are nervous.",
      lines: [
        { serviceId: "cloudformation", text: "Write it all in my template, and anyone can rebuild it exactly, even after you're gone." },
        { serviceId: "codepipeline", text: "Then every change goes through me: build, test, approve, deploy. No midnight copying." },
        { serviceId: "codebuild", text: "I'll run the tests in a clean room each time, so nothing broken slips through." },
        { serviceId: "ssm", text: "And I'll patch every server on Sunday without anyone typing a password." },
      ],
      verdict: "Verdict: infrastructure as code plus a pipeline means the knowledge lives in the repository, not in one elf's head.",
    },
  },
  puzzles: [
    {
      id: "d9-iac",
      type: "scenario",
      points: 10,
      prompt: "A fintech needs test, staging and production environments that are identical except for size. What's the best approach?",
      options: [
        { id: "a", text: "Define the infrastructure once in a CloudFormation template, with parameters for size." },
        { id: "b", text: "Build each environment by clicking through the console, following a checklist." },
        { id: "c", text: "Copy screenshots of production's settings." },
        { id: "d", text: "Build production only, and test in production." },
      ],
      answerId: "a",
      hint: "You want one source of truth that can be repeated.",
      explanation: "A template with parameters creates the same setup every time, with only the chosen differences. Manual clicking drifts over time, even with a checklist. Screenshots go stale. Testing in production risks real customers.",
    },
    {
      id: "d9-ssh",
      type: "scenario",
      points: 10,
      prompt: "Admins need shell access to private EC2 servers, but security says no SSH port may be open. What fits best?",
      options: [
        { id: "a", text: "Systems Manager Session Manager." },
        { id: "b", text: "Open port 22 to 0.0.0.0/0 for one hour a day." },
        { id: "c", text: "Give every server a public IP." },
        { id: "d", text: "Email the root password to each admin." },
      ],
      answerId: "a",
      hint: "One option connects through AWS without an inbound port.",
      explanation: "Session Manager opens a shell through the Systems Manager agent, controlled and logged by IAM, with no inbound port. Opening 22 even briefly exposes the servers. Public IPs widen the attack surface. Sharing root passwords breaks every rule from Day 1.",
    },
    {
      id: "d9-match",
      type: "match",
      points: 12,
      prompt: "Match each automation tool to the job it fits best.",
      pairs: [
        { id: "cdk", service: "AWS CDK", scenario: "Write the VPC and Lambda functions in TypeScript, reusing one component for every app." },
        { id: "build", service: "AWS CodeBuild", scenario: "Run the unit tests on every pull request in a clean environment." },
        { id: "pipe", service: "AWS CodePipeline", scenario: "On each merge: build, test, deploy to staging, wait for approval, then deploy to production." },
        { id: "patch", service: "AWS Systems Manager", scenario: "Patch 200 servers every Sunday without logging in to any of them." },
      ],
      hint: "Code for infrastructure, a build room, the full release flow, and a caretaker for servers.",
      explanation: "The CDK defines infrastructure in programming languages. CodeBuild runs builds and tests. CodePipeline coordinates the whole release. Systems Manager patches and manages servers at scale.",
    },
    {
      id: "d9-spot",
      type: "spot-mistake",
      points: 10,
      prompt: "Here is the elves' new release process. One step brings back the old pain. Tap it.",
      hotspots: [
        { id: "git", label: "Code in Git", x: 70, y: 60 },
        { id: "build", label: "CodeBuild tests", x: 230, y: 60 },
        { id: "cfn", label: "CloudFormation deploy", x: 400, y: 60 },
        { id: "manual", label: "Hotfix in console by hand", x: 400, y: 200 },
        { id: "approve", label: "Approval step", x: 230, y: 200 },
        { id: "ssm", label: "Patching via SSM", x: 70, y: 200 },
      ],
      links: [["git", "build"], ["build", "approve"], ["approve", "cfn"], ["manual", "cfn"], ["ssm", "git"]],
      wrongHotspotId: "manual",
      hint: "What happens to the template when someone changes a stack's resources by clicking?",
      explanation: "Hand edits to resources a stack manages cause drift: the template no longer matches reality, and the next deployment may undo or clash with the change. Fixes should go through the template and the pipeline. Git, automated tests, an approval step, CloudFormation deploys and SSM patching are all good.",
    },
    {
      id: "d9-order",
      type: "order",
      points: 10,
      prompt: "A developer fixes a bug. Put the automated release in order.",
      steps: [
        "The developer merges the fix to the main branch.",
        "CodePipeline notices the change and starts.",
        "CodeBuild builds the app and runs the tests.",
        "The pipeline deploys to staging and waits for a manual approval.",
        "After approval, the pipeline deploys to production.",
      ],
      hint: "Code change, then pipeline, then build, then staging, then live.",
      explanation: "The merge triggers the pipeline. It builds and tests first, so broken code stops early. Staging plus approval catches anything tests missed, and only then does production change.",
    },
    {
      id: "d9-snippet",
      type: "snippet",
      points: 10,
      prompt: "Complete this CloudFormation template so it creates one S3 bucket.",
      template: `AWSTemplateFormatVersion: "2010-09-09"
{{section}}:
  GiftBucket:
    Type: AWS::{{service}}::Bucket`,
      blanks: [
        { id: "section", accepted: ["Resources"] },
        { id: "service", accepted: ["S3"] },
      ],
      hint: "The only required section lists what to create. Resource types look like AWS::Service::Thing.",
      explanation: "Resources is the required section that lists what the stack creates. AWS::S3::Bucket is the resource type for an S3 bucket. Parameters and Outputs are optional sections for inputs and returned values.",
    },
    {
      id: "d9-drift",
      type: "scenario",
      points: 10,
      prompt: "Someone changed a security group by hand, and it no longer matches the CloudFormation template. What's the best way to spot and fix this?",
      options: [
        { id: "a", text: "Run drift detection on the stack, then put the intended change into the template and redeploy." },
        { id: "b", text: "Delete the template and keep clicking from now on." },
        { id: "c", text: "Ignore it. CloudFormation fixes drift by itself every night." },
        { id: "d", text: "Create a second stack with the same resources." },
      ],
      answerId: "a",
      hint: "CloudFormation has a feature named after this exact problem.",
      explanation: "Drift detection compares the stack's resources with the template and shows what changed. Then you decide on the correct state and put it in the template. Abandoning templates loses repeatability. CloudFormation doesn't auto-fix drift. A second stack can't manage the same resources.",
    },
    {
      id: "d9-boss",
      type: "boss",
      points: 20,
      prompt: "MINI BOSS: Ebuka's last day. Only he knows how to build the environment, and releases are copied by hand at midnight. Fix both before he leaves.",
      hint: "One fix captures the environment. The other automates the release.",
      explanation: "Write the environment as CloudFormation (or CDK) so anyone can rebuild it from code. Then add a CodePipeline that builds, tests and deploys every change, so releases don't depend on one person at midnight. A long Word document or a video tour helps a little, but it isn't repeatable and quickly goes out of date.",
      parts: [
        {
          id: "d9-boss-a",
          type: "scenario",
          points: 0,
          prompt: "How do you capture the environment so anyone can rebuild it?",
          options: [
            { id: "a", text: "Define it as a CloudFormation template (or CDK app) stored in Git." },
            { id: "b", text: "Ask Ebuka to write a long Word document." },
            { id: "c", text: "Record a video of him clicking." },
            { id: "d", text: "Never change anything again." },
          ],
          answerId: "a",
          explanation: "Infrastructure as code is repeatable.",
        },
        {
          id: "d9-boss-b",
          type: "scenario",
          points: 0,
          prompt: "How do you replace the midnight manual release?",
          options: [
            { id: "a", text: "A CodePipeline that builds, tests and deploys on each merge." },
            { id: "b", text: "Hire a second elf to copy files at midnight." },
            { id: "c", text: "Deploy straight from a laptop." },
            { id: "d", text: "Release once a year." },
          ],
          answerId: "a",
          explanation: "Automated pipelines replace manual releases.",
        },
      ],
    },
  ],
  lab: {
    outcome: "A CloudFormation stack",
    title: "Lab: One template, one stack, one clean delete",
    intro: "You'll deploy a CloudFormation stack that creates an S3 bucket, read its outputs, then delete the stack and watch the bucket go too.",
    safety: "An empty bucket created by a stack doesn't start any servers, but you are responsible for your account. Check the S3 and CloudFormation pricing pages on aws.amazon.com, and delete the stack at the end.",
    steps: [
      { text: "On your computer, create a file named santa-stack.yaml containing: AWSTemplateFormatVersion \"2010-09-09\", a Resources section with GiftBucket of Type AWS::S3::Bucket, and an Outputs section returning BucketName with !Ref GiftBucket.", expect: "A small YAML file." },
      { text: "Sign in as your admin identity, open CloudFormation and choose Create stack, With new resources. Upload santa-stack.yaml.", expect: "The template is accepted." },
      { text: "Name the stack santa-stack, keep the default options, and submit.", expect: "Stack status CREATE_IN_PROGRESS." },
      { text: "Wait until the status is CREATE_COMPLETE. Open the Outputs tab and copy BucketName.", expect: "A generated name starting with santa-stack-giftbucket-." },
      { text: "Open the Stack info tab and copy the Stack ID.", expect: "arn:aws:cloudformation:<region>:<account>:stack/santa-stack/..." },
      { text: "Open S3 and confirm the bucket exists. Then go back to CloudFormation and delete the stack.", expect: "Status DELETE_IN_PROGRESS, then the stack disappears." },
    ],
    cleanup: [
      "Confirm santa-stack is gone (or shows DELETE_COMPLETE when you filter by Deleted).",
      "Confirm the santa-stack-giftbucket bucket no longer appears in S3.",
    ],
    verify: [
      { id: "stack", label: "The Stack ID", help: "From the Stack info tab.", pattern: "^arn:aws:cloudformation:[a-z]{2}(-[a-z]+)+-\\d:\\d{12}:stack/santa-stack/[0-9a-f-]{36}$", example: "arn:aws:cloudformation:af-south-1:123456789012:stack/santa-stack/1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d" },
      { id: "bucket", label: "The BucketName output", help: "From the Outputs tab.", pattern: "^santa-stack-giftbucket-[a-z0-9]+$", example: "santa-stack-giftbucket-1a2b3c4d5e6f" },
      { id: "status", label: "The status you saw before deleting", help: "In capitals, with an underscore.", pattern: "^CREATE_COMPLETE$", example: "CREATE_COMPLETE" },
    ],
    trackB: {
      intro: "No account today? Here's a template and a stack's event log from the workshop. Investigate.",
      exhibitTitle: "Template and stack events",
      exhibit: `toyshop.yaml
AWSTemplateFormatVersion: "2010-09-09"
Parameters:
  EnvName: { Type: String, AllowedValues: [test, prod] }
Resources:
  OrdersTable:
    Type: AWS::DynamoDB::Table
    Properties:
      TableName: !Sub orders-\${EnvName}
      BillingMode: PAY_PER_REQUEST
      AttributeDefinitions: [{ AttributeName: OrderId, AttributeType: S }]
      KeySchema: [{ AttributeName: OrderId, KeyType: HASH }]

Stack events (toyshop-prod)
14:02  toyshop-prod   UPDATE_ROLLBACK_COMPLETE
14:01  OrdersTable    UPDATE_FAILED  "orders-prod already exists in stack toyshop-prod-old"
14:00  toyshop-prod   UPDATE_IN_PROGRESS`,
      questions: [
        {
          id: "param",
          prompt: "What does the EnvName parameter let the elves do?",
          options: [
            { id: "a", text: "Deploy the same template as test or prod, with different table names." },
            { id: "b", text: "Choose the AWS Region." },
            { id: "c", text: "Pick the programming language." },
          ],
          answerId: "a",
          explanation: "TableName uses !Sub orders-${EnvName}, so test and prod get different tables from one template.",
        },
        {
          id: "fail",
          prompt: "Why did the update fail?",
          options: [
            { id: "a", text: "A table named orders-prod already exists, owned by another stack." },
            { id: "b", text: "DynamoDB isn't available in CloudFormation." },
            { id: "c", text: "The template has no Resources section." },
          ],
          answerId: "a",
          explanation: "The event says orders-prod already exists in stack toyshop-prod-old. Two stacks can't own the same named table.",
        },
        {
          id: "rollback",
          prompt: "What does UPDATE_ROLLBACK_COMPLETE mean for production?",
          options: [
            { id: "a", text: "The failed update was undone, and the stack is back to its last working state." },
            { id: "b", text: "Production has been deleted." },
            { id: "c", text: "The update succeeded." },
          ],
          answerId: "a",
          explanation: "CloudFormation rolls back failed updates automatically, so production isn't left half-changed.",
        },
      ],
    },
  },
  glossary: [
    { term: "Infrastructure as code", text: "Defining servers, networks and databases in files you can review and reuse." },
    { term: "Template", text: "A CloudFormation file describing the resources to create." },
    { term: "Stack", text: "All the resources created from one template, managed as one unit." },
    { term: "Drift", text: "When real resources no longer match the template, usually after hand edits." },
    { term: "CI/CD", text: "Continuous integration and delivery: building, testing and releasing automatically." },
    { term: "Rollback", text: "Undoing a failed change to return to the last working state." },
  ],
};
