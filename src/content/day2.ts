import type { DayContent } from "./types";

export const day2: DayContent = {
  day: 2,
  story: {
    title: "The Great Gift-List Flood",
    paragraphs: [
      "Word got out that Santa is on AWS, and the workshop is drowning in files: children's letters, toy photos, the elves' shared design folders, and 40 years of old naughty-or-nice records. An elf saved everything on one server's disk, and when that server was resized the toy photos almost vanished. Santa wants every kind of file in the right home: fast where it must be fast, cheap where it can wait, and shared where the whole team needs it.",
      "Once the files are safe, the toy-order website still needs something better than a laptop to run on.",
    ],
    cloudy: [
      "Welcome to the Storage Kingdom! Storage isn't one thing. There's object, block, file, archive and hybrid. Each has a different job.",
      "Today's big question: is this data a whole file you fetch, a disk for one server, or a folder many servers share?",
      "In the lab, you'll host a real web page from an S3 bucket, then clean it up like a pro.",
    ],
  },
  services: [
    {
      id: "s3",
      name: "Amazon S3",
      character: "s3",
      job: "Object storage: keeps any number of files (objects) in buckets, each reached by a key over the internet or inside AWS.",
      useWhen: "You store whole files such as images, videos, backups, logs or a static website, and want them durable and widely reachable.",
      avoidWhen: "Don't use it as a disk an operating system boots from, or for a database that edits small parts of files constantly.",
      example: "An e-commerce site stores every product photo in S3 for its Black Friday flash sale, so thousands of shoppers load images without touching the web servers.",
      info: "S3 has storage classes for different access patterns: Standard for frequent access, Intelligent-Tiering when you don't know the pattern, Standard-IA and One Zone-IA for less frequent access, and the Glacier classes for archives. Versioning keeps old copies when a file is overwritten or deleted. Lifecycle rules move or expire objects automatically. Block Public Access is on by default for new buckets and stops accidental public sharing. Bucket policies are JSON rules on the bucket itself.",
    },
    {
      id: "glacier",
      name: "S3 Glacier storage classes",
      character: "glacier",
      job: "Archive storage classes inside S3 for data you must keep but rarely read.",
      useWhen: "You must keep records for years, such as statements or old footage, and can wait for retrieval when you do need them.",
      avoidWhen: "Don't put data there that users need instantly every day, unless you choose the Instant Retrieval class on purpose.",
      example: "A Nigerian bank keeps years of customer statements for the regulator in Glacier Deep Archive, because they are almost never opened.",
      info: "There are three Glacier classes: Instant Retrieval (rarely accessed, but returned in milliseconds), Flexible Retrieval (minutes to hours), and Deep Archive (the lowest-cost option, with longer retrieval times). Check the S3 pricing page for current retrieval times, minimum storage durations and costs.",
    },
    {
      id: "ebs",
      name: "Amazon EBS",
      character: "ebs",
      job: "Block storage: a virtual hard drive attached to an EC2 server in one Availability Zone.",
      useWhen: "A single server needs a fast, low-latency disk for its operating system or a self-managed database.",
      avoidWhen: "Don't use it when many servers across AZs must share the same files. That's a file-storage job.",
      example: "A fintech runs its self-managed payment database on an EC2 server with a provisioned-IOPS EBS volume for steady, fast reads and writes.",
      info: "An EBS volume lives in one AZ and normally attaches to one instance in that AZ (a few volume types support limited multi-attach). Snapshots back up volumes and can be used to create new volumes, even in another AZ or Region. Volume types trade off cost against performance.",
    },
    {
      id: "efs",
      name: "Amazon EFS",
      character: "efs",
      job: "File storage: a shared, elastic network file system that many Linux servers can mount at the same time.",
      useWhen: "Several servers, even in different AZs, must read and write the same folder.",
      avoidWhen: "Don't use it for Windows file shares (look at FSx) or as cheap long-term archive.",
      example: "A university portal runs web servers in two AZs that all save uploaded passport photos into the same EFS folder.",
      info: "EFS uses the NFS protocol, grows and shrinks automatically as you add and remove files, and can be reached from many instances and AZs. It also offers storage classes and lifecycle management for files that go cold.",
    },
    {
      id: "fsx",
      name: "Amazon FSx",
      character: "fsx",
      job: "Fully managed file systems built on popular technologies: Windows File Server, Lustre, NetApp ONTAP and OpenZFS.",
      useWhen: "You need a specific file system: Windows shares with Active Directory, very fast storage for high-performance computing, or features from NetApp or ZFS.",
      avoidWhen: "Don't pick it for simple Linux sharing where EFS is enough, or to store web images that belong in S3.",
      example: "A Lagos law firm moves its Windows shared drive to FSx for Windows File Server, so staff keep their familiar mapped drive and permissions.",
      info: "FSx for Windows File Server speaks SMB and integrates with Microsoft Active Directory. FSx for Lustre is built for compute-heavy work such as machine learning and simulations and can link to S3. FSx for NetApp ONTAP and FSx for OpenZFS bring those storage systems as managed services.",
    },
    {
      id: "storage-gateway",
      name: "AWS Storage Gateway",
      character: "storagegateway",
      job: "Hybrid storage: connects servers in your own building to cloud storage, keeping a local cache.",
      useWhen: "You keep on-premises servers but want their files, volumes or tape backups stored in AWS.",
      avoidWhen: "Don't use it if everything already runs in AWS, or for a one-time bulk move of huge data over slow internet.",
      example: "A hospital in Ibadan keeps its local systems but uses a File Gateway so scanned records are saved to S3 automatically.",
      info: "Storage Gateway comes in types such as S3 File Gateway (files as S3 objects), Volume Gateway (block volumes backed up to AWS) and Tape Gateway (virtual tapes for existing backup software). It runs as a virtual machine or appliance on your site. Check the product page for the currently offered gateway types.",
    },
    {
      id: "snow",
      name: "AWS Snow Family",
      character: "snow",
      job: "Rugged physical devices that AWS ships to you to move large amounts of data offline, and to compute at the edge.",
      useWhen: "You have a very large amount of data and the internet would take too long, or you work somewhere with little or no connectivity.",
      avoidWhen: "Don't use it for small or ongoing transfers that a good internet link (or AWS DataSync) can handle.",
      example: "A Nigerian TV station with decades of archived footage and a slow link loads it onto a Snowball device and ships it to AWS.",
      info: "You order a device, copy data onto it on site, ship it back, and AWS loads the data into S3. The device range has changed over time, so check the AWS Snow Family page for the devices currently offered and their capacity.",
    },
  ],
  showdown: {
    intro: "Object vs block vs file, plus archive and hybrid. Same goal (keep data safe), totally different shapes.",
    factors: ["Storage type", "Who uses it", "Shared by many servers?", "Best for"],
    rows: [
      { serviceId: "s3", values: ["Object", "Apps and users over HTTP(S)", "Yes, by any authorised app", "Files, media, backups, static sites"] },
      { serviceId: "glacier", values: ["Object (archive)", "Apps via S3", "Yes, via S3", "Long-term records you rarely read"] },
      { serviceId: "ebs", values: ["Block", "One EC2 instance (in one AZ)", "Usually no", "OS disks, single-server databases"] },
      { serviceId: "efs", values: ["File (NFS)", "Many Linux servers", "Yes, across AZs", "Shared folders for Linux apps"] },
      { serviceId: "fsx", values: ["File (SMB, Lustre, ONTAP, ZFS)", "Windows, HPC or specialist apps", "Yes", "Windows shares, high-performance computing"] },
      { serviceId: "storage-gateway", values: ["Hybrid (file, volume, tape)", "On-premises servers", "Yes, on site", "Linking your building to cloud storage"] },
      { serviceId: "snow", values: ["Physical device", "You, on site", "Not applicable", "Huge offline transfers, remote sites"] },
    ],
    scene: {
      title: "Classroom: Who Gets the Flash-Sale Job?",
      setting: "Teacher Cloudy asks: an e-commerce flash sale needs product photos, a checkout database disk, and a shared folder for three web servers. Who does what?",
      lines: [
        { serviceId: "ebs", text: "I'll be the database disk! One server, super-fast. Just don't ask me to be shared by everybody." },
        { serviceId: "efs", text: "Shared folders are my thing. All three web servers can mount me at once, in different AZs." },
        { serviceId: "glacier", text: "Can I hold the photos? I'll keep them safe for years..." },
        { serviceId: "s3", text: "Sorry Glacier, shoppers need those photos instantly. Photos are objects. That's my job, and I can handle the crowd." },
      ],
      verdict: "Verdict: S3 for photos, EBS for the database disk, EFS for the shared folder. Glacier waits for the old invoices.",
    },
  },
  puzzles: [
    {
      id: "d2-photos-lifecycle",
      type: "scenario",
      points: 10,
      prompt: "The university portal collects millions of student passport photos. They're viewed a lot in the first month of the semester, rarely after that, and must be kept for years. What's the best plan?",
      options: [
        { id: "a", text: "Store them in S3 Standard, with a lifecycle rule that moves them to colder classes as they age." },
        { id: "b", text: "Store them straight in Glacier Deep Archive to save the most money." },
        { id: "c", text: "Keep them on one large EBS volume attached to the web server." },
        { id: "d", text: "Keep them on EFS forever, because many servers might need them." },
      ],
      answerId: "a",
      hint: "The access pattern changes over time. One feature follows that change automatically.",
      explanation: "S3 Standard serves the busy first month, and a lifecycle rule moves photos to cheaper classes as they cool down. Deep Archive from day one would make students wait during the busy month. One EBS volume ties all photos to one server in one AZ. EFS works for shared folders, but keeping cold photos there for years is the wrong tool when S3 lifecycle exists.",
    },
    {
      id: "d2-db-disk",
      type: "scenario",
      points: 10,
      prompt: "A fintech runs its own payment database on a single EC2 server. It needs a disk with low, steady latency for many small reads and writes. Which storage fits?",
      options: [
        { id: "a", text: "An EBS volume attached to the server." },
        { id: "b", text: "An S3 bucket mounted as the database folder." },
        { id: "c", text: "S3 Glacier Flexible Retrieval." },
        { id: "d", text: "A Snowball device in the server room." },
      ],
      answerId: "a",
      hint: "Databases edit small blocks again and again. Which storage type works in blocks?",
      explanation: "EBS is block storage built to be a server's disk, with volume types for steady performance. S3 stores whole objects over an API, so it's not a disk for a database that changes small parts constantly. Glacier is for archives, with slow retrieval. Snow devices are for moving data, not serving a live database.",
    },
    {
      id: "d2-match",
      type: "match",
      points: 12,
      prompt: "Match each storage service to the workshop job it fits best.",
      pairs: [
        { id: "efs", service: "Amazon EFS", scenario: "Ten Linux web servers in different AZs must all read and write the same uploads folder." },
        { id: "fsx", service: "FSx for Windows File Server", scenario: "The accounts office's Windows apps need a shared drive with Active Directory permissions." },
        { id: "sgw", service: "Storage Gateway", scenario: "A bank keeps its on-site servers but wants their file backups to land in AWS automatically." },
        { id: "snow", service: "Snow Family", scenario: "A TV station has a huge footage archive and an internet link that would take months." },
        { id: "deep", service: "S3 Glacier Deep Archive", scenario: "Statements must be kept for many years for the regulator and are almost never read." },
      ],
      hint: "Look for the keywords: Linux and many servers, Windows, on-site, huge and slow internet, almost never read.",
      explanation: "EFS is shared NFS storage for many Linux servers across AZs. FSx for Windows File Server gives SMB shares with Active Directory. Storage Gateway links on-site servers to AWS storage. Snow devices move huge data offline when the network is too slow. Deep Archive is the lowest-cost class for data you rarely or never read.",
    },
    {
      id: "d2-spot-ebs",
      type: "spot-mistake",
      points: 10,
      prompt: "This toy-shop design runs web servers in two AZs. One component is the wrong storage choice. Tap it.",
      hotspots: [
        { id: "users", label: "Shoppers", x: 240, y: 30 },
        { id: "lb", label: "Load balancer", x: 240, y: 95 },
        { id: "web-a", label: "Web server (AZ a)", x: 110, y: 160 },
        { id: "web-b", label: "Web server (AZ b)", x: 370, y: 160 },
        { id: "shared-ebs", label: "1 EBS vol, shared", x: 240, y: 230 },
        { id: "s3", label: "S3 photos", x: 410, y: 230 },
      ],
      links: [["users", "lb"], ["lb", "web-a"], ["lb", "web-b"], ["web-a", "shared-ebs"], ["web-b", "shared-ebs"], ["web-b", "s3"]],
      wrongHotspotId: "shared-ebs",
      hint: "Which storage lives in a single AZ?",
      explanation: "An EBS volume lives in one AZ and is meant for one server, so web servers in two AZs can't share it as a common folder. Use EFS for a shared folder across AZs. The load balancer, web servers in two AZs and S3 for photos are all good choices.",
    },
    {
      id: "d2-lifecycle-order",
      type: "order",
      points: 10,
      prompt: "An e-commerce invoice ages over 10 years. Put its lifecycle stages in order, from first saved to finally removed.",
      steps: [
        "S3 Standard: customers download it often in the first weeks.",
        "S3 Standard-IA: occasional downloads for returns and disputes.",
        "S3 Glacier Flexible Retrieval: kept for audits, rarely needed.",
        "S3 Glacier Deep Archive: kept only because the law says so.",
        "Expire: the lifecycle rule deletes it after the legal period.",
      ],
      hint: "Each stage is colder (cheaper to store, slower or costlier to read) than the last.",
      explanation: "Lifecycle rules move objects from hot to cold as access drops: Standard, then Infrequent Access, then Glacier Flexible Retrieval, then Deep Archive, and finally an expiration action deletes them when the retention period ends.",
    },
    {
      id: "d2-cli-snippet",
      type: "snippet",
      points: 10,
      prompt: "Finish the elf's commands: upload only the changed files of the website folder, then turn on the feature that keeps old copies when files are overwritten.",
      template: `# Upload the site folder, copying only new or changed files
aws s3 {{cmd}} ./site s3://santa-site-2026

# Keep previous copies when an elf overwrites a file
aws s3api put-bucket-{{feature}} --bucket santa-site-2026 \\
  --versioning-configuration Status=Enabled`,
      blanks: [
        { id: "cmd", accepted: ["sync"] },
        { id: "feature", accepted: ["versioning"] },
      ],
      hint: "One command makes the destination match the source. The other feature's name is in the flag below it.",
      explanation: "aws s3 sync copies only files that are new or changed, unlike cp, which copies whatever you name. put-bucket-versioning with Status=Enabled turns on versioning, so overwritten or deleted objects keep their earlier versions.",
    },
    {
      id: "d2-public-records",
      type: "scenario",
      points: 10,
      prompt: "An intern wants to share one PDF of student records from a private bucket with a single lecturer for a day. What's the safest choice?",
      options: [
        { id: "a", text: "Keep the bucket private and send a presigned URL that expires." },
        { id: "b", text: "Turn off Block Public Access and make the bucket public." },
        { id: "c", text: "Send the lecturer the intern's access keys." },
        { id: "d", text: "Move the PDF to Glacier so it's harder to find." },
      ],
      answerId: "a",
      hint: "You want temporary access to one file, not permanent access to everything.",
      explanation: "A presigned URL gives time-limited access to one object while the bucket stays private. Making the bucket public exposes every record to anyone. Sharing access keys hands over the intern's whole identity. Glacier changes cost and retrieval speed, not who can access the file.",
    },
    {
      id: "d2-boss",
      type: "boss",
      points: 20,
      prompt: "MINI BOSS: The streaming platform. A Lagos streaming start-up needs two storage decisions before launch night.",
      hint: "Think about where the data comes from: one is in the cloud, one is in the office.",
      explanation: "Thumbnails are small objects read millions of times, so S3 Standard (often behind CloudFront) is the right fit. Archiving would make viewers wait, and EBS ties files to one server. The office NAS needs a hybrid link that keeps working with local systems, which is Storage Gateway's job. Snow devices are for one-off huge moves, and EFS is for servers inside AWS.",
      parts: [
        {
          id: "d2-boss-a",
          type: "scenario",
          points: 0,
          prompt: "Video thumbnails are viewed millions of times a day by fans across Nigeria. Where should they live?",
          options: [
            { id: "a", text: "S3 Standard, served to viewers through CloudFront." },
            { id: "b", text: "S3 Glacier Deep Archive." },
            { id: "c", text: "An EBS volume on one web server." },
          ],
          answerId: "a",
          explanation: "Hot, small objects for many users: S3 Standard plus edge caching.",
        },
        {
          id: "d2-boss-b",
          type: "scenario",
          points: 0,
          prompt: "The editing office keeps its local file server, but every night's edits must be stored in AWS with a local cache. What connects them?",
          options: [
            { id: "a", text: "AWS Storage Gateway (S3 File Gateway)." },
            { id: "b", text: "Order a Snow device every night." },
            { id: "c", text: "Amazon EFS mounted only inside AWS." },
          ],
          answerId: "a",
          explanation: "Ongoing hybrid storage with a local cache is Storage Gateway.",
        },
      ],
    },
  ],
  lab: {
    outcome: "A notice board hosted on S3",
    title: "Lab: Host the workshop's notice board on S3",
    intro: "You'll create a bucket, host a one-page website from it, prove it works, then delete everything.",
    safety: "This lab uses very little storage and traffic, but you are responsible for your account. Check the current AWS Free Tier page and the Amazon S3 pricing page on aws.amazon.com before you start, and always finish the cleanup.",
    steps: [
      { text: "Open S3 and create a general purpose bucket with a unique, lowercase name such as santa-board-yourname-2026, in a Region near you. Leave the other settings at their defaults.", expect: "Your bucket appears in the bucket list." },
      { text: "On your computer, create a file named index.html containing: <h1>Santa's Workshop is open!</h1>. Upload it to the bucket.", expect: "index.html is listed under Objects." },
      { text: "In the bucket's Properties tab, find Static website hosting, enable it, and set the index document to index.html.", expect: "A Bucket website endpoint URL is shown in that section." },
      { text: "In the Permissions tab, edit Block public access for this bucket only and turn it off. Read the warning carefully: this is only for this practice page.", expect: "The bucket's Block public access settings show Off." },
      { text: "Still in Permissions, add a bucket policy that allows everyone the s3:GetObject action on arn:aws:s3:::YOUR-BUCKET/* (replace YOUR-BUCKET with your bucket's name).", expect: "The bucket is labelled as publicly accessible." },
      { text: "Open the website endpoint URL in your browser.", expect: "Your heading, Santa's Workshop is open!, on the page. A 403 error means the policy or Block Public Access step needs another look." },
      { text: "Open the index.html object and copy its ARN from the object overview.", expect: "Something like arn:aws:s3:::your-bucket/index.html." },
    ],
    cleanup: [
      "Delete the object index.html (empty the bucket).",
      "Delete the bucket itself.",
      "Confirm the bucket no longer appears in your S3 bucket list.",
    ],
    verify: [
      { id: "bucket", label: "Your bucket name", help: "3-63 characters: lowercase letters, numbers, dots and hyphens, starting and ending with a letter or number.", pattern: "^(?!xn--)(?!.*\\.\\.)[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$", example: "santa-board-ada-2026" },
      { id: "endpoint", label: "Your bucket website endpoint URL", help: "From Properties > Static website hosting.", pattern: "^https?://[a-z0-9.-]+\\.s3-website[.-][a-z0-9-]+\\.amazonaws\\.com/?$", example: "http://santa-board-ada-2026.s3-website.eu-west-2.amazonaws.com" },
      { id: "arn", label: "The ARN of index.html", help: "From the object overview.", pattern: "^arn:aws:s3:::[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]/index\\.html$", example: "arn:aws:s3:::santa-board-ada-2026/index.html" },
    ],
    trackB: {
      intro: "No account today? An elf tried to publish the toy catalogue from S3 and got stuck. Investigate their terminal.",
      exhibitTitle: "Terminal output from the toy catalogue elf",
      exhibit: `$ aws s3api get-bucket-website --bucket elf-toy-catalogue
{
    "IndexDocument": {
        "Suffix": "index.html"
    }
}

$ aws s3api get-public-access-block --bucket elf-toy-catalogue
{
    "PublicAccessBlockConfiguration": {
        "BlockPublicAcls": true,
        "IgnorePublicAcls": true,
        "BlockPublicPolicy": true,
        "RestrictPublicBuckets": true
    }
}

$ curl -I http://elf-toy-catalogue.s3-website.af-south-1.amazonaws.com
HTTP/1.1 403 Forbidden`,
      questions: [
        {
          id: "cause",
          prompt: "Website hosting is turned on. Why do visitors still get 403 Forbidden?",
          options: [
            { id: "a", text: "Block Public Access is fully on, so the bucket can't be read publicly." },
            { id: "b", text: "The index document is missing from the configuration." },
            { id: "c", text: "The bucket is in the wrong storage class." },
          ],
          answerId: "a",
          explanation: "All four Block Public Access settings are true, which blocks public policies and access.",
        },
        {
          id: "region",
          prompt: "Which Region is this bucket in?",
          options: [
            { id: "a", text: "af-south-1, Africa (Cape Town)." },
            { id: "b", text: "us-east-1, N. Virginia." },
            { id: "c", text: "You can't tell from this output." },
          ],
          answerId: "a",
          explanation: "The website endpoint contains the Region code af-south-1.",
        },
        {
          id: "better",
          prompt: "For a real production site, which approach keeps the bucket private and still serves the page?",
          options: [
            { id: "a", text: "Put CloudFront in front, with origin access control so only CloudFront can read the bucket." },
            { id: "b", text: "Make the bucket public and hope nobody uploads anything." },
            { id: "c", text: "Copy the files to an EBS volume." },
          ],
          answerId: "a",
          explanation: "CloudFront with origin access control serves content publicly while the bucket itself stays private.",
        },
      ],
    },
  },
  glossary: [
    { term: "Object storage", text: "Stores whole files (objects) with a key and metadata. You get or put the whole object. Example: S3." },
    { term: "Block storage", text: "A raw disk split into blocks, used by one server's operating system. Example: EBS." },
    { term: "File storage", text: "A shared folder system that many servers mount with protocols like NFS or SMB. Examples: EFS, FSx." },
    { term: "Bucket", text: "A container for objects in S3. Its name must be unique across all AWS accounts." },
    { term: "Storage class", text: "An S3 tier that trades storage cost against how quickly and cheaply you can read data." },
    { term: "Lifecycle rule", text: "An automatic rule that moves objects to other storage classes or deletes them as they age." },
    { term: "Versioning", text: "Keeps every version of an object, so overwrites and deletes can be undone." },
    { term: "Presigned URL", text: "A link that gives time-limited access to one private object." },
    { term: "Block Public Access", text: "S3 settings that stop buckets and objects being made public by accident. On by default for new buckets." },
  ],
};
