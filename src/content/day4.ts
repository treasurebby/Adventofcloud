import type { DayContent } from "./types";

export const day4: DayContent = {
  day: 4,
  story: {
    title: "The Naughty-or-Nice List Lives in a Spreadsheet",
    paragraphs: [
      "Santa's naughty-or-nice list is a single spreadsheet on a shared drive, and last night two elves saved over each other's changes. The toy app also needs to look up a child's wish in milliseconds, and Mrs Claus wants year-end reports without slowing anything down.",
      "Your mission: pick the right database for each job and store your first items in a real table.",
      "Then comes the next question: who can reach that database?",
    ],
    cloudy: [
      "Welcome to the Database Dimension! Different data needs different homes, and a spreadsheet isn't a database.",
      "Tables with relationships, super-fast key lookups, a memory cache, and a giant warehouse for reports. Each one has a job.",
      "In the lab you'll create a DynamoDB table, add a wish, read it back, then delete the table.",
    ],
  },
  services: [
    {
      id: "rds",
      name: "Amazon RDS",
      character: "rds",
      job: "Managed relational databases (such as MySQL and PostgreSQL) with backups and patching handled for you.",
      useWhen: "Your data has tables that relate to each other and you need SQL queries, joins and transactions.",
      avoidWhen: "Don't install a database on an EC2 server yourself unless you really need control RDS doesn't give. You'd own backups and patching.",
      example: "A university stores students, courses and results in PostgreSQL on RDS, so a single query joins a student to every course grade.",
      info: "RDS supports several engines, including MySQL, PostgreSQL, MariaDB, Oracle and SQL Server. Multi-AZ keeps a standby copy in another AZ and fails over automatically. Read replicas copy data for extra read traffic.",
    },
    {
      id: "aurora",
      name: "Amazon Aurora",
      character: "aurora",
      job: "AWS's cloud-built relational database, compatible with MySQL and PostgreSQL.",
      useWhen: "You need a relational database with high performance and availability, and storage that grows automatically.",
      avoidWhen: "Don't choose it for a tiny side project that a small RDS instance would handle more simply.",
      example: "A fast-growing fintech moves its PostgreSQL ledger to Aurora so storage keeps up with millions of new transactions.",
      info: "Aurora stores data across multiple AZs automatically and is part of the RDS family. There's also a serverless option that scales capacity up and down with demand.",
    },
    {
      id: "dynamodb",
      name: "Amazon DynamoDB",
      character: "dynamodb",
      job: "A serverless NoSQL key-value and document database that answers in milliseconds at any scale.",
      useWhen: "You look items up by a key, need very high traffic and low latency, and don't need complex joins.",
      avoidWhen: "Don't use it when your app needs flexible joins across many related tables. That's a relational job.",
      example: "A ride-hailing app in Lagos stores each trip by trip ID in DynamoDB and reads its status thousands of times a second.",
      info: "Every item needs a primary key: a partition key, and optionally a sort key. There's no server to manage. You choose on-demand capacity or provisioned capacity.",
    },
    {
      id: "elasticache",
      name: "Amazon ElastiCache",
      character: "elasticache",
      job: "An in-memory cache (Redis-compatible or Memcached) that returns popular data in microseconds.",
      useWhen: "The same data is read again and again, and you want to take that load off your database.",
      avoidWhen: "Don't use a cache as the only copy of important data. It's a fast copy, not the record of truth.",
      example: "A news site caches its homepage headlines in ElastiCache so a breaking story doesn't flood the database.",
      info: "Caches keep data in memory, which is much faster than disk. A common pattern is 'check the cache first, and if it's missing, read the database and save the result in the cache'.",
    },
    {
      id: "redshift",
      name: "Amazon Redshift",
      character: "redshift",
      job: "A data warehouse for running big analytics queries over huge amounts of historical data.",
      useWhen: "You need reports and dashboards across months or years of data from many sources.",
      avoidWhen: "Don't use it as the database behind a busy shopping app that writes one order at a time.",
      example: "A telecom company loads years of call records into Redshift to see which regions grew fastest.",
      info: "Redshift stores data in columns, which makes scanning and summarising large tables fast. Use it for analytics (OLAP), not for many small transactions (OLTP).",
    },
  ],
  showdown: {
    intro: "Every member of this family stores data, but they are built for very different questions.",
    factors: ["Data shape", "Best question", "Speed promise"],
    rows: [
      { serviceId: "rds", values: ["Related tables (SQL)", "Join students to results", "Fast for normal app traffic"] },
      { serviceId: "aurora", values: ["Related tables (SQL)", "Same, at bigger scale", "Very fast, highly available"] },
      { serviceId: "dynamodb", values: ["Items by key (NoSQL)", "Fetch trip 123 right now", "Milliseconds at any scale"] },
      { serviceId: "elasticache", values: ["Keys in memory", "Give me today's headlines again", "Microseconds"] },
      { serviceId: "redshift", values: ["Columns for analytics", "Total sales by state for 3 years", "Fast for big scans, not single writes"] },
    ],
    scene: {
      title: "Quiz Night: The Year-End Report",
      setting: "Mrs Claus asks: 'How many gifts did each region get over the last five years?' The databases buzz in.",
      lines: [
        { serviceId: "dynamodb", text: "I can fetch one child's wish faster than anyone. Five years of totals? That's not my game." },
        { serviceId: "elasticache", text: "I only remember what's hot right now. Ask me again in a second!" },
        { serviceId: "rds", text: "I could do it, but it would slow down the toy app while I'm busy." },
        { serviceId: "redshift", text: "Five years, every region, summed up? That's exactly what I'm built for." },
      ],
      verdict: "Verdict: big historical reports go to Redshift. Live app data stays in RDS, Aurora or DynamoDB, with ElastiCache speeding up hot reads.",
    },
  },
  puzzles: [
    {
      id: "d4-results",
      type: "scenario",
      points: 10,
      prompt: "A university's result system links students, courses, lecturers and grades, and reports often join all four. Which database fits best?",
      options: [
        { id: "a", text: "Amazon RDS for PostgreSQL." },
        { id: "b", text: "Amazon ElastiCache only." },
        { id: "c", text: "A spreadsheet in an S3 bucket." },
        { id: "d", text: "Amazon Redshift as the live app database." },
      ],
      answerId: "a",
      hint: "The data is related tables, queried with joins.",
      explanation: "Related tables with joins are a relational job, and RDS manages that for you. A cache alone isn't a safe record of truth. A spreadsheet in S3 can't handle many users updating at once. Redshift is for analytics over large history, not the live database behind an app.",
    },
    {
      id: "d4-rides",
      type: "scenario",
      points: 10,
      prompt: "A ride-hailing app reads each trip's status by its trip ID thousands of times a second at rush hour, with no joins. Which database fits best?",
      options: [
        { id: "a", text: "Amazon DynamoDB, with trip ID as the partition key." },
        { id: "b", text: "Amazon Redshift." },
        { id: "c", text: "A MySQL database on a single EC2 server." },
        { id: "d", text: "S3 Glacier Deep Archive." },
      ],
      answerId: "a",
      hint: "Key lookups, huge traffic, low latency.",
      explanation: "DynamoDB is built for key lookups at massive scale with consistent low latency and no servers to manage. Redshift is for analytics. One MySQL server is a single point of failure and you'd manage it yourself. Glacier Deep Archive is for archives that take hours to retrieve.",
    },
    {
      id: "d4-match",
      type: "match",
      points: 12,
      prompt: "Match each database to the workshop job it fits best.",
      pairs: [
        { id: "cache", service: "Amazon ElastiCache", scenario: "The same top-10 toys list is read a million times a day and changes once an hour." },
        { id: "warehouse", service: "Amazon Redshift", scenario: "Compare five years of gift deliveries by region for the board meeting." },
        { id: "aurora", service: "Amazon Aurora", scenario: "A fast-growing PostgreSQL ledger needs storage that grows automatically across AZs." },
        { id: "ddb", service: "Amazon DynamoDB", scenario: "Store each child's wish by child ID and read it back in milliseconds." },
      ],
      hint: "Memory, warehouse, cloud-built relational, and key-value.",
      explanation: "ElastiCache serves hot, repeated reads from memory. Redshift runs big analytics over history. Aurora is the cloud-built relational engine with auto-growing storage across AZs. DynamoDB handles key lookups at high speed.",
    },
    {
      id: "d4-spot",
      type: "spot-mistake",
      points: 10,
      prompt: "Here is the plan for the gift-shop database. One choice is risky. Tap it.",
      hotspots: [
        { id: "app", label: "Shop app (2 AZs)", x: 80, y: 60 },
        { id: "cache", label: "ElastiCache", x: 250, y: 50 },
        { id: "db", label: "RDS, Single-AZ, no backups", x: 410, y: 60 },
        { id: "report", label: "Redshift for reports", x: 250, y: 200 },
        { id: "sg", label: "DB SG: app only", x: 410, y: 200 },
      ],
      links: [["app", "cache"], ["cache", "db"], ["db", "report"], ["sg", "db"]],
      wrongHotspotId: "db",
      hint: "What happens if the one database AZ has a problem, or someone deletes a table?",
      explanation: "The production database runs in one AZ with automated backups turned off. One failure or one mistake loses the shop's data. Turn on automated backups and Multi-AZ. Caching hot reads, sending reports to Redshift and only letting the app reach the database are all good choices.",
    },
    {
      id: "d4-order",
      type: "order",
      points: 10,
      prompt: "The toy app uses a cache in front of its database. Put the 'cache-aside' read steps in order.",
      steps: [
        "The app asks ElastiCache for the toy's details.",
        "The cache says it doesn't have them (a cache miss).",
        "The app reads the details from the database.",
        "The app saves the result into the cache.",
        "The next request finds it in the cache and returns quickly.",
      ],
      hint: "Always check the fast place first.",
      explanation: "The app checks the cache first. On a miss it falls back to the database, then stores the answer in the cache so the next read is fast. That's the cache-aside pattern.",
    },
    {
      id: "d4-snippet",
      type: "snippet",
      points: 10,
      prompt: "Complete the command that saves a wish into the DynamoDB table called Wishes.",
      template: `aws dynamodb {{verb}}-item \\
  --table-name Wishes \\
  --item '{"ChildId": {"S": "ng-0042"}, "Wish": {"S": "Robot kit"}}'

# ChildId is the table's {{key}} key`,
      blanks: [
        { id: "verb", accepted: ["put"] },
        { id: "key", accepted: ["partition", "primary"] },
      ],
      hint: "You 'put' an item in, and every item needs its key.",
      explanation: "put-item writes an item. get-item reads one and delete-item removes one. ChildId is the partition key (the primary key), which DynamoDB uses to find and spread items.",
    },
    {
      id: "d4-multiaz",
      type: "scenario",
      points: 10,
      prompt: "A fintech's RDS database must keep running if its Availability Zone fails, with automatic failover. What should they turn on?",
      options: [
        { id: "a", text: "RDS Multi-AZ deployment." },
        { id: "b", text: "A bigger instance size." },
        { id: "c", text: "ElastiCache in front of it." },
        { id: "d", text: "Read replicas in the same AZ only." },
      ],
      answerId: "a",
      hint: "The keyword is automatic failover to another AZ.",
      explanation: "Multi-AZ keeps a standby in another AZ and fails over automatically. A bigger instance fails the same way. A cache speeds up reads but isn't a standby database. Read replicas in the same AZ are for extra reads and sit in the same failure zone.",
    },
    {
      id: "d4-boss",
      type: "boss",
      points: 20,
      prompt: "MINI BOSS: The Christmas rush. The toy shop's database is melting under repeated reads, and Mrs Claus wants a five-year report tonight.",
      hint: "One fix takes the repeated reads off the database. The other moves the heavy report elsewhere.",
      explanation: "Put ElastiCache in front of the database so repeated reads come from memory. Run the five-year report in Redshift, which is built for big analytics, so it doesn't slow the shop. Buying ever-bigger servers or running heavy reports on the live database only makes the rush worse.",
      parts: [
        {
          id: "d4-boss-a",
          type: "scenario",
          points: 0,
          prompt: "The same product pages are read millions of times. How do you protect the database?",
          options: [
            { id: "a", text: "Add ElastiCache and read hot items from memory first." },
            { id: "b", text: "Delete old products." },
            { id: "c", text: "Move the database to Glacier." },
            { id: "d", text: "Turn off the website." },
          ],
          answerId: "a",
          explanation: "A cache absorbs repeated reads.",
        },
        {
          id: "d4-boss-b",
          type: "scenario",
          points: 0,
          prompt: "Where should the five-year sales report run?",
          options: [
            { id: "a", text: "Amazon Redshift." },
            { id: "b", text: "The live RDS database during the rush." },
            { id: "c", text: "ElastiCache." },
            { id: "d", text: "An elf with a calculator." },
          ],
          answerId: "a",
          explanation: "Analytics belongs in the warehouse.",
        },
      ],
    },
  ],
  lab: {
    outcome: "A DynamoDB table for wishes",
    title: "Lab: Your first DynamoDB table",
    intro: "You'll create a small DynamoDB table, save a wish, read it back, then delete the table.",
    safety: "DynamoDB charges depend on usage and change over time, and you are responsible for your account. Read the current AWS Free Tier page and the DynamoDB pricing page on aws.amazon.com before you start, and delete the table when you finish.",
    steps: [
      { text: "Sign in as your admin identity. Pick a Region and open DynamoDB.", expect: "The DynamoDB dashboard." },
      { text: "Choose Create table. Name it Wishes, with partition key ChildId (String). Keep the default settings and create it.", expect: "Wishes appears with status Active." },
      { text: "Open the table, choose Explore table items, then Create item. Set ChildId to ng-0042 and add a String attribute Wish = Robot kit. Save.", expect: "One item in the table." },
      { text: "Use Scan or Query to find ChildId ng-0042 and confirm the wish is there.", expect: "The item with Wish = Robot kit." },
      { text: "Open the table's General information and copy its Amazon Resource Name (ARN).", expect: "arn:aws:dynamodb:<region>:<account>:table/Wishes" },
      { text: "Note the Region code from the ARN (for example af-south-1).", expect: "A Region code." },
    ],
    cleanup: [
      "Delete the Wishes table (Actions, then Delete table) and confirm.",
      "Check the Tables list is empty, or only holds tables you meant to keep.",
    ],
    verify: [
      { id: "arn", label: "The table ARN", help: "From the table's General information.", pattern: "^arn:aws:dynamodb:[a-z]{2}(-[a-z]+)+-\\d:\\d{12}:table/Wishes$", example: "arn:aws:dynamodb:af-south-1:123456789012:table/Wishes" },
      { id: "region", label: "The Region code", help: "Like af-south-1 or eu-west-2.", pattern: "^[a-z]{2}(-[a-z]+)+-\\d$", example: "af-south-1" },
      { id: "key", label: "The partition key name", help: "Exactly as you typed it.", pattern: "^ChildId$", example: "ChildId" },
    ],
    trackB: {
      intro: "No account today? An elf queried the toy shop's tables. Read the output and answer.",
      exhibitTitle: "Database console output",
      exhibit: `$ aws dynamodb get-item --table-name Wishes --key '{"ChildId": {"S": "ng-0042"}}'
{
    "Item": {
        "ChildId": { "S": "ng-0042" },
        "Wish": { "S": "Robot kit" },
        "Nice": { "BOOL": true }
    }
}

$ aws rds describe-db-instances --query "DBInstances[].[DBInstanceIdentifier,MultiAZ,BackupRetentionPeriod]"
[
    ["toyshop-prod", false, 0]
]`,
      questions: [
        {
          id: "wish",
          prompt: "What did child ng-0042 wish for?",
          options: [
            { id: "a", text: "A robot kit." },
            { id: "b", text: "Nothing: the item is missing." },
            { id: "c", text: "ng-0042." },
          ],
          answerId: "a",
          explanation: "The Wish attribute holds the string Robot kit.",
        },
        {
          id: "risk",
          prompt: "What is the biggest risk with toyshop-prod?",
          options: [
            { id: "a", text: "It isn't Multi-AZ and has backups turned off (retention 0)." },
            { id: "b", text: "Its name is too long." },
            { id: "c", text: "It is a relational database." },
          ],
          answerId: "a",
          explanation: "MultiAZ false and BackupRetentionPeriod 0 mean no standby and no automated backups.",
        },
        {
          id: "fix",
          prompt: "What is the best first fix?",
          options: [
            { id: "a", text: "Turn on automated backups and Multi-AZ." },
            { id: "b", text: "Move the data to ElastiCache." },
            { id: "c", text: "Rename the database." },
          ],
          answerId: "a",
          explanation: "Backups protect against mistakes, and Multi-AZ protects against AZ failure.",
        },
      ],
    },
  },
  glossary: [
    { term: "Relational database", text: "Stores data in tables that link to each other and are queried with SQL." },
    { term: "NoSQL", text: "Databases that don't use fixed related tables, such as key-value stores like DynamoDB." },
    { term: "Partition key", text: "The attribute DynamoDB uses to find and spread items." },
    { term: "Multi-AZ", text: "A standby copy of a database in another AZ, with automatic failover." },
    { term: "Cache", text: "A fast memory copy of popular data, in front of a slower store." },
    { term: "Data warehouse", text: "A database designed for analytics over large amounts of historical data." },
  ],
};
