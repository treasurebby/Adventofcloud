import type { DayContent } from "./types";

export const day7: DayContent = {
  day: 7,
  story: {
    title: "When One Elf Was Sick, the Whole Line Stopped",
    paragraphs: [
      "The Christmas gifts went out, but only just. In the workshop, the order system calls the wrapping system, which calls the delivery system, all in one long chain. When the wrapping elves had a slow day, orders failed, emails didn't go out, and nobody knew which step broke.",
      "Your mission: break the chain into small serverless pieces that talk through queues, notifications and events, so one slow part doesn't stop everything.",
      "Keep your eyes open after this one, because a database is about to go missing.",
    ],
    cloudy: [
      "Welcome to the Serverless Workshop! Today we stop making systems hold hands so tightly.",
      "Queues let work wait safely. Notifications shout to many listeners. Events trigger the right helper automatically.",
      "In the lab you'll write a tiny Lambda function, test it, and read its logs.",
    ],
  },
  services: [
    {
      id: "lambda-fn",
      name: "AWS Lambda (functions)",
      character: "lambda",
      job: "Runs small pieces of code in response to events, scaling automatically, with no servers to manage.",
      useWhen: "You need glue code that reacts to uploads, queue messages, API calls or schedules.",
      avoidWhen: "Don't cram a whole long-running application into one giant function.",
      example: "Each new order message triggers a Lambda function that sends an SMS receipt.",
      info: "A function has a handler (the entry point), a runtime, memory size, timeout, and an IAM execution role that sets what it may touch. Logs go to CloudWatch Logs automatically.",
    },
    {
      id: "apigw",
      name: "Amazon API Gateway",
      character: "apigw",
      job: "Creates, secures and publishes HTTP APIs that front Lambda functions or other back ends.",
      useWhen: "Mobile apps or websites need a URL to call your serverless code, with authentication and rate limiting.",
      avoidWhen: "Don't expose Lambda functions to the internet with no throttling or auth just to save a step.",
      example: "A ride-hailing app's 'request a ride' button calls an API Gateway endpoint, which triggers a Lambda function.",
      info: "API Gateway offers HTTP APIs, REST APIs and WebSocket APIs. It can check tokens, throttle requests and cache responses.",
    },
    {
      id: "sqs",
      name: "Amazon SQS",
      character: "sqs",
      job: "A message queue: senders drop messages in, workers take them out when they're ready.",
      useWhen: "You want to decouple parts of a system, absorb spikes, and make sure no work is lost if a worker is slow or down.",
      avoidWhen: "Don't use a queue when many different systems all need their own copy of each message. That's SNS or EventBridge.",
      example: "During a flash sale, orders pile up in an SQS queue and the payment workers process them at a steady pace.",
      info: "Standard queues give very high throughput with at-least-once delivery. FIFO queues keep strict order. Messages that keep failing can move to a dead-letter queue for inspection.",
    },
    {
      id: "sns",
      name: "Amazon SNS",
      character: "sns",
      job: "Publish once, deliver to many subscribers: email, SMS, Lambda, SQS queues and more.",
      useWhen: "One event must reach several listeners at once, or you need to send alerts by email or SMS.",
      avoidWhen: "Don't use it alone when a message must wait safely for a slow worker. Pair it with SQS.",
      example: "A 'payment received' message goes to SNS, which copies it to the receipts queue, the analytics queue and the finance team's email.",
      info: "The pattern of SNS sending to several SQS queues is called fan-out. Subscribers can filter messages so they only get the ones they care about.",
    },
    {
      id: "eventbridge",
      name: "Amazon EventBridge",
      character: "eventbridge",
      job: "An event bus that routes events from AWS services, your apps and partner SaaS to targets by rules. It also runs schedules.",
      useWhen: "You want rule-based routing (if an event looks like this, send it there) or a scheduled job such as every night at midnight.",
      avoidWhen: "Don't build your own polling loop to check every minute whether something happened.",
      example: "When an EC2 instance stops, EventBridge triggers a Lambda function that posts in the ops chat.",
      info: "Rules match event patterns and send to targets such as Lambda, SQS or Step Functions. EventBridge Scheduler runs one-time or recurring schedules.",
    },
    {
      id: "stepfunctions",
      name: "AWS Step Functions",
      character: "stepfunctions",
      job: "Coordinates several steps into a visual workflow, with retries, waits, branches and error handling.",
      useWhen: "A process has several steps in order, such as 'charge card, then wrap, then ship', and you need to see where it failed.",
      avoidWhen: "Don't chain Lambda functions by having each one call the next directly. Failures get hard to trace.",
      example: "A loan application flows through Step Functions: check identity, score credit, wait for human approval, then pay out.",
      info: "Workflows are state machines written in Amazon States Language (JSON). Each run's history shows which step succeeded or failed.",
    },
  ],
  showdown: {
    intro: "Serverless and messaging services move work between pieces. The question is how many listeners, and whether work must wait.",
    factors: ["Pattern", "Number of receivers", "Remembers messages?"],
    rows: [
      { serviceId: "lambda-fn", values: ["Run code on an event", "Itself", "No, it just runs"] },
      { serviceId: "apigw", values: ["Request and response over HTTP", "One back end per route", "No"] },
      { serviceId: "sqs", values: ["Queue (pull)", "One worker per message", "Yes, until processed"] },
      { serviceId: "sns", values: ["Publish and subscribe (push)", "Many subscribers", "No, delivers immediately"] },
      { serviceId: "eventbridge", values: ["Event routing by rules", "Any matching targets", "Can archive and replay"] },
      { serviceId: "stepfunctions", values: ["Workflow", "Each step in order", "Keeps each run's history"] },
    ],
    scene: {
      title: "Market Day: Who Carries the Orders?",
      setting: "A flash sale is coming, and the order system must not drop a single order.",
      lines: [
        { serviceId: "sns", text: "I'll shout each order to everyone who's listening, instantly!" },
        { serviceId: "sqs", text: "And if the payment elves are slow, I'll hold every order safely until they're ready." },
        { serviceId: "stepfunctions", text: "Then I'll walk each order through charge, wrap and ship, and retry any step that fails." },
        { serviceId: "lambda-fn", text: "Each step is me, running for a moment, then sleeping. No servers sitting idle." },
      ],
      verdict: "Verdict: SNS fans out, SQS buffers, Step Functions coordinates, and Lambda does the small jobs. The chain is gone.",
    },
  },
  puzzles: [
    {
      id: "d7-spike",
      type: "scenario",
      points: 10,
      prompt: "During a Black Friday sale, orders arrive faster than the payment service can process them, and some are lost. What's the best fix?",
      options: [
        { id: "a", text: "Put an SQS queue between the order service and the payment workers." },
        { id: "b", text: "Ask customers to try again later." },
        { id: "c", text: "Send orders by SNS to an email inbox." },
        { id: "d", text: "Use one bigger payment server and hope it copes." },
      ],
      answerId: "a",
      hint: "Work needs to wait safely until a worker is free.",
      explanation: "A queue stores orders until workers can take them, so nothing is lost during spikes. Asking customers to retry loses sales. Email is not a processing system. A bigger server still has a limit, and when it's reached orders are lost again.",
    },
    {
      id: "d7-fanout",
      type: "scenario",
      points: 10,
      prompt: "When a payment succeeds, the receipts service, the analytics service and the finance team all need to know. What's the cleanest design?",
      options: [
        { id: "a", text: "Publish to an SNS topic that all three subscribe to (with SQS queues for the services)." },
        { id: "b", text: "The payment service calls each of the three directly, one after another." },
        { id: "c", text: "Write the payment to a text file and let everyone check it." },
        { id: "d", text: "Use one SQS queue that all three read from." },
      ],
      answerId: "a",
      hint: "One message, many listeners.",
      explanation: "SNS fan-out delivers a copy to every subscriber, and SQS queues in front of the services let each process at its own pace. Calling each one directly ties the payment service to all three. A shared text file isn't reliable. With one shared SQS queue, each message goes to only one reader.",
    },
    {
      id: "d7-match",
      type: "match",
      points: 12,
      prompt: "Match each service to the workshop job it fits best.",
      pairs: [
        { id: "apigw", service: "Amazon API Gateway", scenario: "Give the mobile app a secure URL that triggers the 'track my gift' function." },
        { id: "eb", service: "Amazon EventBridge", scenario: "Every night at midnight, start the clean-up job. Also react whenever an instance stops." },
        { id: "sfn", service: "AWS Step Functions", scenario: "Check identity, score credit, wait for approval, then pay out, retrying any failed step." },
        { id: "sqs", service: "Amazon SQS", scenario: "Hold thousands of wrapping jobs until the wrapping workers are free." },
      ],
      hint: "A front door, a scheduler and router, a workflow, and a waiting line.",
      explanation: "API Gateway gives apps a managed HTTP front door. EventBridge runs schedules and routes events by rules. Step Functions coordinates multi-step workflows with retries. SQS holds work in a queue until workers take it.",
    },
    {
      id: "d7-spot",
      type: "spot-mistake",
      points: 10,
      prompt: "Here is the new order pipeline. One link brings back the old fragile chain. Tap it.",
      hotspots: [
        { id: "api", label: "API Gateway", x: 70, y: 60 },
        { id: "order", label: "Order Lambda", x: 230, y: 60 },
        { id: "sns", label: "SNS topic", x: 400, y: 60 },
        { id: "q", label: "Receipts SQS", x: 400, y: 200 },
        { id: "direct", label: "Order calls Wrap, Ship directly", x: 70, y: 200 },
        { id: "dlq", label: "Dead-letter queue", x: 230, y: 200 },
      ],
      links: [["api", "order"], ["order", "sns"], ["sns", "q"], ["order", "direct"], ["q", "dlq"]],
      wrongHotspotId: "direct",
      hint: "Which link makes the order function wait on two other systems?",
      explanation: "The order function calls Wrap and Ship directly, so if either is slow or down, the order fails, just like the old chain. Use a queue or Step Functions instead. API Gateway, SNS fan-out, an SQS queue and a dead-letter queue for failed messages are all good.",
    },
    {
      id: "d7-order",
      type: "order",
      points: 10,
      prompt: "A child places an order in the app. Put the serverless flow in order.",
      steps: [
        "The app calls an API Gateway endpoint.",
        "API Gateway triggers the order Lambda function.",
        "The function publishes an 'order placed' message to SNS.",
        "SNS delivers a copy into the receipts SQS queue.",
        "A receipts Lambda function reads the queue and sends the email.",
      ],
      hint: "Front door, then code, then shout, then queue, then worker.",
      explanation: "The request comes in through API Gateway, which runs the order function. The function announces the order on SNS. SNS fans it out to a queue, and a worker takes it from the queue to send the receipt.",
    },
    {
      id: "d7-snippet",
      type: "snippet",
      points: 10,
      prompt: "Complete this Python Lambda handler so it returns a successful HTTP status to API Gateway.",
      template: `def lambda_{{name}}(event, context):
    wish = event.get("wish", "a surprise")
    return {
        "statusCode": {{status}},
        "body": f"Santa got your wish: {wish}"
    }`,
      blanks: [
        { id: "name", accepted: ["handler"] },
        { id: "status", accepted: ["200"] },
      ],
      hint: "The function name is the 'handler'. A successful HTTP response has a well-known code.",
      explanation: "lambda_handler is the default name Lambda calls in Python, and it receives the event and context. 200 is the HTTP status for success. 404 means not found and 500 means a server error.",
    },
    {
      id: "d7-dlq",
      type: "scenario",
      points: 10,
      prompt: "A few messages in the wrapping queue always fail, and they keep coming back forever, blocking the workers. What helps?",
      options: [
        { id: "a", text: "Configure a dead-letter queue so messages that fail too many times are moved aside for inspection." },
        { id: "b", text: "Delete the whole queue every morning." },
        { id: "c", text: "Switch to SNS so messages are never stored." },
        { id: "d", text: "Increase the Lambda memory to the maximum." },
      ],
      answerId: "a",
      hint: "Bad messages need somewhere to go that isn't the main line.",
      explanation: "A dead-letter queue catches messages that fail repeatedly, so the main queue keeps moving and you can inspect the bad ones. Deleting the queue loses good orders too. SNS doesn't store messages for retry. More memory doesn't fix a message that is broken.",
    },
    {
      id: "d7-boss",
      type: "boss",
      points: 20,
      prompt: "MINI BOSS: The gift-delivery workflow. Delivering a gift takes five steps, and step 3 sometimes fails. Also, the clean-up job must run every night.",
      hint: "One service runs multi-step workflows. Another runs schedules.",
      explanation: "Step Functions runs the five steps in order, retries step 3 automatically and shows exactly where a run failed. EventBridge Scheduler (or an EventBridge rule) triggers the nightly clean-up. A loop of functions calling each other is hard to debug, and a server running a cron job just to start one task wastes money.",
      parts: [
        {
          id: "d7-boss-a",
          type: "scenario",
          points: 0,
          prompt: "What should coordinate the five delivery steps with retries?",
          options: [
            { id: "a", text: "AWS Step Functions." },
            { id: "b", text: "Five Lambda functions calling each other in a chain." },
            { id: "c", text: "An SNS topic." },
            { id: "d", text: "A spreadsheet." },
          ],
          answerId: "a",
          explanation: "Workflows with retries are Step Functions' job.",
        },
        {
          id: "d7-boss-b",
          type: "scenario",
          points: 0,
          prompt: "What should start the clean-up job every night?",
          options: [
            { id: "a", text: "An EventBridge schedule." },
            { id: "b", text: "An EC2 server running all day just for one cron job." },
            { id: "c", text: "An elf with an alarm clock." },
            { id: "d", text: "SQS." },
          ],
          answerId: "a",
          explanation: "EventBridge runs schedules without servers.",
        },
      ],
    },
  ],
  lab: {
    title: "Lab: Your first Lambda function",
    intro: "You'll create a small Python function, test it with a wish, and find its logs in CloudWatch.",
    safety: "Lambda charges depend on requests and run time and change over time, and you are responsible for your account. Read the current AWS Free Tier and Lambda pricing pages on aws.amazon.com first, and delete the function at the end.",
    steps: [
      { text: "Sign in as your admin identity, pick your usual Region and open Lambda. Choose Create function, then Author from scratch.", expect: "The Create function form." },
      { text: "Name it santa-wish, choose a current Python runtime, keep 'Create a new role with basic Lambda permissions', and create it.", expect: "The function page with a code editor." },
      { text: "Replace the code with a handler that returns statusCode 200 and a body saying 'Santa got your wish', then choose Deploy.", expect: "Changes deployed." },
      { text: "Choose Test, create a test event with JSON {\"wish\": \"bicycle\"}, and run it.", expect: "Execution result: succeeded, with your message in the response." },
      { text: "From the result, copy the Request ID. Then copy the function ARN from the top of the page.", expect: "A long ID with dashes, and an ARN ending in :function:santa-wish." },
      { text: "Open the Monitor tab, then View CloudWatch logs, and find the log group name.", expect: "/aws/lambda/santa-wish" },
    ],
    cleanup: [
      "Delete the santa-wish function (Actions, then Delete).",
      "In CloudWatch Logs, delete the /aws/lambda/santa-wish log group.",
      "In IAM, Roles, delete the santa-wish-role-... execution role that was created for it.",
    ],
    verify: [
      { id: "arn", label: "The function ARN", help: "From the top of the function page.", pattern: "^arn:aws:lambda:[a-z]{2}(-[a-z]+)+-\\d:\\d{12}:function:santa-wish$", example: "arn:aws:lambda:af-south-1:123456789012:function:santa-wish" },
      { id: "request", label: "The Request ID from your test", help: "A long ID with four dashes.", pattern: "^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$", example: "3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b" },
      { id: "logs", label: "The log group name", help: "Starts with /aws/lambda/.", pattern: "^/aws/lambda/santa-wish$", example: "/aws/lambda/santa-wish" },
    ],
    trackB: {
      intro: "No account today? An elf left the logs from the order pipeline. Investigate.",
      exhibitTitle: "CloudWatch Logs and queue metrics",
      exhibit: `/aws/lambda/order-receipts
START RequestId: 9c1e... Version: $LATEST
[ERROR] KeyError: 'email'
END RequestId: 9c1e...
REPORT Duration: 12.40 ms  Billed Duration: 13 ms  Memory Size: 128 MB  Max Memory Used: 41 MB

SQS queue: receipts-queue
  ApproximateNumberOfMessagesVisible: 4
  Redrive policy: maxReceiveCount 3 -> receipts-dlq
SQS queue: receipts-dlq
  ApproximateNumberOfMessagesVisible: 27`,
      questions: [
        {
          id: "error",
          prompt: "Why did the receipts function fail?",
          options: [
            { id: "a", text: "The message didn't contain an 'email' field the code expected." },
            { id: "b", text: "It ran out of memory." },
            { id: "c", text: "It timed out." },
          ],
          answerId: "a",
          explanation: "KeyError: 'email' means the code looked for a key that wasn't in the event. Memory used was 41 of 128 MB.",
        },
        {
          id: "dlq",
          prompt: "What are the 27 messages in receipts-dlq?",
          options: [
            { id: "a", text: "Messages that failed 3 times and were moved aside." },
            { id: "b", text: "Receipts that were sent successfully." },
            { id: "c", text: "Brand-new orders waiting their turn." },
          ],
          answerId: "a",
          explanation: "The redrive policy moves a message to the DLQ after maxReceiveCount (3) failures.",
        },
        {
          id: "next",
          prompt: "What should the team do next?",
          options: [
            { id: "a", text: "Fix the code or the sender so 'email' is always present, then redrive the DLQ messages." },
            { id: "b", text: "Delete the DLQ and forget about those orders." },
            { id: "c", text: "Raise the memory to the maximum." },
          ],
          answerId: "a",
          explanation: "Fix the cause, then reprocess the parked messages.",
        },
      ],
    },
  },
  glossary: [
    { term: "Event-driven", text: "Code runs because something happened, such as an upload or a message." },
    { term: "Decoupling", text: "Separating parts of a system so one slow part doesn't stop the others." },
    { term: "Queue", text: "A waiting line of messages that workers take one at a time." },
    { term: "Fan-out", text: "One message copied to many receivers, often SNS to several SQS queues." },
    { term: "Dead-letter queue", text: "Where messages go after failing too many times, for inspection." },
    { term: "Handler", text: "The function Lambda calls when your code runs." },
  ],
};
