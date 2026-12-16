import type { DayContent } from "./types";

export const day1: DayContent = {
  day: 1,
  story: {
    title: "The Night the Root Password Went Viral",
    paragraphs: [
      "Santa's workshop has just opened its first AWS account to run the gift-tracking system. On day one, an excited elf shared the root email and password in the Workshop WhatsApp group so everyone could \"help\". By morning, nobody knew who had changed what, and Mrs Claus was asking why there was no alert if the bill started climbing.",
      "Your mission: decide where the workshop's systems should live, lock the front door, give every elf only the keys they need, and set an alarm on spending before anything else happens.",
      "Next door, the children's letters are already piling up, and they'll need somewhere to live.",
    ],
    cloudy: [
      "Hi, I'm Cloudy! Before we build anything, we make the account safe. Safe first, fun second. Okay, safe and fun together.",
      "Today you'll learn where AWS lives, who is responsible for what, and how to hand out keys without handing out the whole house.",
      "By the end, you'll create a budget alert and a limited user in your own account. Let's go!",
    ],
  },
  services: [
    {
      id: "regions-azs",
      name: "Regions and Availability Zones",
      character: "region",
      job: "Where your resources physically run: a Region is a geographic area made of several isolated Availability Zones.",
      useWhen: "You choose a Region close to your users or one that meets data-location rules, then spread copies across two or more AZs for resilience.",
      avoidWhen: "Don't assume one AZ is enough for something that must stay up, and don't pick a far Region just because a tutorial used it.",
      example: "A Lagos fintech picks the Africa (Cape Town) Region so customer data stays on the continent, and runs its app in two AZs so one data-centre problem doesn't stop card payments.",
      info: "An Availability Zone is one or more data centres with their own power and networking, connected to the other AZs in the same Region by fast private links. Most services are Regional: something you create in one Region does not appear in another. Not every service or feature is in every Region, so check the AWS Regional Services list before you choose.",
    },
    {
      id: "edge-locations",
      name: "Edge locations",
      character: "edge",
      job: "Small sites in many cities that cache and deliver content close to users, used by services such as CloudFront.",
      useWhen: "Users far from your Region need images, video or web pages to load quickly.",
      avoidWhen: "Don't treat them as a place to run your main database or app servers. They speed up delivery; they don't replace a Region.",
      example: "A Nigerian streaming platform hosts its videos in one Region but serves them through CloudFront, so viewers in Lagos and Abuja get cached copies from nearby edge locations.",
      info: "Edge locations are part of the AWS global network. CloudFront (a content delivery network) and Route 53 (DNS) are two services that use them. Check the CloudFront page for the current map of locations.",
    },
    {
      id: "shared-responsibility",
      name: "Shared responsibility model",
      character: "shared",
      job: "The rule for who secures what: AWS secures the cloud itself, you secure what you put in it.",
      useWhen: "You need to decide who must patch, encrypt, configure or monitor something.",
      avoidWhen: "Don't assume AWS will fix a setting you control, like an open bucket or a weak password.",
      example: "A university result portal on EC2: AWS protects the data centre and hardware, but the IT team must patch the server's operating system and lock down who can see results.",
      info: "AWS is responsible for security OF the cloud: physical data centres, hardware, and the software that runs AWS services. You are responsible for security IN the cloud: your data, identities and permissions, network settings, and patching any operating system you manage. The more managed the service, the more AWS takes on.",
    },
    {
      id: "iam",
      name: "IAM (Identity and Access Management)",
      character: "iam",
      job: "Controls who can sign in and what each person or program is allowed to do.",
      useWhen: "You need users for people, groups to give a team the same permissions, roles for apps and services, and policies to write the rules.",
      avoidWhen: "Don't give everyone administrator access to save time, and don't paste long-term access keys into code.",
      example: "An e-commerce startup puts its five support staff in a Support group that can read orders but cannot delete them, and gives its order-processing server a role instead of a saved key.",
      info: "A user is an identity with long-term credentials. A group is a set of users that share policies. A role is an identity that people or services take on for a while, with temporary credentials. A policy is a JSON document listing allowed or denied actions on resources. Everything is denied unless a policy allows it, and an explicit Deny always beats an Allow. For people in larger teams, AWS also recommends IAM Identity Center for central sign-in.",
    },
    {
      id: "root-mfa",
      name: "Root user and MFA",
      character: "mfa",
      job: "The root user is the all-powerful sign-up identity; MFA adds a second proof, like a code from your phone, when signing in.",
      useWhen: "Turn on MFA for the root user immediately, then use root only for the few tasks that need it.",
      avoidWhen: "Never use root for daily work, never share its password, and never create access keys for it.",
      example: "A fintech founder enables MFA on root, stores the recovery details in a safe place, and does all daily work as a separate admin identity.",
      info: "The root user can do anything in the account, including closing it, and IAM policies cannot limit it. That's why it needs the strongest protection. AWS documents the short list of tasks that require root: check the 'Tasks that require root user credentials' page.",
    },
    {
      id: "budgets",
      name: "AWS Budgets",
      character: "budgets",
      job: "Sets a spending plan and emails you when actual or forecast costs cross it.",
      useWhen: "You want an early warning before the bill surprises you, including a forecast warning before the money is actually spent.",
      avoidWhen: "Don't rely on it to stop spending on its own. A basic budget alerts you; you still have to act.",
      example: "A student builder sets a small monthly budget with alerts at 50% and 100%, and an alert on forecast spend, so a forgotten server is caught within days.",
      info: "Budgets can track cost or usage, alert on actual or forecast amounts, and send emails or notifications. Budget actions can also apply restrictions automatically when set up. Check the AWS Budgets pricing page for any charges.",
    },
    {
      id: "billing-alarm",
      name: "CloudWatch billing alarm",
      character: "cloudwatch",
      job: "A CloudWatch alarm on the estimated-charges metric that rings when your running bill passes a number.",
      useWhen: "You want a simple threshold alarm on total estimated charges, or you already use CloudWatch alarms for everything else.",
      avoidWhen: "Don't expect forecasts or per-team budgets from it. That is the job of AWS Budgets.",
      example: "A small agency already watches its servers in CloudWatch and adds one billing alarm so the same on-call phone gets a message if charges pass its limit.",
      info: "Billing metrics must first be turned on in your Billing preferences, and they are stored in the US East (N. Virginia) Region, so you create the billing alarm there. Notifications usually go through an Amazon SNS topic to your email.",
    },
  ],
  showdown: {
    intro: "Today's family isn't five copies of the same thing. Each one guards a different door. Here is how they compare.",
    factors: ["What it decides", "Who sets it up", "What it protects you from"],
    rows: [
      { serviceId: "regions-azs", values: ["Where your stuff runs", "You choose; AWS builds and runs the data centres", "Slow apps and single data-centre failures"] },
      { serviceId: "edge-locations", values: ["How close content gets to users", "AWS runs them; you use them through services like CloudFront", "Slow loading for far-away users"] },
      { serviceId: "shared-responsibility", values: ["Who is responsible for each security task", "Agreed by AWS and you", "Gaps where everyone thinks someone else did it"] },
      { serviceId: "iam", values: ["Who can do what", "You", "People and programs doing more than they should"] },
      { serviceId: "root-mfa", values: ["How the master key is protected", "You", "Someone taking over the whole account"] },
      { serviceId: "budgets", values: ["How much you plan to spend", "You", "Surprise bills, including forecast overspend"] },
      { serviceId: "billing-alarm", values: ["When total charges pass a number", "You", "Bills climbing past a fixed line"] },
    ],
    scene: {
      title: "Courtroom: Who Leaked the Gift List?",
      setting: "The gift list bucket was left open to the world. The Shared Responsibility shield is the judge.",
      lines: [
        { serviceId: "iam", text: "Your Honour, the elf who made the bucket had admin rights for everything. I was never asked to limit him." },
        { serviceId: "root-mfa", text: "And someone was signing in as me, root, with no MFA. I can't be blamed for being shared on WhatsApp!" },
        { serviceId: "regions-azs", text: "The data centre was fine. The doors were locked and the power stayed on. That part is AWS's job." },
        { serviceId: "shared-responsibility", text: "Ruling: AWS secured the cloud. The workshop left its own door open. Configuration is the customer's job." },
      ],
      verdict: "Verdict: least privilege through IAM, MFA on root, and a budget to catch surprises. That's the safe foundation.",
    },
  },
  puzzles: [
    {
      id: "d1-region-choice",
      type: "scenario",
      points: 10,
      prompt: "Covenant University wants to host its new result portal on AWS. Nearly all users are in Nigeria, and the registry insists student data stays on the African continent. Which choice fits best?",
      options: [
        { id: "a", text: "Use the Africa (Cape Town) Region for the portal and its data." },
        { id: "b", text: "Use Europe (Ireland), because it is close enough and has every service." },
        { id: "c", text: "Use US East (N. Virginia), because tutorials always use it." },
        { id: "d", text: "Region doesn't matter: CloudFront edge locations will hold the data in Lagos." },
      ],
      answerId: "a",
      hint: "One option is the only one that satisfies the rule about where data must stay.",
      explanation: "Cape Town is the Region on the African continent, so it meets the data-location rule and is reasonably close to Nigerian users. Ireland may be fast, but it breaks the rule. N. Virginia breaks the rule and is far away. Edge locations cache copies of content for speed; they are not where your main data and database live, so they can't satisfy a data-residency rule.",
    },
    {
      id: "d1-az-resilience",
      type: "scenario",
      points: 10,
      prompt: "A fintech processes card payments for Nigerian merchants. Last month a power issue in one data centre took them offline for hours. What is the best fix for this kind of failure?",
      options: [
        { id: "a", text: "Run the app in at least two Availability Zones in the same Region, behind a load balancer." },
        { id: "b", text: "Buy a bigger server in the same Availability Zone." },
        { id: "c", text: "Put the app on edge locations instead of a Region." },
        { id: "d", text: "Move everything to a second Region and turn the first one off." },
      ],
      answerId: "a",
      hint: "The failure was one data centre, not a whole city or a lack of power in the server.",
      explanation: "AZs are isolated from each other, so if one has a problem, copies in another AZ keep serving payments. A bigger server in the same AZ fails in exactly the same way. Edge locations deliver cached content; they don't run your payment app. Moving to another Region and switching the first off just moves the single point of failure somewhere else.",
    },
    {
      id: "d1-iam-match",
      type: "match",
      points: 12,
      prompt: "Match each IAM building block to the workshop job it handles best.",
      pairs: [
        { id: "group", service: "IAM group", scenario: "Give all 15 elves on the Toy Team the same permissions in one go, and update them all together later." },
        { id: "role", service: "IAM role", scenario: "Let the gift-sorting app on a server read from storage without any password or key saved in its code." },
        { id: "policy", service: "IAM policy", scenario: "Write down, in JSON, exactly which actions are allowed on which resources." },
        { id: "user", service: "IAM user", scenario: "Give one specific build tool its own long-term identity that can be switched off on its own." },
      ],
      hint: "Roles hand out temporary credentials. Groups are for many people at once.",
      explanation: "A group lets you manage the Toy Team's permissions in one place. A role gives the app temporary credentials, so no secret sits in the code. A policy is the JSON rulebook that groups, users and roles carry. A user is a single long-term identity, so you can disable just that one without touching anyone else.",
    },
    {
      id: "d1-spot-root-keys",
      type: "spot-mistake",
      points: 10,
      prompt: "Here is the workshop's new account setup. One part is a serious security mistake. Tap it.",
      hotspots: [
        { id: "elves", label: "Elves group", x: 90, y: 50 },
        { id: "policy", label: "Least-privilege policy", x: 250, y: 50 },
        { id: "mfa", label: "MFA on root", x: 410, y: 50 },
        { id: "deploy", label: "Deploy script", x: 90, y: 200 },
        { id: "rootkeys", label: "Root access keys", x: 250, y: 200 },
        { id: "budget", label: "Budget alert", x: 410, y: 200 },
      ],
      links: [["elves", "policy"], ["deploy", "rootkeys"], ["mfa", "budget"]],
      wrongHotspotId: "rootkeys",
      hint: "Which identity should never be used by scripts?",
      explanation: "The deploy script uses root access keys. Root can do anything and cannot be limited by policies, so leaked root keys mean losing the whole account. The script should use a role or a limited identity instead. A group with a least-privilege policy, MFA on root and a budget alert are all good practice.",
    },
    {
      id: "d1-secure-order",
      type: "order",
      points: 10,
      prompt: "You've just created a brand-new AWS account for the workshop. Put Cloudy's safety steps in the right order.",
      steps: [
        "Sign in as the root user with the email you signed up with.",
        "Turn on MFA for the root user.",
        "Create a separate admin identity for daily work.",
        "Sign out of root and sign back in as the admin identity.",
        "Using the admin identity, create a budget with an email alert.",
      ],
      hint: "Protect the master key before you make any other keys.",
      explanation: "You can only start as root, so that comes first. Protect root with MFA before anything else. Then create the everyday admin identity, switch to it, and do normal work such as creating a budget from there, so root goes back in the drawer.",
    },
    {
      id: "d1-policy-snippet",
      type: "snippet",
      points: 10,
      prompt: "The Toy Team must be able to download gift-list files from the bucket, but never upload or delete them. Fill in the policy.",
      template: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "{{effect}}",
    "Action": "s3:{{action}}",
    "Resource": "arn:aws:s3:::santa-gift-lists/*"
  }]
}`,
      blanks: [
        { id: "effect", accepted: ["Allow"] },
        { id: "action", accepted: ["GetObject"] },
      ],
      hint: "S3 calls reading a file 'getting an object'.",
      explanation: "Effect must be Allow, because everything is denied by default and you're granting access. s3:GetObject lets them read (download) objects and nothing else. PutObject would allow uploads, DeleteObject would allow deletes, and s3:* would allow everything. That's why you name the one action they need.",
    },
    {
      id: "d1-shared-patch",
      type: "scenario",
      points: 10,
      prompt: "The workshop runs its elf rota app on an EC2 virtual server with Linux. A security update for the operating system is released. Who is responsible for installing it?",
      options: [
        { id: "a", text: "The workshop, because it manages the server's operating system." },
        { id: "b", text: "AWS, because AWS owns the data centre." },
        { id: "c", text: "AWS, but only if the server is in an African Region." },
        { id: "d", text: "Nobody: EC2 servers update their own operating systems automatically." },
      ],
      answerId: "a",
      hint: "On EC2, who logs in and controls the operating system?",
      explanation: "With EC2 you control the guest operating system, so patching it is your job under the shared responsibility model. AWS secures the hardware and the virtualisation layer under it, not the OS you run. Region makes no difference to responsibility. EC2 does not patch your OS for you unless you set up a tool to do it.",
    },
    {
      id: "d1-boss",
      type: "boss",
      points: 20,
      prompt: "MINI BOSS: The intern's surprise bill. An intern with admin rights launched big servers \"to test\" and forgot them. Mrs Claus wants two fixes.",
      hint: "One fix warns you early. The other limits what the intern can do.",
      explanation: "A budget with a forecast alert warns you while the month is still running, before the money is spent, which is earlier than looking at last month's bill. Then fix the cause: move the intern to a group with only the permissions their job needs. Least privilege stops the same thing happening again. Deleting the account, sharing root or simply asking nicely does not.",
      parts: [
        {
          id: "d1-boss-a",
          type: "scenario",
          points: 0,
          prompt: "Which gives the EARLIEST warning that this month's spending is heading past the plan?",
          options: [
            { id: "a", text: "An AWS Budget with an alert on forecast cost." },
            { id: "b", text: "Opening last month's invoice." },
            { id: "c", text: "A CloudWatch alarm on CPU usage." },
            { id: "d", text: "Waiting for the card to be declined." },
          ],
          answerId: "a",
          explanation: "Forecast alerts fire before the money is spent.",
        },
        {
          id: "d1-boss-b",
          type: "scenario",
          points: 0,
          prompt: "Pick the cleanest way to stop the intern launching expensive servers again.",
          options: [
            { id: "a", text: "Move the intern from the Admins group to a group whose policy only allows what their job needs." },
            { id: "b", text: "Give the intern the root password so they can see the bill themselves." },
            { id: "c", text: "Switch to a different Region." },
            { id: "d", text: "Leave admin rights on and ask them to be careful." },
          ],
          answerId: "a",
          explanation: "Least privilege through group membership.",
        },
      ],
    },
  ],
  lab: {
    outcome: "A budget alert and a limited user",
    title: "Lab: Lock the front door and set the spending alarm",
    intro: "In your own AWS account, you'll confirm root is protected, create a budget alert, and create a limited user whose access gets politely refused.",
    safety: "These steps are designed to cost nothing, but you are responsible for your account. Before you start, read the current AWS Free Tier page and the AWS Budgets pricing page on aws.amazon.com, because offers and limits change.",
    steps: [
      { text: "Sign in to the AWS console. Open the account menu (top right) and go to Security credentials. Check that the root user has an MFA device. If not, add one with an authenticator app.", expect: "An MFA device listed for the root user." },
      { text: "Note your 12-digit account ID from the account menu. You'll need it below.", expect: "A 12-digit number." },
      { text: "Open Billing and Cost Management, then Budgets, and create a budget. A monthly cost budget or a zero-spend template both work. Add your own email as the alert recipient.", expect: "Your new budget appears in the Budgets list." },
      { text: "Open IAM, then Users, and create a user named elf-reader with console access. Attach only the AWS managed policy AmazonS3ReadOnlyAccess.", expect: "elf-reader appears in the Users list with one attached policy." },
      { text: "Open the elf-reader user and copy its ARN from the summary.", expect: "Something like arn:aws:iam::<account-id>:user/elf-reader." },
      { text: "In a private browser window, sign in as elf-reader using your account's sign-in URL. Open S3 and try to create a bucket.", expect: "A message saying the user is not authorized to perform an action such as s3:CreateBucket." },
      { text: "Copy the action name from that message (for example the part that looks like service:Action).", expect: "A short text such as s3:CreateBucket." },
    ],
    cleanup: [
      "Sign out of the elf-reader session in the private window.",
      "As your admin identity, delete the IAM user elf-reader (this also removes its console password).",
      "Keep the budget: it is your safety net for the rest of the challenge. Tick this once you have checked its alert goes to an email you read.",
    ],
    verify: [
      { id: "account", label: "Your AWS account ID", help: "12 digits, no dashes.", pattern: "^\\d{12}$", example: "123456789012" },
      { id: "arn", label: "The ARN of the elf-reader user", help: "Copied from the user summary in IAM.", pattern: "^arn:aws:iam::\\d{12}:user/(?:[\\w+=,.@-]+/)*elf-reader$", example: "arn:aws:iam::123456789012:user/elf-reader" },
      { id: "denied", label: "The action name from the access-denied message", help: "Looks like service:Action.", pattern: "^[a-z0-9-]+:[A-Z][A-Za-z0-9]+$", example: "s3:CreateBucket" },
    ],
    trackB: {
      intro: "No account or card today? No problem. An elf ran these commands as a limited user. Read the output and answer like an investigator.",
      exhibitTitle: "Terminal output from the workshop",
      exhibit: `$ aws sts get-caller-identity
{
    "UserId": "AIDAEXAMPLEELF00001",
    "Account": "111122223333",
    "Arn": "arn:aws:iam::111122223333:user/elf-reader"
}

$ aws iam list-attached-user-policies --user-name elf-reader
{
    "AttachedPolicies": [
        {
            "PolicyName": "AmazonS3ReadOnlyAccess",
            "PolicyArn": "arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess"
        }
    ]
}

$ aws s3 mb s3://santa-gift-list-2026
make_bucket failed: s3://santa-gift-list-2026 An error occurred
(AccessDenied) when calling the CreateBucket operation:
User: arn:aws:iam::111122223333:user/elf-reader is not
authorized to perform: s3:CreateBucket on resource:
"arn:aws:s3:::santa-gift-list-2026" because no
identity-based policy allows the s3:CreateBucket action`,
      questions: [
        {
          id: "who",
          prompt: "Who is running these commands?",
          options: [
            { id: "a", text: "The IAM user elf-reader in account 111122223333." },
            { id: "b", text: "The root user of account 111122223333." },
            { id: "c", text: "An AWS employee." },
          ],
          answerId: "a",
          explanation: "The Arn from get-caller-identity names the IAM user elf-reader.",
        },
        {
          id: "why",
          prompt: "Why did creating the bucket fail?",
          options: [
            { id: "a", text: "The only attached policy allows reading S3, and anything not allowed is denied." },
            { id: "b", text: "The bucket name is not allowed." },
            { id: "c", text: "The Region is wrong." },
          ],
          answerId: "a",
          explanation: "The error says no identity-based policy allows s3:CreateBucket. Read-only access doesn't include creating.",
        },
        {
          id: "fix",
          prompt: "The elf now genuinely needs to create this one bucket. What is the least-privilege fix?",
          options: [
            { id: "a", text: "Add a policy allowing s3:CreateBucket on just that bucket." },
            { id: "b", text: "Attach AdministratorAccess to elf-reader." },
            { id: "c", text: "Give the elf the root access keys." },
          ],
          answerId: "a",
          explanation: "Grant the single action on the single resource. Nothing more.",
        },
      ],
    },
  },
  glossary: [
    { term: "Region", text: "A geographic area where AWS has several isolated data-centre groups (AZs). Example: Africa (Cape Town)." },
    { term: "Availability Zone (AZ)", text: "One or more data centres in a Region with separate power and networking. Using two AZs protects you from one failing." },
    { term: "Edge location", text: "A site close to users that caches content so it loads faster." },
    { term: "ARN", text: "Amazon Resource Name: the full unique name of an AWS resource, starting with arn:aws:." },
    { term: "Least privilege", text: "Give each person or program only the permissions its job needs, nothing more." },
    { term: "MFA", text: "Multi-factor authentication: a second proof, like a code from an app, on top of your password." },
    { term: "Access key", text: "A long-term key pair that lets programs call AWS. Keep them out of code, and never create one for root." },
  ],
};
