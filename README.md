<p align="center">
  <img src="screenshots/banner.png" alt="NovaCore AI Assistant Banner" width="800"/>
</p>

<h1 align="center">🚀 NovaCore — AI-Assisted Intelligent Assistant</h1>

<p align="center">
  <strong>A premium, multi-functional AI assistant powered by Google Gemini</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.0.0-a78bfa?style=for-the-badge&logo=semver" alt="Version"/>
  <img src="https://img.shields.io/badge/AI-Google%20Gemini-38bdf8?style=for-the-badge&logo=google" alt="AI Engine"/>
  <img src="https://img.shields.io/badge/License-MIT-34d399?style=for-the-badge" alt="License"/>
  <img src="https://img.shields.io/badge/Build-Vanilla%20JS-fb923c?style=for-the-badge&logo=javascript" alt="Tech Stack"/>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-screenshots">Screenshots</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-contributing">Contributing</a>
</p>

---

## 📖 About

**NovaCore** is a premium AI-powered assistant web application that leverages Google's Gemini AI models to provide intelligent responses across five specialized modes. Built with vanilla HTML, CSS, and JavaScript, it features a stunning dark UI with glassmorphism design, animated backgrounds, particle effects, and smooth micro-animations — all running entirely in the browser with no backend required.

---

## ✨ Features

### 🎯 Five Specialized AI Modes

| Mode | Icon | Description |
|------|------|-------------|
| **Answer Questions** | 🔍 | Ask anything — get accurate, detailed, well-formatted answers |
| **Summarize Text** | 📋 | Paste any text and get a clear, concise summary with key points |
| **Creative Content** | ✨ | Generate stories, poems, essays, and creative writing on demand |
| **Get Advice** | 💡 | Receive practical, evidence-based tips and recommendations |
| **Translate** | 🌐 | Translate text between 12+ languages with cultural nuance notes |

### 🎨 Premium UI/UX Features

- 🌑 **4 Beautiful Themes** — Dark Mode, Light Mode, Purple Night, Ocean Blue
- 🎆 **Animated Background** — Floating gradient orbs with parallax effect
- ✨ **Particle System** — HTML5 Canvas particle network animation
- 🪟 **Glassmorphism Design** — Frosted glass UI elements with backdrop blur
- 📱 **Fully Responsive** — Desktop, tablet, and mobile layouts
- ⌨️ **Keyboard Shortcuts** — `Enter` to send, `Ctrl+/` to focus input, `Esc` to close modals
- 🎙️ **Voice Input** — Speech-to-text via Web Speech API
- 📋 **One-Click Copy** — Copy any AI response to clipboard
- 💾 **Persistent Settings** — Preferences saved to localStorage
- 📊 **Feedback System** — Rate responses with thumbs up/down or 5-star rating
- 🔔 **Toast Notifications** — Elegant, animated notification popups
- 🔊 **Sound Effects** — Optional audio feedback using Web Audio API
- 📜 **Conversation History** — Last 20 conversations stored and accessible from sidebar

---

## 📸 Screenshots

### Welcome Screen
<p align="center">
  <img src="screenshots/welcome-screen.png" alt="NovaCore Welcome Screen" width="800" style="border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.3);"/>
</p>

> The welcome screen features an animated AI avatar with pulsing rings, quick-starter cards for instant interaction, and a sidebar with navigation and conversation history.

---

## 🏗️ Architecture

### System Architecture Flowchart

```mermaid
graph TB
    subgraph Frontend["🖥️ Frontend (Browser)"]
        UI["index.html<br/>📄 UI Structure"]
        CSS["style.css<br/>🎨 Design System"]
        JS["app.js<br/>⚙️ Application Logic"]
        Canvas["Canvas API<br/>✨ Particle System"]
        LS["localStorage<br/>💾 Persistence"]
    end

    subgraph UserInteraction["👤 User Interaction Layer"]
        Text["⌨️ Text Input"]
        Voice["🎙️ Voice Input<br/>(Web Speech API)"]
        Quick["🚀 Quick Starters"]
        Modes["🎯 Mode Selection"]
    end

    subgraph Processing["🔄 Processing Pipeline"]
        Validate["✅ Input Validation"]
        Prompt["📝 Prompt Engineering"]
        ModeRouter["🔀 Mode Router"]
    end

    subgraph API["☁️ Google Gemini API"]
        Gemini["Gemini 2.5 Flash<br/>Gemini 2.0 Flash<br/>Gemini 1.5 Flash<br/>Gemini 1.5 Pro"]
    end

    subgraph Output["📤 Output Layer"]
        Markdown["📑 Markdown Renderer"]
        Feedback["⭐ Feedback System"]
        History["📜 History Manager"]
        Toast["🔔 Toast Notifications"]
    end

    Text --> Validate
    Voice --> Validate
    Quick --> Validate
    Modes --> ModeRouter
    Validate --> ModeRouter
    ModeRouter --> Prompt
    Prompt --> Gemini
    Gemini --> Markdown
    Markdown --> UI
    UI --> Feedback
    Feedback --> LS
    History --> LS
    JS --> Canvas
    CSS --> UI
```

### User Flow Diagram

```mermaid
flowchart LR
    A["🚀 Open App"] --> B{"First Visit?"}
    B -->|Yes| C["👋 Welcome Screen<br/>with Quick Starters"]
    B -->|No| D["📜 Load Saved<br/>Settings & History"]
    D --> C
    C --> E["🎯 Select Mode<br/>(Q&A / Summarize /<br/>Creative / Advice /<br/>Translate)"]
    E --> F["✍️ Enter Prompt<br/>(Text or Voice)"]
    F --> G["📤 Send to<br/>Gemini AI"]
    G --> H{"⏳ Processing"}
    H -->|Success| I["💬 Display<br/>Formatted Response"]
    H -->|Error| J["❌ Show Error<br/>Toast"]
    I --> K["⭐ Rate Response<br/>(Optional)"]
    K --> L["📋 Copy / Continue<br/>Conversation"]
    L --> F
    J --> F
```

### Mode Processing Flowchart

```mermaid
flowchart TD
    Input["📝 User Input"] --> Router{"🔀 Current Mode?"}
    
    Router -->|"🔍 Q&A"| QA["System Prompt:<br/>Expert AI Assistant<br/>+ User Question"]
    Router -->|"📋 Summarize"| SUM["System Prompt:<br/>Text Summarizer<br/>+ Text to Analyze"]
    Router -->|"✨ Creative"| ART["System Prompt:<br/>Creative Writer<br/>+ Creative Brief"]
    Router -->|"💡 Advice"| ADV["System Prompt:<br/>Knowledgeable Advisor<br/>+ Topic/Question"]
    Router -->|"🌐 Translate"| TRL["System Prompt:<br/>Expert Translator<br/>+ Source Lang → Target Lang<br/>+ Text"]
    
    QA --> API["☁️ Gemini API Call"]
    SUM --> API
    ART --> API
    ADV --> API
    TRL --> API
    
    API --> Parse["📑 Parse & Format<br/>Markdown Response"]
    Parse --> Display["💬 Display in Chat"]
    Display --> FeedbackBar["⭐ Show Feedback Bar"]
```

### Component Architecture

```mermaid
graph LR
    subgraph Components["📦 Component Map"]
        direction TB
        Sidebar["📁 Sidebar<br/>• Logo & Branding<br/>• Mode Navigation<br/>• Conversation History<br/>• API Status<br/>• Settings Button"]
        TopBar["📊 Top Bar<br/>• Mode Indicator<br/>• Clear Button<br/>• Mobile Menu"]
        ChatArea["💬 Chat Area<br/>• Welcome Screen<br/>• Messages Container<br/>• Loading Indicator"]
        InputArea["✏️ Input Area<br/>• Mode Pills<br/>• Text Input<br/>• Voice Button<br/>• Send Button<br/>• Char Counter"]
        Modals["🪟 Modals<br/>• Settings Modal<br/>• Feedback Modal<br/>• Stats Panel"]
        Background["🎆 Background<br/>• Gradient Orbs<br/>• Particle Canvas"]
    end
    
    Sidebar --> ChatArea
    TopBar --> ChatArea
    ChatArea --> InputArea
    Modals --> ChatArea
    Background --> Components
```

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari)
- A **Google Gemini API Key** — [Get one free here](https://aistudio.google.com/apikey)
- (Optional) [Node.js](https://nodejs.org/) for local development server

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/UdayKumbhar532/AI-Assisted_Nova_Core.git
   cd AI-Assisted_Nova_Core
   ```

2. **Configure your API key**
   
   Open `app.js` and replace the placeholder with your Gemini API key:
   ```javascript
   const _k = 'YOUR_GEMINI_API_KEY_HERE';
   ```
   > ⚠️ **Important:** Never commit your API key to a public repository. Use environment variables or a config file that's `.gitignore`d for production.

3. **Run locally** (Option A — with Node.js)
   ```bash
   npm run dev
   ```
   This starts a local server at `http://localhost:3000`

4. **Run locally** (Option B — just open the file)
   ```
   Simply open index.html in your browser
   ```

---

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| **HTML5** | Semantic page structure, Canvas API |
| **CSS3** | Design system with CSS custom properties, glassmorphism, animations, responsive grid |
| **Vanilla JavaScript** | Application logic, DOM manipulation, API integration |
| **Google Gemini API** | AI-powered text generation (2.5 Flash, 2.0 Flash, 1.5 Flash, 1.5 Pro) |
| **Web Speech API** | Browser-native voice input (speech-to-text) |
| **Web Audio API** | Procedural sound effect generation |
| **localStorage** | Client-side persistence for settings and history |
| **Google Fonts** | Inter (UI) + JetBrains Mono (code) typography |

---

## 📂 Project Structure

```
AI-Assisted_Nova_Core/
├── index.html          # Main HTML — app shell, sidebar, chat area, modals
├── style.css           # Complete design system — themes, animations, responsive
├── app.js              # Application logic — API calls, state, events, particles
├── package.json        # Project metadata and dev server script
├── screenshots/        # App screenshots for documentation
│   ├── banner.png      # Repository banner image
│   └── welcome-screen.png  # Welcome screen screenshot
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

---

## ⚙️ Configuration

### Available Gemini Models

| Model | Best For |
|-------|----------|
| `gemini-2.5-flash` | **Recommended** — Fast, high-quality responses |
| `gemini-2.0-flash` | Balanced speed and capability |
| `gemini-1.5-flash` | Quick, lightweight responses |
| `gemini-1.5-pro` | Most capable, detailed responses |

### Theme Options

| Theme | Description |
|-------|-------------|
| 🌑 Dark Mode | Default — deep dark with violet accents |
| ☀️ Light Mode | Clean, bright interface |
| 🟣 Purple Night | Ultra-dark with enhanced purple tones |
| 🌊 Ocean Blue | Deep navy with teal/cyan accents |

### Supported Languages (Translation Mode)

English, Spanish, French, German, Italian, Portuguese, Chinese, Japanese, Korean, Arabic, Hindi, Russian — with auto-detection support.

---

## 🔐 Security Notes

- **API Key**: Your Gemini API key is used client-side. For production deployment, consider using a backend proxy to protect your key.
- **No Data Storage**: All conversations are processed in-memory and optionally in `localStorage`. No data is sent to any server other than the Gemini API.
- **Content Filtering**: Gemini's built-in safety filters are active — responses blocked by safety filters will show a user-friendly message.

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Ideas for Contribution

- [ ] Add image generation mode
- [ ] Implement conversation export (PDF, Markdown)
- [ ] Add code syntax highlighting
- [ ] Create a Chrome Extension version
- [ ] Add multi-turn conversation context
- [ ] Implement streaming responses

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Uday Kumbhar**
- GitHub: [@UdayKumbhar532](https://github.com/UdayKumbhar532)

---

<p align="center">
  <strong>⭐ If you found this project helpful, give it a star!</strong>
</p>

<p align="center">
  Made with ❤️ and powered by Google Gemini AI
</p>
