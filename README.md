# Workflow Manager

A modern, feature-rich workflow management application built with Angular 19, designed to help teams organize, track, and manage their projects and tasks efficiently.

## 🚀 Features

### Core Functionality
- **Project Management**: Create, organize, and track projects with detailed metadata
- **Task Board**: Kanban-style board for managing tasks and workflows
- **Workflow Generation**: AI-powered workflow generation using chat interface
- **Team Collaboration**: Assign tasks, manage permissions, and track team progress
- **Real-time Updates**: Live updates and notifications for project changes

### Advanced Features
- **Rich Text Editing**: Integrated Quill editor for detailed task descriptions
- **Priority Management**: Set and track task priorities
- **Due Date Tracking**: Manage start dates, due dates, and deadlines
- **Label System**: Organize tasks with customizable labels and categories
- **Environment Management**: Track different deployment environments
- **Activity Logging**: Comprehensive audit trail of all project activities

### User Experience
- **Responsive Design**: Modern, mobile-friendly interface
- **Drag & Drop**: Intuitive task management with drag and drop functionality
- **Search & Filter**: Advanced filtering and search capabilities
- **Customizable Views**: Multiple view modes for different use cases
- **Dark/Light Themes**: User preference-based theming

## 🛠️ Technology Stack

- **Frontend Framework**: Angular 19
- **State Management**: NgRx with Immer for immutable updates
- **UI Components**: Angular Material + Ant Design (ng-zorro-antd)
- **Styling**: SCSS + Tailwind CSS
- **Authentication**: Firebase Authentication
- **Database**: Firebase Firestore
- **AI Integration**: Vertex AI for workflow generation
- **Build Tool**: Angular CLI
- **Testing**: Jasmine + Karma

## 📋 Prerequisites

Before running this application, ensure you have:

- **Node.js**: Version 18 or higher
- **npm**: Version 9 or higher
- **Angular CLI**: Version 19 or higher
- **Firebase Account**: For authentication and database
- **Google Cloud Account**: For Vertex AI integration (optional)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd dashboard
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create environment files in `src/environments/`:

**environment.ts** (development):
```typescript
export const environment = {
  production: false,
  firebaseConfig: {
    apiKey: "your-api-key",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "your-sender-id",
    appId: "your-app-id"
  },
  vertexAI: {
    projectId: "your-gcp-project-id",
    location: "us-central1"
  }
};
```

**environment.prod.ts** (production):
```typescript
export const environment = {
  production: true,
  firebaseConfig: {
    // Production Firebase config
  },
  vertexAI: {
    // Production Vertex AI config
  }
};
```

### 4. Firebase Setup
1. Create a new Firebase project
2. Enable Authentication (Google Sign-in)
3. Enable Firestore Database
4. Add your Firebase configuration to environment files

### 5. Run the Application

**Development Mode:**
```bash
npm start
# or
ng serve
```

**Production Build:**
```bash
npm run build:prod
```

**Development Build with Watch:**
```bash
npm run watch
```

## 🏗️ Project Structure

```
src/
├── app/
│   ├── authentication/     # Login/logout components
│   ├── board/             # Task board and card management
│   ├── core/              # Core services, interfaces, and state
│   ├── home/              # Dashboard home components
│   ├── layout/            # Main layout and navigation
│   ├── projects/          # Project management components
│   ├── shared/            # Reusable components and utilities
│   └── workflow/          # AI workflow generation
├── assets/                 # Static assets and mock data
├── environments/           # Environment configurations
└── styles/                # Global styles and themes
```

## 🔧 Key Components

### Authentication Module
- User login/logout functionality
- Google OAuth integration
- Role-based access control

### Board Module
- Kanban board implementation
- Card creation and management
- Drag and drop functionality
- Real-time updates

### Projects Module
- Project creation and management
- Team collaboration features
- Permission management
- Project analytics

### Workflow Module
- AI-powered workflow generation
- Chat-based interface
- Predefined workflow templates
- Custom workflow creation

## 🎯 Usage

### Getting Started
1. **Login**: Use your Google account to access the application
2. **Create Project**: Start by creating a new project
3. **Add Tasks**: Create tasks and organize them on the board
4. **Generate Workflows**: Use AI to generate custom workflows
5. **Collaborate**: Invite team members and assign tasks

### Board Management
- **Columns**: Organize tasks by status (To Do, In Progress, Done)
- **Cards**: Detailed task information with descriptions, assignees, and due dates
- **Labels**: Categorize tasks with color-coded labels
- **Priority**: Set task priorities for better organization

### Workflow Generation
1. Navigate to "Generate Workflow"
2. Select a predefined topic or describe your requirements
3. AI will generate a custom workflow
4. Review and save the generated workflow
5. Convert to project tasks

## 🧪 Testing

Run the test suite:
```bash
npm test
```

Run tests with coverage:
```bash
ng test --code-coverage
```

## 🚀 Deployment

### Firebase Hosting
```bash
npm run deploy
```

### Docker
```bash
docker build -t workflow-manager .
docker run -p 80:80 workflow-manager
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔮 Roadmap

- [ ] Mobile app development
- [ ] Advanced analytics and reporting
- [ ] Integration with third-party tools
- [ ] Multi-language support
- [ ] Advanced AI workflow optimization
- [ ] Real-time collaboration features

---

**Built with ❤️ using Angular 19 and modern web technologies**