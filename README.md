# Skynet Internship Finder

## Project Overview

Skynet Internship Finder is a web application designed to help students find internships more efficiently. Many existing internship platforms make it difficult for students to narrow down listings based on their specific interests, skills, and preferred locations.

Skynet addresses this problem by collecting internship listings from multiple sources and providing customizable search and filtering options. Students can browse opportunities, save internships they are interested in, and keep track of positions they have already applied to.

The project originally started as a terminal-based prototype and was later developed into a web application with a more accessible and interactive user interface.

## Features

- **Internship Discovery:** Collect internship listings from multiple sources, including SimplifyJobs, Greenhouse, and Lever.
- **Search:** Search for internships based on job titles, companies, and keywords.
- **Location Filtering:** Narrow down internships based on preferred locations.
- **Keyword Filtering:** Include or exclude specific keywords and phrases.
- **Opportunity Type Filtering:** Filter listings based on opportunity type.
- **Posting Date Filtering:** Find internships based on when they were posted.
- **Saved Roles:** Save internships to view later.
- **Application Tracking:** Mark internships as applied and filter out positions that have already been applied to.
- **Light and Dark Mode:** Switch between light and dark themes.
- **Automatic and Manual Refresh:** Update internship listings without restarting the application.
- **Application Links:** Access the original application page directly from each listing.

## Technologies Used

- JavaScript
- HTML
- CSS
- Node.js
- Express.js
- Git and GitHub
- GitHub Actions
- ESLint

## Installation and Setup

### Prerequisites

- Node.js 20 or newer
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/D1egoR0mero/Skynet-2.git
cd Skynet-2
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the web application

```bash
npm run web
```

### 4. Open the application

Open the following address in your browser:

[http://localhost:3000](http://localhost:3000)

Keep the terminal running while using the application. To stop the application, press `Ctrl + C` in the terminal.

## Using the Application

1. Open the web application in your browser.
2. Browse the available internship listings in the Explore view.
3. Use the search bar and filters to narrow down the results.
4. Save internships that you are interested in.
5. Click an internship's application link to visit the original job posting.
6. Mark internships as applied after submitting an application.
7. Use the Saved view to revisit previously saved opportunities.

## Keyword Filtering

The application supports separate include and exclude keyword fields. Multiple keywords or phrases can be separated using commas.

### Include Keywords

Include keywords use **AND logic**, meaning that every included keyword must appear in the listing's title or company text.

For example:

```text
software, engineering, intern
```

A listing must contain all three keywords to appear in the results.

### Exclude Keywords

Exclude keywords use **OR logic**, meaning that a listing is removed if it contains any of the excluded keywords.

For example:

```text
senior, manager, director
```

Any listing containing one or more of these keywords will be removed from the results.

Keyword matching is case-insensitive, ignores surrounding spaces, and uses literal substring matching.

Keyword filters can be combined with the other available search filters. The Clear Filters button resets the search filters while keeping the selected Explore or Saved view.

## System Architecture

Skynet uses a client-server architecture consisting of three main components:

- **Frontend:** Built using HTML, CSS, and JavaScript. It displays internship listings and handles user interactions, filtering, saved roles, application tracking, and theme switching.
- **Backend:** Built using Node.js and Express.js. It handles requests from the frontend, collects internship listings, and manages cached data.
- **Data Sources:** Internship listings are collected from external sources, including SimplifyJobs and configured Greenhouse and Lever job boards.

## Project Structure

```text
Skynet-2/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── src/
│   └── sources/
├── data/
├── docs/
│   ├── ai/
│   ├── design/
│   ├── requirements/
│   └── testing/
├── test/
├── .github/
│   └── workflows/
├── server.js
├── job-boards.json
├── package.json
└── README.md
```

- `public/` — Frontend files for the web application.
- `src/` — Internship collection and processing logic.
- `data/` — Cached internship listings.
- `docs/` — Project requirements, design decisions, testing documentation, and AI usage disclosures.
- `test/` — Automated tests.
- `.github/workflows/` — GitHub Actions workflows.
- `server.js` — Web application server.
- `job-boards.json` — Configuration for external job boards.
- `package.json` — Project dependencies and npm scripts.

## Testing

Run all automated tests using:

```bash
npm test
```

The tests cover functionality including:

- Internship data sources
- Server endpoints
- Internship listing display
- Search and filtering
- Include and exclude keywords
- User interface functionality
- Applied-role tracking

Tests use fixture data instead of making requests to live internship providers. Server integration tests require an environment that supports local listening sockets.

Additional testing documentation is available in [PM2.1 Test Coverage](docs/testing/PM2.1-test-coverage.md).

## Continuous Integration

The project uses GitHub Actions to automate continuous integration and support code quality and testing throughout development. ESLint is used to help maintain consistent code quality.

## Project Documentation

- [Requirements](docs/requirements/)
- [Design Documentation](docs/design/)
- [Testing Documentation](docs/testing/)
- [Verification Report](docs/verification-report.md)
- [AI Usage Documentation](docs/ai/)
- [PM2.2 AI Assistance Disclosure](docs/ai/PM2.2-ai-usage.md)

## Contributors

### Original Project Authors

- Colin Michael (rcolinmichael)
- Connor Williams (williamsconnor24)
- Stephen Hull (stephenhull)

### Skynet-2 Development Team

- Sandhya Bontu
- Diego Romero
- Ayesha Saiyed
- Seoyeon Kim
- Jannie Torrico
