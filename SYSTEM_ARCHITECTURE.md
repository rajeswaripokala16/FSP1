# 🏗️ JOB PORTAL - SYSTEM ARCHITECTURE

## 🎯 HIGH-LEVEL ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                             │
│                    (React 19 Application)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              FRONTEND COMPONENTS                         │  │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────┐   │  │
│  │  │Dashboard│ │  Jobs   │ │Messages │ │ Applications│   │  │
│  │  └────┬────┘ └────┬────┘ └────┬────┘ └─────┬───────┘   │  │
│  └───────┼───────────┼────────────┼─────────────┼──────────┘  │
│          │           │            │             │              │
│  ┌───────┴───────────┴────────────┴─────────────┴──────────┐  │
│  │                    SERVICES LAYER                       │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │  │
│  │  │   API Module │  │Socket Service│  │ Animations   │  │  │
│  │  │  (Axios)     │  │ (Socket.io)  │  │(Framer)      │  │  │
│  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │  │
│  └─────────┼───────────────────┼──────────────────┼─────────┘  │
│            │                   │                  │              │
└────────────┼───────────────────┼──────────────────┼──────────────┘
             │                   │                  │
     ┌───────┴───────┐   ┌──────┴────────┐   ┌─────┴─────┐
     │ HTTP Requests │   │  WebSocket    │   │ Browser   │
     │ (REST API)    │   │ Connection    │   │ Rendering │
     └───────┬───────┘   └──────┬────────┘   └───────────┘
             │                   │
┌────────────┴───────────────────┴────────────────────────────────┐
│                        NODE.JS SERVER                           │
│                   (Express + Socket.io)                         │
├────────────────────────────────────────────────────────────────┤
│  Port: 5000                                                    │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │                    ROUTE HANDLERS                        │ │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐           │ │
│  │  │ /auth  │ │ /jobs  │ │/apps   │ │/messages           │ │
│  │  └────┬───┘ └────┬───┘ └────┬───┘ └────┬────┘           │ │
│  └───────┼──────────┼──────────┼──────────┼────────────────┘ │
│          │          │          │          │                   │
│  ┌───────┴──────────┴──────────┴──────────┴────────────────┐ │
│  │              MIDDLEWARE LAYER                          │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │ │
│  │  │   Auth   │ │Validation│ │Rate Limit│ │  Upload  │  │ │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │ │
│  └───────────────────────────────────────────────────────┘ │
│          │                                                   │
│  ┌───────┴───────────────────────────────────────────────┐ │
│  │            DATABASE MODELS (Mongoose)                │ │
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐       │ │
│  │  │Users │ │ Jobs │ │ Apps │ │Messages              │ │
│  │  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘       │ │
│  └─────────────────────┬──────────────────────────────┘ │
└───────────────────────┼──────────────────────────────────┘
                        │
                ┌───────┴──────────┐
                │                  │
          ┌─────▼────────┐   ┌─────▼──────────┐
          │  MongoDB     │   │ In-Memory      │
          │  (Production)│   │ Server (Dev)   │
          └──────────────┘   └────────────────┘
```

---

## 🔄 DATA FLOW - JOB APPLICATION

```
User Clicks "Apply"
       │
       ▼
┌─────────────────────────────┐
│  Frontend Component          │
│  EnhancedJobCard.jsx        │
└──────────┬──────────────────┘
           │
           ▼
┌─────────────────────────────┐
│  API Call                   │
│  applicationsAPI.applyForJob│
│  (axios POST request)       │
└──────────┬──────────────────┘
           │ HTTP POST to /api/applications
           │
           ▼
┌─────────────────────────────────┐
│  Backend Server                 │
│  POST /api/applications          │
│  Route: applications.js         │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  Validate Request               │
│  Check Auth Token (JWT)         │
│  Validate Input Data            │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  Save to Database               │
│  Create Application Document    │
│  Mongoose: Application.create() │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  Send Real-Time Event           │
│  socket.emit('new_application') │
│  Notify recruiter instantly     │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  Send Response                  │
│  Return created application     │
│  JSON response to frontend      │
└──────────┬──────────────────────┘
           │ HTTP 201 Created
           │
           ▼
┌─────────────────────────────────┐
│  Frontend Receives Response     │
│  Update local state             │
│  Show success message           │
│  Trigger notification animation │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  Recruiter's Dashboard Updates  │
│  Receives Socket.io event       │
│  New application appears        │
│  Real-time badge updates        │
└─────────────────────────────────┘
```

---

## 💬 REAL-TIME MESSAGING FLOW

```
USER A (Seeker)                          USER B (Recruiter)
        │                                        │
        │  1. Types message                      │
        │  2. Clicks Send                        │
        │                                        │
        ▼                                        │
    ┌────────────────────────┐                   │
    │ Frontend (Socket.io)   │                   │
    │ Emit 'send_message'    │                   │
    └──────────┬─────────────┘                   │
               │                                 │
               │  WebSocket Frame                │
               │  (TCP Connection)               │
               │                                 │
               ▼                                 │
    ┌──────────────────────────────────────┐    │
    │  Backend Server (Socket.io)          │    │
    │  Receive 'send_message' event        │    │
    │  Process & validate                  │    │
    │  Save to DB                          │    │
    └──────────┬───────────────────────────┘    │
               │                                 │
               ├──► Look up User B's socket ID  │
               │                                 │
               ▼                                 │
    ┌──────────────────────────────────────┐    │
    │  io.to(recipientSocketId).emit()     │    │
    │  Send 'receive_message' event        │────┼──────┐
    └──────────────────────────────────────┘    │      │
                                                │      │
                                                ▼      │
                                            ┌────────┐ │
                                            │Browser │ │
                                            │Updates │ │
                                            │UI      │ │
                                            └────────┘ │
                                                ▲      │
                                                │      │
                                                └──────┘
                                                   
⏱️ Total Time: <100ms (Nearly Instant)
```

---

## 🔐 AUTHENTICATION FLOW

```
┌─────────────────────────────────────────┐
│  User Enters Email & Password           │
└──────────────┬──────────────────────────┘
               │
               ▼
        ┌──────────────────┐
        │  POST /auth/login│
        │  (Axios Call)    │
        └────────┬─────────┘
                 │
                 ▼
        ┌──────────────────────────────┐
        │ Find user in database        │
        │ DB.users.findOne({email})    │
        └────────┬─────────────────────┘
                 │
                 ▼
        ┌──────────────────────────────┐
        │ Verify password              │
        │ bcryptjs.compare()           │
        │ plaintext vs hashed          │
        └────────┬─────────────────────┘
                 │
            ┌────┴────┐
            │          │
        ✅ YES      ❌ NO
            │          │
            ▼          ▼
        ┌─────┐   ┌─────────────┐
        │Pass │   │Return Error │
        └──┬──┘   │"Invalid"    │
           │      └─────────────┘
           ▼
    ┌──────────────────────────────┐
    │ Create JWT Token             │
    │ Sign with JWT_SECRET         │
    │ Expires in 30 days           │
    └────────┬─────────────────────┘
             │
             ▼
    ┌──────────────────────────────┐
    │ Send Response                │
    │ {token, user data}           │
    └────────┬─────────────────────┘
             │
             ▼
    ┌──────────────────────────────┐
    │ Frontend stores token        │
    │ localStorage.setItem('token')│
    └────────┬─────────────────────┘
             │
             ▼
    ┌──────────────────────────────┐
    │ All future requests          │
    │ Include: Authorization header│
    │ Bearer <token>               │
    └──────────────────────────────┘
```

---

## 📊 COMPONENT HIERARCHY

```
App (Main Component)
├── Authentication Layer
│   ├── Login Page
│   ├── Register Page
│   └── Password Reset
│
├── Dashboard Container
│   ├── Header
│   │   ├── Logo
│   │   ├── Search Bar
│   │   ├── Notification Badge
│   │   └── User Menu
│   │
│   ├── Sidebar Navigation
│   │   ├── Dashboard Link
│   │   ├── Jobs Link
│   │   ├── Applications Link
│   │   ├── Messages Link
│   │   └── Profile Link
│   │
│   └── Main Content Area
│       ├── Dashboard (EnhancedDashboard)
│       │   ├── StatCard (x4)
│       │   └── Activity Feed
│       │
│       ├── Jobs Tab
│       │   ├── EnhancedJobFilters
│       │   ├── Search Bar
│       │   └── EnhancedJobCard (x many)
│       │       └── Apply Modal
│       │
│       ├── Applications Tab
│       │   ├── Filter Options
│       │   └── Application List
│       │       ├── Pending
│       │       ├── Accepted
│       │       └── Rejected
│       │
│       ├── Messages Tab
│       │   ├── Conversation List
│       │   └── EnhancedMessageList
│       │       ├── Message Item (x many)
│       │       └── Message Input
│       │
│       └── Profile Tab
│           ├── Profile Form
│           ├── Skills Manager
│           └── Resume Upload
│
└── Utility Components
    ├── AnimatedButton
    ├── AnimatedCard
    ├── NotificationBadge
    ├── Toast Notifications
    └── Loading Spinners
```

---

## 🔌 SOCKET.IO CONNECTION LIFECYCLE

```
┌─────────────────────────────────────────────────────┐
│  Page Load                                          │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
    ┌──────────────────────────────┐
    │ Initialize Socket Service    │
    │ socketService.connect(userId)│
    └──────────────┬───────────────┘
                   │
                   ▼
    ┌──────────────────────────────────┐
    │ Create WebSocket Connection      │
    │ io.connect('localhost:5000')     │
    └──────────────┬───────────────────┘
                   │
                   ▼
    ┌──────────────────────────────────┐
    │ On Connect (socket.on('connect'))│
    │ Emit user_online event           │
    │ Send userId to server            │
    └──────────────┬───────────────────┘
                   │
                   ▼
    ┌──────────────────────────────────┐
    │ Backend Receives Connection      │
    │ Store in connectedUsers[]        │
    │ Broadcast user_status_change     │
    └──────────────┬───────────────────┘
                   │
                   ▼
    ┌──────────────────────────────────┐
    │ User Now Online                  │
    │ Receives all real-time events    │
    │ Can send/receive messages        │
    └──────────────┬───────────────────┘
                   │
                   ▼
    ┌──────────────────────────────────┐
    │ Listen to All Events             │
    │ ├─ receive_message               │
    │ ├─ application_updated           │
    │ ├─ job_posted                    │
    │ ├─ user_status_change            │
    │ └─ connection_request_received   │
    └──────────────┬───────────────────┘
                   │
                   ▼
    ┌──────────────────────────────────┐
    │ User Navigates Away / Logout     │
    │ Socket.disconnect() called       │
    └──────────────┬───────────────────┘
                   │
                   ▼
    ┌──────────────────────────────────┐
    │ Backend On Disconnect            │
    │ Remove from connectedUsers[]     │
    │ Broadcast user_status_change     │
    └──────────────────────────────────┘
```

---

## 📱 RESPONSIVE DESIGN BREAKPOINTS

```
Mobile          Tablet          Desktop        Large Desktop
(320-768px)     (768-1024px)    (1024-1440px)  (1440px+)

┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│1 Column  │  │2 Columns │  │3 Columns │  │4+ Columns│
│(Full)    │  │(Half)    │  │(Split)   │  │(Multi)   │
│          │  │          │  │          │  │          │
│ Stacked  │  │ Wrapped  │  │ Arranged │  │ Grid     │
│ Cards    │  │ Cards    │  │ Cards    │  │ Layout   │
└──────────┘  └──────────┘  └──────────┘  └──────────┘

┌─────────────────────────────────────────────────────┐
│ Media Queries Applied                              │
│ ├─ max-width: 768px   → Mobile styles             │
│ ├─ 768px to 1024px    → Tablet styles             │
│ ├─ 1024px to 1440px   → Desktop styles            │
│ └─ min-width: 1440px  → Large desktop styles      │
└─────────────────────────────────────────────────────┘
```

---

## 🎨 ANIMATION LAYERS

```
┌────────────────────────────────────────────────┐
│         Framer Motion Animation Engine         │
├────────────────────────────────────────────────┤
│                                                │
│  Layer 1: Page Transitions                    │
│  ├─ Fade in on load                          │
│  ├─ Slide from edges                         │
│  └─ Stagger child animations                 │
│                                                │
│  Layer 2: Component Animations                │
│  ├─ Hover scale effects                      │
│  ├─ Tap feedback                             │
│  ├─ Spring transitions                       │
│  └─ Drag interactions                        │
│                                                │
│  Layer 3: Micro-interactions                  │
│  ├─ Button pulse on hover                    │
│  ├─ Loading spinner rotate                   │
│  ├─ Badge badge bounce                       │
│  └─ Counter number animation                 │
│                                                │
│  Layer 4: Notifications                       │
│  ├─ Toast slide in/out                       │
│  ├─ Modal bounce                             │
│  ├─ Alert shake                              │
│  └─ Success checkmark draw                   │
│                                                │
│  Layer 5: Scroll Effects                      │
│  ├─ Fade in on scroll                        │
│  ├─ Parallax effects                         │
│  ├─ Lazy load reveals                        │
│  └─ Observer triggers                        │
│                                                │
└────────────────────────────────────────────────┘
     GPU Accelerated (transform, opacity)
```

---

## 🚀 DEPLOYMENT ARCHITECTURE

```
Development                    Production
  (Localhost)                  (Cloud)

┌────────────────┐      ┌──────────────────┐
│  npm run dev   │      │  Docker Container│
│  Both servers  │      │  Node.js + App   │
│  Same machine  │      │  Optimized build │
└────────────────┘      └────────┬─────────┘
                                 │
                    ┌────────────┴─────────────┐
                    │                         │
            ┌───────▼────────┐       ┌───────▼────────┐
            │  AWS EC2       │       │  Heroku        │
            │  DigitalOcean  │       │  Railway       │
            │  GCP           │       │  Render        │
            └───────┬────────┘       └───────┬────────┘
                    │                        │
                    └────────────┬───────────┘
                                 │
                    ┌────────────▼─────────┐
                    │  Load Balancer       │
                    │  (nginx, Traefik)    │
                    │  SSL/TLS Encryption  │
                    └────────────┬─────────┘
                                 │
                    ┌────────────▼──────────┐
                    │  CDN                 │
                    │  (CloudFlare, AWS)   │
                    │  Static assets cache │
                    └──────────────────────┘

Database Layer:
┌──────────────────────────────────┐
│  MongoDB Atlas (Cloud)           │
│  ├─ Automatic backups           │
│  ├─ Replication                 │
│  ├─ Automatic failover          │
│  ├─ Monitoring & alerts         │
│  └─ Point-in-time restore       │
└──────────────────────────────────┘
```

---

## 📊 REQUEST-RESPONSE CYCLE

```
┌──────────────────────────────────────────────────────┐
│  Request Timeline (1000ms = 1 second)               │
├──────────────────────────────────────────────────────┤
│                                                      │
│  0ms   ┌─ DNS Lookup                                │
│        │  └─ ~50ms                                  │
│        │                                            │
│  50ms  ┌─ TCP Connection                            │
│        │  └─ ~50ms                                  │
│        │                                            │
│  100ms ┌─ TLS Handshake (if HTTPS)                  │
│        │  └─ ~100ms                                 │
│        │                                            │
│  200ms ┌─ Send HTTP Request                         │
│        │  └─ ~10ms                                  │
│        │                                            │
│  210ms ┌─ Wait for Response (TTFB)                  │
│        │  └─ ~100-300ms                             │
│        │     ├─ Backend processing                  │
│        │     ├─ Database query                      │
│        │     └─ Serialization                       │
│        │                                            │
│  510ms ┌─ Download Response                         │
│        │  └─ ~50ms                                  │
│        │                                            │
│  560ms ✓ Complete                                   │
│                                                     │
│  Total Time: ~560ms (under 1 second)                │
│  With Socket.io: <100ms (near instant)              │
│                                                     │
└──────────────────────────────────────────────────────┘
```

---

This architecture supports:
- ✅ Real-time updates
- ✅ Instant messaging
- ✅ Responsive design
- ✅ Secure authentication
- ✅ Database persistence
- ✅ Horizontal scaling
- ✅ High availability
- ✅ Production deployment

**Ready to deploy!** 🚀
