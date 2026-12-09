export const serviceCategories = [
    {
      categoryLabel: 'Frontend',
      title: '🌐 FRONTEND DEVELOPMENT',
      services: [
        { name: 'Landing Page', description: 'Single-page responsive websites optimized for conversions', price: '$323', shortestTime: '1-2 days' },
        { name: 'Corporate Website', description: '5-10 page business websites with CMS integration', price: '$774', shortestTime: '5-7 days' },
        { name: 'Dashboard / Admin Panel', description: 'Custom admin interfaces with charts, tables, and user management', price: '$1,613', shortestTime: '10-12 days' },
        { name: 'Progressive Web App (PWA)', description: 'Installable, offline-capable web apps', price: '$1,935', shortestTime: '10-14 days' },
        { name: 'Figma to Code Conversion', description: 'Pixel-perfect conversion from design to code', price: '$516', shortestTime: '2-3 days' },
        { name: 'Responsive HTML/CSS Templates', description: 'Mobile-first, cross-browser compatible templates', price: '$387', shortestTime: '1-2 days' },
        { name: 'Single Page Application (SPA)', description: 'Fast, dynamic single-page apps using React/Vue/Angular', price: '$1,290', shortestTime: '3-5 days' },
        { name: 'UI/UX Design Services', description: 'Complete design systems, wireframes, prototypes', price: '$968', shortestTime: '3-5 days' },
        { name: 'Design System Development', description: 'Reusable component libraries with documentation', price: '$1,613', shortestTime: '5-7 days' },
        { name: 'Accessibility Audit & Fix', description: 'WCAG compliance, screen reader support, keyboard navigation', price: '$516', shortestTime: '2-3 days' }
      ]
    },
    {
      categoryLabel: 'Backend',
      title: '⚙️ BACKEND DEVELOPMENT',
      services: [
        { name: 'REST API Development', description: 'Scalable APIs with documentation and versioning', price: '$968', shortestTime: '5-7 days' },
        { name: 'Database Design & Optimization', description: 'PostgreSQL, MySQL, MongoDB schema design and optimization', price: '$516', shortestTime: '2-3 days' },
        { name: 'Authentication System', description: 'JWT, OAuth, role-based access control, SSO', price: '$645', shortestTime: '3-5 days' },
        { name: 'Payment Integration', description: 'Paystack payment processing integration', price: '$774', shortestTime: '3-5 days' },
        { name: 'Admin CMS Development', description: 'Content management systems for non-technical users', price: '$1,290', shortestTime: '7-10 days' },
        { name: 'GraphQL API Development', description: 'Flexible, type-safe API with Apollo/Hasura', price: '$1,290', shortestTime: '5-7 days' },
        { name: 'WebSocket & Real-Time Services', description: 'Live chat, notifications, real-time data sync', price: '$968', shortestTime: '3-5 days' },
        { name: 'Microservices Architecture', description: 'Scalable microservices with API gateway', price: '$2,580', shortestTime: '2-3 weeks' },
        { name: 'Serverless Architecture', description: 'AWS Lambda, Azure Functions, Google Cloud Functions', price: '$1,935', shortestTime: '1-2 weeks' },
        { name: 'API Gateway & Rate Limiting', description: 'Kong, AWS API Gateway, rate limiting, caching', price: '$1,290', shortestTime: '3-5 days' },
        { name: 'Message Queues & Event-Driven Architecture', description: 'RabbitMQ, Kafka, SQS, event sourcing', price: '$1,613', shortestTime: '1-2 weeks' },
        { name: 'Search Integration', description: 'Elasticsearch, Algolia, Meilisearch integration', price: '$1,290', shortestTime: '3-5 days' },
        { name: 'File Processing & Storage', description: 'S3, Cloudinary, image optimization, video processing', price: '$774', shortestTime: '2-3 days' }
      ]
    },
    {
      categoryLabel: 'Full Stack',
      title: '📱 FULL STACK APPLICATIONS',
      services: [
        { name: 'MVP (Minimum Viable Product)', description: 'Build a working product in 4 weeks', price: '$2,258', shortestTime: '4 weeks' },
        { name: 'SaaS Platform', description: 'Multi-tenant, subscription-based applications', price: '$4,193', shortestTime: '6-8 weeks' },
        { name: 'E-commerce Store', description: 'Product catalog, cart, checkout, payment integration', price: '$2,580', shortestTime: '4 weeks' },
        { name: 'Social Media / Community App', description: 'Profiles, posts, messaging, notifications', price: '$3,225', shortestTime: '6-8 weeks' },
        { name: 'Marketplace Platform', description: 'Multi-vendor marketplace with escrow', price: '$3,871', shortestTime: '8-10 weeks' },
        { name: 'Booking / Reservation System', description: 'Schedule management, availability, payments', price: '$1,935', shortestTime: '3-4 weeks' },
        { name: 'Learning Management System (LMS)', description: 'Course creation, student management, progress tracking', price: '$2,580', shortestTime: '6-8 weeks' },
        { name: 'Real Estate Listing Platform', description: 'Property listings, search, agent management', price: '$2,258', shortestTime: '4-6 weeks' },
        { name: 'Job Board Platform', description: 'Job postings, applications, employer management', price: '$2,258', shortestTime: '4-6 weeks' },
        { name: 'Custom Enterprise Software', description: 'Tailored solutions for business needs', price: '$5,160+', shortestTime: '8-12 weeks' },
        { name: 'Healthcare Platform', description: 'Telemedicine, patient records, appointment scheduling', price: '$3,871', shortestTime: '6-8 weeks' },
        { name: 'Fintech Application', description: 'Digital wallets, payments, lending, investment platforms', price: '$4,516', shortestTime: '8-10 weeks' },
        { name: 'Logistics & Delivery Platform', description: 'Fleet management, real-time tracking, delivery scheduling', price: '$3,225', shortestTime: '6-8 weeks' },
        { name: 'CRM System', description: 'Custom CRM with lead management, sales pipeline', price: '$3,225', shortestTime: '6-8 weeks' },
        { name: 'ERP System', description: 'Enterprise resource planning for businesses', price: '$5,160+', shortestTime: '8-12 weeks' },
        { name: 'Event Management Platform', description: 'Event creation, ticketing, attendee management', price: '$2,580', shortestTime: '4-6 weeks' },
        { name: 'Food Delivery Platform', description: 'Restaurant onboarding, ordering, real-time delivery tracking', price: '$3,225', shortestTime: '6-8 weeks' },
        { name: 'Rental Platform', description: 'Property, vehicle, equipment rental with availability', price: '$2,580', shortestTime: '4-6 weeks' }
      ]
    },
    {
      categoryLabel: 'Mobile',
      title: '📲 MOBILE DEVELOPMENT',
      services: [
        { name: 'React Native App', description: 'Cross-platform iOS + Android apps', price: '$3,225', shortestTime: '4-6 weeks' },
        { name: 'Flutter App', description: 'High-performance cross-platform apps', price: '$3,225', shortestTime: '4-6 weeks' },
        { name: 'iOS Native (Swift)', description: 'Native iOS applications', price: '$3,871', shortestTime: '6-8 weeks' },
        { name: 'Android Native (Kotlin)', description: 'Native Android applications', price: '$3,871', shortestTime: '6-8 weeks' },
        { name: 'Mobile App Maintenance', description: 'Bug fixes, updates, performance optimization', price: '$500/month', shortestTime: 'Ongoing' },
        { name: 'Mobile App UI/UX Design', description: 'Mobile-first design, user flows, prototyping', price: '$1,290', shortestTime: '1-2 weeks' },
        { name: 'React Native Expo App', description: 'Faster development with Expo framework', price: '$2,580', shortestTime: '3-4 weeks' },
        { name: 'Mobile App with Offline Support', description: 'Offline-first apps with sync capabilities', price: '$3,871', shortestTime: '4-6 weeks' },
        { name: 'Push Notification Integration', description: 'Firebase Cloud Messaging, OneSignal, custom', price: '$516', shortestTime: '1-2 days' },
        { name: 'Deep Linking & App Clips', description: 'Universal links, app clips, seamless web-to-app transitions', price: '$774', shortestTime: '2-3 days' },
        { name: 'Mobile Analytics Integration', description: 'Firebase Analytics, Mixpanel, Amplitude', price: '$516', shortestTime: '1-2 days' }
      ]
    },
    {
      categoryLabel: 'Security',
      title: '🛡️ CYBERSECURITY',
      services: [
        { name: 'Website Security Audit', description: 'Vulnerability scanning, SSL checks, security reporting', price: '$323', shortestTime: '1-2 days' },
        { name: 'Penetration Testing', description: 'Simulated attacks, vulnerability identification, remediation', price: '$968', shortestTime: '5-7 days' },
        { name: 'SSL/HTTPS Setup', description: 'Certificate installation, configuration, renewal', price: '$194', shortestTime: '1-2 hours' },
        { name: 'DDoS Protection Setup', description: 'Cloudflare/WAF configuration, traffic filtering', price: '$323', shortestTime: '1 day' },
        { name: 'GDPR / Compliance Check', description: 'Privacy policy, cookie consent, data handling review', price: '$516', shortestTime: '2-3 days' },
        { name: 'Bug Bounty Program Setup', description: 'Manage external security researchers', price: '$1,290', shortestTime: '7-10 days' },
        { name: 'Source Code Security Review', description: 'Code audit for vulnerabilities', price: '$774', shortestTime: '3-5 days' },
        { name: 'Cloud Security Assessment', description: 'AWS/GCP/Azure security configuration review', price: '$645', shortestTime: '3-5 days' },
        { name: 'Security Headers & Hardening', description: 'Implement security headers, server hardening', price: '$323', shortestTime: '1-2 days' },
        { name: 'SOC 2 / ISO 27001 Compliance', description: 'Compliance preparation, documentation, audit support', price: '$1,935', shortestTime: '2-3 weeks' },
        { name: 'Incident Response Plan', description: 'Create incident response procedures and runbooks', price: '$968', shortestTime: '3-5 days' },
        { name: 'Security Awareness Training', description: 'Employee training on security best practices', price: '$516', shortestTime: '1-2 days' },
        { name: 'Web Application Firewall (WAF)', description: 'Custom WAF rules, bot mitigation', price: '$516', shortestTime: '2-3 days' },
        { name: 'Identity & Access Management (IAM)', description: 'IAM implementation, MFA, privileged access management', price: '$1,290', shortestTime: '5-7 days' }
      ]
    },
    {
      categoryLabel: 'AI',
      title: '🤖 AI & AUTOMATION',
      services: [
        { name: 'ChatGPT Chatbot Integration', description: 'Custom AI chatbots with custom personas', price: '$968', shortestTime: '3-5 days' },
        { name: 'AI Content Generation Tool', description: 'Automated content creation for blogs and social media', price: '$1,613', shortestTime: '7-10 days' },
        { name: 'Web Scraper / Data Extractor', description: 'Custom scraping solutions for any website', price: '$516', shortestTime: '3-5 days' },
        { name: 'Lead Scoring System (AI)', description: 'Predictive lead scoring with CRM integration', price: '$1,935', shortestTime: '7-14 days' },
        { name: 'Recommendation Engine', description: '“You might also like” recommendation systems', price: '$2,580', shortestTime: '10-14 days' },
        { name: 'Image Recognition API', description: 'Custom computer vision solutions', price: '$1,935', shortestTime: '10-14 days' },
        { name: 'Sentiment Analysis Tool', description: 'Social media and review sentiment analysis', price: '$1,613', shortestTime: '7-10 days' },
        { name: 'Document Processing Automation', description: 'Automated data extraction from PDFs and documents', price: '$1,290', shortestTime: '7-10 days' },
        { name: 'AI-Powered Search', description: 'Semantic search, vector search, RAG implementation', price: '$2,580', shortestTime: '10-14 days' },
        { name: 'Voice AI & Speech-to-Text', description: 'Voice assistants, transcription, voice commands', price: '$1,935', shortestTime: '7-10 days' },
        { name: 'Predictive Analytics', description: 'Forecasting, trend analysis, anomaly detection', price: '$2,580', shortestTime: '10-14 days' },
        { name: 'Robotic Process Automation (RPA)', description: 'Automated workflow, repetitive task automation', price: '$1,613', shortestTime: '5-7 days' },
        { name: 'AI-Powered Data Cleaning', description: 'Data deduplication, normalization, enrichment', price: '$1,290', shortestTime: '3-5 days' },
        { name: 'LLM Fine-Tuning', description: 'Custom fine-tuning of open-source LLMs', price: '$3,225', shortestTime: '2-3 weeks' },
        { name: 'AI Agent Development', description: 'Autonomous AI agents for specific use cases', price: '$3,225', shortestTime: '2-3 weeks' }
      ]
    },
    {
      categoryLabel: 'Cloud / DevOps',
      title: '☁️ CLOUD & DEVOPS',
      services: [
        { name: 'Cloud Hosting Setup', description: 'AWS/GCP/DigitalOcean/Azure configuration', price: '$323', shortestTime: '1-2 days' },
        { name: 'CI/CD Pipeline', description: 'Automated testing, builds, and deployments', price: '$645', shortestTime: '3-5 days' },
        { name: 'Server Monitoring & Alerts', description: 'Uptime monitoring, performance tracking, alerts', price: '$300/month', shortestTime: 'Ongoing' },
        { name: 'Database Backup & Recovery', description: 'Automated backups, point-in-time recovery', price: '$400/month', shortestTime: '1 day' },
        { name: 'Docker Containerization', description: 'Application containerization, Dockerfiles, Docker Compose', price: '$516', shortestTime: '2-3 days' },
        { name: 'Kubernetes Setup', description: 'Orchestration, scaling, and management', price: '$1,290', shortestTime: '5-7 days' },
        { name: 'Load Balancer Configuration', description: 'Traffic distribution, SSL termination, health checks', price: '$516', shortestTime: '2-3 days' },
        { name: 'Infrastructure as Code (IaC)', description: 'Terraform/CDK for reproducible infrastructure', price: '$968', shortestTime: '3-5 days' },
        { name: 'Cloud Cost Optimization', description: 'AWS/Azure/GCP cost analysis and reduction', price: '$645', shortestTime: '2-3 days' },
        { name: 'Disaster Recovery Planning', description: 'DR strategy, backup, and failover setup', price: '$1,290', shortestTime: '5-7 days' },
        { name: 'Logging & Monitoring Stack', description: 'ELK Stack, Grafana, Prometheus setup', price: '$968', shortestTime: '3-5 days' },
        { name: 'Serverless Application Deployment', description: 'AWS Lambda, API Gateway, DynamoDB', price: '$968', shortestTime: '3-5 days' },
        { name: 'Multi-Cloud Architecture', description: 'Hybrid cloud, multi-cloud redundancy', price: '$1,935', shortestTime: '1-2 weeks' },
        { name: 'Cloud Migration', description: 'On-premise to cloud migration, database migration', price: '$1,290', shortestTime: '5-7 days' },
        { name: 'Auto-Scaling Configuration', description: 'Auto-scaling groups, load balancer scaling', price: '$645', shortestTime: '2-3 days' }
      ]
    },
    {
      categoryLabel: 'E-commerce',
      title: '🛒 E-COMMERCE & CMS',
      services: [
        { name: 'WooCommerce Store', description: 'Custom WordPress e-commerce solutions', price: '$968', shortestTime: '3-5 days' },
        { name: 'Shopify Customization', description: 'Theme development, app integration, store optimization', price: '$774', shortestTime: '3-5 days' },
        { name: 'Custom WordPress Theme', description: 'Custom themes, plugins, and functionality', price: '$968', shortestTime: '5-7 days' },
        { name: 'Headless CMS (Sanity, Contentful)', description: 'API-first CMS for modern applications', price: '$1,290', shortestTime: '5-7 days' },
        { name: 'Subscription Box Platform', description: 'Subscription management, recurring payments, inventory', price: '$2,580', shortestTime: '4-6 weeks' },
        { name: 'Custom E-commerce Solution', description: 'Tailored e-commerce platforms from scratch', price: '$3,225', shortestTime: '6-8 weeks' },
        { name: 'BigCommerce Customization', description: 'Theme development, app integration', price: '$968', shortestTime: '3-5 days' },
        { name: 'Drupal Development', description: 'Custom Drupal modules, themes, and architecture', price: '$1,290', shortestTime: '5-7 days' },
        { name: 'E-commerce Migration', description: 'Migration from Shopify, WooCommerce, Magento', price: '$968', shortestTime: '3-5 days' },
        { name: 'Product Information Management (PIM)', description: 'Centralized product data management', price: '$1,613', shortestTime: '1-2 weeks' },
        { name: 'Multi-Store E-commerce', description: 'Single backend for multiple storefronts', price: '$2,580', shortestTime: '3-4 weeks' }
      ]
    },
    {
      categoryLabel: 'Support',
      title: '🛠️ MAINTENANCE & SUPPORT',
      services: [
        { name: 'Hourly Development', description: 'Bug fixes, small features, quick changes', price: '$50/hour', shortestTime: '2-4 hours' },
        { name: 'Monthly Retainer (10 hours)', description: 'Priority support, weekly updates, maintenance', price: '$450/month', shortestTime: 'Ongoing' },
        { name: 'Monthly Retainer (20 hours)', description: 'Dedicated dev, bi-weekly strategy calls', price: '$850/month', shortestTime: 'Ongoing' },
        { name: 'Monthly Retainer (40 hours)', description: 'Full-time developer support', price: '$1,600/month', shortestTime: 'Ongoing' },
        { name: 'Emergency Bug Fix', description: '24-hour response, critical bug resolution', price: '$300', shortestTime: '4-8 hours' },
        { name: 'Website Migration', description: 'Server, CMS, or platform migration', price: '$516', shortestTime: '2-5 days' },
        { name: 'Performance Optimization', description: 'Page speed, load time, Core Web Vitals improvement', price: '$516', shortestTime: '2-3 days' },
        { name: 'Security Monitoring & Patching', description: 'Regular vulnerability scanning, patch management', price: '$200/month', shortestTime: 'Ongoing' },
        { name: 'Content Updates & Management', description: 'Regular content updates, image optimization', price: '$100/hour', shortestTime: 'On demand' },
        { name: 'Code Review & Quality Assurance', description: 'Code quality assessment, bug detection', price: '$387', shortestTime: '1-2 days' }
      ]
    },
    {
      categoryLabel: 'Custom',
      title: '🧩 CUSTOM & MISCELLANEOUS',
      services: [
        { name: 'API Integration', description: 'Third-party API integration (payment, CRM, email)', price: '$774', shortestTime: '2-5 days' },
        { name: 'Webhook Setup', description: 'Event-driven automation with webhooks', price: '$323', shortestTime: '1-2 days' },
        { name: 'Email Marketing Integration', description: 'Mailchimp, SendGrid, or custom email solutions', price: '$516', shortestTime: '1-2 days' },
        { name: 'Analytics Dashboard', description: 'Google Analytics integration + custom dashboards', price: '$516', shortestTime: '3-5 days' },
        { name: 'File Upload & Management System', description: 'Secure file upload, storage, and management', price: '$516', shortestTime: '2-3 days' },
        { name: 'Real-time Chat Feature', description: 'WebSocket-based chat for web and mobile', price: '$1,290', shortestTime: '5-7 days' },
        { name: 'Video Call Integration', description: 'Zoom, WebRTC, or custom video solutions', price: '$1,613', shortestTime: '5-7 days' },
        { name: 'Export Reports', description: 'PDF, CSV, Excel generation', price: '$323', shortestTime: '2-3 days' },
        { name: 'Multi-language Support (i18n)', description: 'Translation, localization, multilingual interfaces', price: '$516', shortestTime: '3-5 days' },
        { name: 'Dark/Light Mode Toggle', description: 'Theme switching for better UX', price: '$194', shortestTime: '1-2 days' },
        { name: 'Blockchain & Web3', description: 'Smart contracts, NFT integration, crypto solutions', price: '$3,225', shortestTime: '1-2 weeks' },
        { name: 'Social Login Integration', description: 'Google, Facebook, Apple, GitHub OAuth', price: '$387', shortestTime: '2-3 days' },
        { name: 'SMS/Voice Integration', description: 'Twilio integration for notifications and calls', price: '$516', shortestTime: '2-3 days' },
        { name: 'Google Maps Integration', description: 'Location-based features, maps, geolocation', price: '$516', shortestTime: '2-3 days' },
        { name: 'QR Code Generation', description: 'QR code for payments, login, product info', price: '$194', shortestTime: '1 day' },
        { name: 'Data Visualization', description: 'Custom charts, dashboards, real-time data visualization', price: '$968', shortestTime: '3-5 days' },
        { name: 'Chatbot Development', description: 'Rule-based chatbots, NLP, AI chatbots', price: '$968', shortestTime: '3-5 days' },
        { name: 'Custom Form Builder', description: 'Drag-and-drop form builder with validation', price: '$645', shortestTime: '3-5 days' },
        { name: 'User Activity Tracking', description: 'Analytics, heatmaps, user journey tracking', price: '$645', shortestTime: '2-3 days' },
        { name: 'Email Automation', description: 'Automated email campaigns, drip sequences', price: '$645', shortestTime: '2-3 days' },
        { name: 'SMS & Voice Automation', description: 'Twilio integration for notifications and calls', price: '$516', shortestTime: '2-3 days' },
        { name: 'A/B Testing Framework', description: 'Split testing for pages, CTAs, and features', price: '$774', shortestTime: '3-5 days' },
        { name: 'Feature Flag System', description: 'Feature toggles, gradual rollouts, A/B testing', price: '$645', shortestTime: '2-3 days' }
      ]
    }
  ];

  const quickReferences = [
    { category: 'Frontend', service: 'Landing Page, HTML Template', shortestTime: '1-2 days' },
    { category: 'Backend', service: 'Database Design', shortestTime: '2-3 days' },
    { category: 'Full Stack', service: 'MVP', shortestTime: '4 weeks' },
    { category: 'Mobile', service: 'React Native / Flutter App', shortestTime: '4-6 weeks' },
    { category: 'Cybersecurity', service: 'SSL/HTTPS Setup', shortestTime: '1-2 hours' },
    { category: 'AI & Automation', service: 'ChatGPT Integration', shortestTime: '3-5 days' },
    { category: 'DevOps', service: 'Database Backup', shortestTime: '1 day' },
    { category: 'E-commerce', service: 'WooCommerce Store', shortestTime: '3-5 days' },
    { category: 'Support', service: 'Emergency Bug Fix', shortestTime: '4-8 hours' }
  ];

  const guaranteedDeliveries = [
    { service: 'Bug Fix', time: '1 day', conditions: 'For existing codebase', icon: '🐛' },
    { service: 'Landing Page', time: '2 days', conditions: 'With design provided', icon: '📄' },
    { service: 'MVP', time: '4 weeks', conditions: 'Standard ELCODERS guarantee', icon: '🚀' },
    { service: 'SaaS Platform', time: '6-8 weeks', conditions: 'Standard ELCODERS timeline', icon: '💻' }
  ];
