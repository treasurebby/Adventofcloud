import type { DayContent } from "./types";

export const day5: DayContent = {
  day: 5,
  story: {
    title: "Someone Left the North Pole Gate Open",
    paragraphs: [
      "The workshop's database server has a public IP address and every port open, and this morning strangers were knocking on it from all over the world. Meanwhile, kids in Kano say the toy catalogue takes forever to load, and the website has no proper address.",
      "Your mission: build a private network with public and private areas, put guards on the doors, and give the website a fast, friendly front.",
      "Even with the gates shut, there's a password somewhere it shouldn't be.",
    ],
    cloudy: [
      "Welcome to Network North Pole! A VPC is your own private estate inside AWS, and you decide the streets and the gates.",
      "Public subnets face the internet. Private subnets don't. Security groups are the bouncers at each door.",
      "In the lab you'll explore your default VPC and create a security group with exactly one rule.",
    ],
  },
  services: [
    {
      id: "vpc",
      name: "Amazon VPC",
      character: "vpc",
      job: "Your own private, isolated network inside an AWS Region.",
      useWhen: "Always, really: servers, databases and containers live inside a VPC, and you design its address range and layout.",
      avoidWhen: "Don't put everything in public subnets because it's easier. Databases belong in private ones.",
      example: "A bank creates a VPC with public subnets for its load balancer and private subnets for app servers and databases.",
      info: "A VPC spans all the AZs in a Region and has an IP address range (CIDR block) such as 10.0.0.0/16. Every account gets a default VPC in each Region so you can start quickly.",
    },
    {
      id: "subnets",
      name: "Subnets and route tables",
      character: "subnet",
      job: "Subnets divide a VPC into smaller ranges in one AZ. Route tables decide where their traffic goes.",
      useWhen: "Split your network into public subnets (route to an internet gateway) and private subnets (no direct internet route).",
      avoidWhen: "Don't put all subnets in one AZ, or one failure takes everything out.",
      example: "A school portal uses one public and one private subnet in each of two AZs.",
      info: "A subnet is 'public' only because its route table sends 0.0.0.0/0 (all internet traffic) to an internet gateway. Each subnet lives in exactly one AZ.",
    },
    {
      id: "security-groups",
      name: "Security groups and network ACLs",
      character: "sg",
      job: "Firewalls. Security groups guard each resource. Network ACLs guard each subnet.",
      useWhen: "Allow only the traffic each resource needs, such as HTTPS to the load balancer and the database port only from the app servers.",
      avoidWhen: "Never open SSH (22) or database ports to 0.0.0.0/0 (the whole internet).",
      example: "A fintech's database security group allows port 5432 only from the app servers' security group, nothing else.",
      info: "Security groups are stateful (replies are allowed automatically) and only have allow rules. Network ACLs are stateless, apply to a whole subnet, and can have allow and deny rules.",
    },
    {
      id: "gateways",
      name: "Internet and NAT gateways",
      character: "natgw",
      job: "An internet gateway connects public subnets to the internet. A NAT gateway lets private servers reach out without being reachable.",
      useWhen: "Public web servers or load balancers need an internet gateway. Private servers that download updates need a NAT gateway.",
      avoidWhen: "Don't give private servers public IPs just so they can download updates. Use NAT instead.",
      example: "Private app servers in a VPC download security patches through a NAT gateway, but no one on the internet can start a connection to them.",
      info: "A NAT gateway sits in a public subnet, and private subnets route 0.0.0.0/0 to it. NAT gateways are charged per hour and per amount of data, so check the VPC pricing page.",
    },
    {
      id: "elb",
      name: "Elastic Load Balancing",
      character: "elb",
      job: "Spreads incoming traffic across healthy targets in several AZs.",
      useWhen: "You have more than one server or container and want one entry point that skips unhealthy targets.",
      avoidWhen: "Don't point users at a single server's IP when you have several servers.",
      example: "An e-commerce site puts an Application Load Balancer in front of EC2 instances in two AZs.",
      info: "Application Load Balancers work with HTTP and HTTPS and can route by path. Network Load Balancers handle very high-speed TCP and UDP traffic. Health checks stop traffic going to broken targets.",
    },
    {
      id: "route53",
      name: "Amazon Route 53",
      character: "route53",
      job: "AWS's DNS service: it turns names like shop.example.com into addresses, and can route by health or location.",
      useWhen: "You need a domain name for your app, or want to fail over to a backup site when the main one is unhealthy.",
      avoidWhen: "Don't hard-code IP addresses in apps or adverts. Use names.",
      example: "A Lagos start-up points shop.example.ng at its load balancer with a Route 53 alias record.",
      info: "Route 53 can register domains, host DNS zones, and run health checks. Routing policies include simple, weighted, latency-based, failover and geolocation.",
    },
    {
      id: "cloudfront",
      name: "Amazon CloudFront",
      character: "cloudfront",
      job: "A content delivery network that caches your content at edge locations close to users.",
      useWhen: "Users in many places need images, video, web pages or APIs to load fast.",
      avoidWhen: "Don't expect it to replace your origin. It caches copies; the real content still lives in S3 or on your servers.",
      example: "A Nigerian streaming platform serves videos through CloudFront so viewers in Kano and Port Harcourt get nearby copies.",
      info: "CloudFront fetches from an origin (S3, a load balancer or any web server) and caches at edge locations. It works with HTTPS and AWS WAF.",
    },
  ],
  showdown: {
    intro: "The Network family are all about where traffic may go. Each guards or guides a different part of the journey.",
    factors: ["Where it works", "What it controls", "Picture it as"],
    rows: [
      { serviceId: "vpc", values: ["One Region", "Your whole private network", "The estate wall"] },
      { serviceId: "subnets", values: ["One AZ each", "Ranges and their routes", "Streets inside the estate"] },
      { serviceId: "security-groups", values: ["Resource or subnet", "Which traffic is allowed in or out", "Bouncers at each door"] },
      { serviceId: "gateways", values: ["Edge of the VPC", "Paths to and from the internet", "The main gate and a one-way exit"] },
      { serviceId: "elb", values: ["Across AZs", "Which healthy server gets each request", "A traffic warden"] },
      { serviceId: "route53", values: ["Global", "Which address a name points to", "The signpost"] },
      { serviceId: "cloudfront", values: ["Edge locations worldwide", "Cached copies near users", "Corner shops stocking your goods"] },
    ],
    scene: {
      title: "Neighbourhood Meeting: The Database Was Public",
      setting: "The estate holds an emergency meeting after strangers found the database online.",
      lines: [
        { serviceId: "subnets", text: "The database was in a public street. My route table sent it straight to the internet gateway." },
        { serviceId: "security-groups", text: "And my guest list said 0.0.0.0/0, which means everyone. I had no choice." },
        { serviceId: "gateways", text: "Move it to a private street. If it needs updates, my NAT friend lets it go out, but nobody gets in." },
        { serviceId: "vpc", text: "From today: public subnets for the load balancer, private subnets for apps and data." },
      ],
      verdict: "Verdict: databases in private subnets, tight security groups, and only the load balancer facing the internet.",
    },
  },
  puzzles: [
    {
      id: "d5-db-placement",
      type: "scenario",
      points: 10,
      prompt: "A fintech's PostgreSQL database should never be reachable from the internet, but its app servers must reach it. Where should it go?",
      options: [
        { id: "a", text: "A private subnet, with a security group allowing only the app servers' security group." },
        { id: "b", text: "A public subnet with a public IP, protected by a strong password." },
        { id: "c", text: "Behind CloudFront." },
        { id: "d", text: "Any subnet, with the security group open to 0.0.0.0/0 on port 5432." },
      ],
      answerId: "a",
      hint: "Keep it off the internet entirely, then allow only who needs it.",
      explanation: "A private subnet has no route from the internet, and a security group that only trusts the app servers limits who can connect. A public IP with a password still exposes it to the world. CloudFront caches web content; it isn't a database shield. Opening 5432 to 0.0.0.0/0 invites every scanner online.",
    },
    {
      id: "d5-updates",
      type: "scenario",
      points: 10,
      prompt: "App servers in private subnets need to download security updates from the internet, but must not accept connections from it. What do you add?",
      options: [
        { id: "a", text: "A NAT gateway in a public subnet, with private subnets routing internet traffic to it." },
        { id: "b", text: "Public IP addresses on every app server." },
        { id: "c", text: "A second VPC." },
        { id: "d", text: "A Route 53 record for each server." },
      ],
      answerId: "a",
      hint: "You want a one-way door: out yes, in no.",
      explanation: "A NAT gateway lets private servers start outbound connections while blocking inbound ones. Public IPs would make servers reachable. Another VPC doesn't add internet access. DNS records name things; they don't open network paths.",
    },
    {
      id: "d5-match",
      type: "match",
      points: 12,
      prompt: "Match each networking service to the job it fits best.",
      pairs: [
        { id: "r53", service: "Amazon Route 53", scenario: "Point shop.example.ng at the load balancer and fail over to a backup site if it goes down." },
        { id: "cf", service: "Amazon CloudFront", scenario: "Make catalogue images load fast for kids in Kano, Enugu and Accra." },
        { id: "elb", service: "Elastic Load Balancing", scenario: "Share incoming requests across four web servers and skip the unhealthy one." },
        { id: "sg", service: "Security group", scenario: "Allow port 443 into the web servers and nothing else." },
      ],
      hint: "Names, nearby copies, sharing traffic, and a door guard.",
      explanation: "Route 53 handles names and DNS failover. CloudFront caches content near users. A load balancer spreads requests across healthy targets. A security group is a per-resource firewall listing allowed traffic.",
    },
    {
      id: "d5-spot",
      type: "spot-mistake",
      points: 10,
      prompt: "Here is the workshop's network. One rule is dangerous. Tap it.",
      hotspots: [
        { id: "igw", label: "Internet gateway", x: 70, y: 50 },
        { id: "alb", label: "ALB: 443 from all", x: 230, y: 50 },
        { id: "app", label: "App: 8080 from ALB", x: 400, y: 50 },
        { id: "nat", label: "NAT gateway", x: 70, y: 200 },
        { id: "ssh", label: "SSH 22 from 0.0.0.0/0", x: 230, y: 200 },
        { id: "db", label: "DB: 5432 from App", x: 400, y: 200 },
      ],
      links: [["igw", "alb"], ["alb", "app"], ["app", "db"], ["nat", "app"], ["ssh", "app"]],
      wrongHotspotId: "ssh",
      hint: "Which port is open to the entire internet, and does it need to be?",
      explanation: "SSH open to 0.0.0.0/0 lets anyone on the internet try to log in to the servers. Use Systems Manager Session Manager or limit SSH to a known IP. HTTPS from everyone to the load balancer is normal. The app only trusting the ALB and the database only trusting the app is the right layered design.",
    },
    {
      id: "d5-order",
      type: "order",
      points: 10,
      prompt: "A user in Abuja types shop.example.ng. Put the journey of their request in order.",
      steps: [
        "Route 53 answers the DNS lookup for shop.example.ng.",
        "The request reaches the nearest CloudFront edge location.",
        "On a cache miss, CloudFront forwards it to the load balancer.",
        "The load balancer sends it to a healthy app server in a private subnet.",
        "The app server reads the order from the database in another private subnet.",
      ],
      hint: "Name first, then the nearest edge, then into the VPC.",
      explanation: "DNS turns the name into an address first. CloudFront serves from the edge if it can. Otherwise it goes to the origin, the load balancer, which passes it to a healthy server, which in turn talks to the database.",
    },
    {
      id: "d5-snippet",
      type: "snippet",
      points: 10,
      prompt: "Complete the security group rule so the web servers accept HTTPS from anywhere, and nothing else.",
      template: `aws ec2 authorize-security-group-ingress \\
  --group-id sg-0123abcd \\
  --protocol tcp \\
  --port {{port}} \\
  --cidr {{cidr}}`,
      blanks: [
        { id: "port", accepted: ["443"] },
        { id: "cidr", accepted: ["0.0.0.0/0"] },
      ],
      hint: "HTTPS has a well-known port. 'Anywhere' in IPv4 has a well-known CIDR.",
      explanation: "HTTPS uses port 443, and 0.0.0.0/0 means every IPv4 address. Opening 443 to everyone is right for a public website. Port 80 is plain HTTP, and port 22 is SSH, which should never be open to everyone.",
    },
    {
      id: "d5-public-subnet",
      type: "scenario",
      points: 10,
      prompt: "What actually makes a subnet 'public'?",
      options: [
        { id: "a", text: "Its route table sends 0.0.0.0/0 traffic to an internet gateway." },
        { id: "b", text: "Its name contains the word public." },
        { id: "c", text: "It's in the first AZ of the Region." },
        { id: "d", text: "It has a NAT gateway route." },
      ],
      answerId: "a",
      hint: "Look at where its traffic is routed.",
      explanation: "A subnet is public when its route table has a route to an internet gateway. The name doesn't matter, and neither does which AZ it's in. A route to a NAT gateway is what a private subnet uses for outbound-only access.",
    },
    {
      id: "d5-boss",
      type: "boss",
      points: 20,
      prompt: "MINI BOSS: The slow, exposed catalogue. Users far away wait ages for images, and the app servers have public IPs. Fix both.",
      hint: "One fix brings content closer. The other hides the servers.",
      explanation: "Put CloudFront in front so images are cached near users. Move the app servers into private subnets behind a load balancer, so only the load balancer faces the internet. A bigger server doesn't fix distance, and giving every server a public IP widens the attack surface.",
      parts: [
        {
          id: "d5-boss-a",
          type: "scenario",
          points: 0,
          prompt: "How do you make catalogue images load faster for distant users?",
          options: [
            { id: "a", text: "Serve them through CloudFront." },
            { id: "b", text: "Buy a bigger EC2 instance." },
            { id: "c", text: "Add more security group rules." },
            { id: "d", text: "Rename the bucket." },
          ],
          answerId: "a",
          explanation: "Cache at the edge, close to users.",
        },
        {
          id: "d5-boss-b",
          type: "scenario",
          points: 0,
          prompt: "How do you stop the app servers being directly reachable?",
          options: [
            { id: "a", text: "Move them into private subnets behind a load balancer in public subnets." },
            { id: "b", text: "Give them stronger passwords and keep the public IPs." },
            { id: "c", text: "Open SSH to everyone so admins can check them." },
            { id: "d", text: "Put them in the default VPC." },
          ],
          answerId: "a",
          explanation: "Only the load balancer should face the internet.",
        },
      ],
    },
  ],
  lab: {
    title: "Lab: Explore your VPC and build a tight security group",
    intro: "You'll find your default VPC and its subnets, then create a security group that allows HTTPS only, and delete it.",
    safety: "Viewing VPCs and creating a security group don't create running resources, but you are responsible for your account. Do not create a NAT gateway today: they are charged while they exist. Check the VPC pricing page on aws.amazon.com if unsure.",
    steps: [
      { text: "Sign in as your admin identity, pick your usual Region and open VPC.", expect: "The VPC dashboard." },
      { text: "Choose Your VPCs. Find the one marked Default VPC = Yes and copy its VPC ID.", expect: "A value starting with vpc-." },
      { text: "Choose Subnets and filter by that VPC. Note how many subnets there are and which AZ each one is in.", expect: "One default subnet per AZ." },
      { text: "Open one subnet, then its Route table tab. Find the route for 0.0.0.0/0 and see where it points.", expect: "A target starting with igw-, so it's a public subnet." },
      { text: "Go to Security groups and create one named santa-web in the default VPC. Add one inbound rule: HTTPS, source Anywhere-IPv4. Create it.", expect: "santa-web with a single inbound rule for port 443." },
      { text: "Copy the security group ID of santa-web.", expect: "A value starting with sg-." },
    ],
    cleanup: [
      "Delete the santa-web security group.",
      "Leave the default VPC and its subnets as they are. Don't delete them.",
    ],
    verify: [
      { id: "vpc", label: "Your default VPC ID", help: "Starts with vpc-.", pattern: "^vpc-[0-9a-f]{8,17}$", example: "vpc-0a1b2c3d4e5f67890" },
      { id: "igw", label: "The internet gateway ID from the route table", help: "Starts with igw-.", pattern: "^igw-[0-9a-f]{8,17}$", example: "igw-0123456789abcdef0" },
      { id: "sg", label: "The santa-web security group ID", help: "Starts with sg-.", pattern: "^sg-[0-9a-f]{8,17}$", example: "sg-0fedcba9876543210" },
    ],
    trackB: {
      intro: "No account today? An elf exported the workshop's security group rules. Find the problems.",
      exhibitTitle: "Security group export",
      exhibit: `GroupName: toyshop-app   (sg-0a11)
Inbound rules:
  tcp 8080   source sg-0b22 (toyshop-alb)
  tcp 22     source 0.0.0.0/0

GroupName: toyshop-db    (sg-0c33)
Inbound rules:
  tcp 5432   source 0.0.0.0/0

GroupName: toyshop-alb   (sg-0b22)
Inbound rules:
  tcp 443    source 0.0.0.0/0`,
      questions: [
        {
          id: "worst",
          prompt: "Which rule is the most dangerous?",
          options: [
            { id: "a", text: "Database port 5432 open to 0.0.0.0/0." },
            { id: "b", text: "Port 443 open on the load balancer." },
            { id: "c", text: "Port 8080 from the load balancer's group." },
          ],
          answerId: "a",
          explanation: "The database is reachable by anyone on the internet who can reach its address.",
        },
        {
          id: "dbfix",
          prompt: "What should the database rule's source be instead?",
          options: [
            { id: "a", text: "The app security group, sg-0a11." },
            { id: "b", text: "The load balancer group, sg-0b22." },
            { id: "c", text: "0.0.0.0/0, but with a better password." },
          ],
          answerId: "a",
          explanation: "Only the app servers talk to the database.",
        },
        {
          id: "ok",
          prompt: "Which rule is correct as it is?",
          options: [
            { id: "a", text: "443 from 0.0.0.0/0 on the load balancer." },
            { id: "b", text: "22 from 0.0.0.0/0 on the app servers." },
            { id: "c", text: "5432 from 0.0.0.0/0 on the database." },
          ],
          answerId: "a",
          explanation: "A public website's load balancer should accept HTTPS from everyone.",
        },
      ],
    },
  },
  glossary: [
    { term: "VPC", text: "Virtual Private Cloud: your isolated network in an AWS Region." },
    { term: "CIDR block", text: "A way of writing an IP address range, such as 10.0.0.0/16." },
    { term: "Public subnet", text: "A subnet whose route table sends internet traffic to an internet gateway." },
    { term: "Security group", text: "A stateful firewall attached to a resource, made of allow rules." },
    { term: "NAT gateway", text: "Lets private resources reach the internet without being reachable from it." },
    { term: "DNS", text: "The internet's phone book: it turns names into addresses." },
  ],
};
