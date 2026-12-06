# Cornell Class Roster and Degree Planner

Interactive website prototype based on the Cornell INFO 5125 Group 15 Figma designs.

## Demo

When GitHub Pages is enabled for the repository root, visit:

https://shiningcao77.github.io/portfolio/class-roster-demo/

## Demo walkthrough

1. Open Degree Tracker to see the 30 credit MPS Information Science sample.
2. Open Course Search, expand Advanced Filters, select INFO and Level 5000.
3. Open INFO 5125 to inspect course information, CU Reviews and GPA Distribution.
4. Save a course to Favorites, or add INFO 5125 to the Course Planner.
5. Add INFO 5055 to the Course Planner.
6. Open Course Planner to view planned credits, weekly schedule and Projected Changes.
7. Return to Degree Tracker to see the projected graduation progress.
8. Use Reset Demo to clear the prototype's local saved state.

## Features

Course search, category filters, course detail tabs, example CU Reviews, example GPA Distribution, Favorites, Course Planner, simplified weekly schedule, personalized MPS degree tracker and projected credit allocation.

The interface uses Cornell Red, a pale rose navigation bar, Inter and Arimo fonts, and consistent cards inspired by the Figma design.

## Example calculations

Total required credits: 30

Credits completed: 15.5

With two illustrative 3 credit HSS courses added to the planner:

Credits planned: 6

Projected credits: 21.5

Projected remaining: 8.5

Completed academic credits never increase when a course is simply planned. Allocation uses remaining degree category capacity first and then counts unused eligible credits toward additional credits, without counting any academic credit twice.

## Important limitations

This is a front end prototype, not a Cornell registrar integration or official degree audit.

Course availability, names beyond the central examples, instructor names, meeting times, semester assignments, ratings, review text and GPA distributions are illustrative and should not be treated as verified Cornell records. Credit applicability to official degree requirements must be independently checked.

Favorites and planned courses are stored in the visitor's browser via localStorage, not on a server.

The original Figma source is unchanged.

## Technology

Static HTML, CSS and vanilla JavaScript. No build step or backend required. Open index.html locally or serve from GitHub Pages.
