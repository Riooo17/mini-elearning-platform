// script.js
let courses = [
  {
    id: 1,
    title: "HTML Basics",
    description: "Learn the fundamentals of HTML.",
    lessons: ["Introduction to HTML", "Tags & Elements", "Building a Simple Page"],
    completed: false
  },
  {
    id: 2,
    title: "CSS Styling",
    description: "Learn how to style websites with CSS.",
    lessons: ["Selectors & Properties", "Flexbox", "Responsive Design"],
    completed: false
  },
  {
    id: 3,
    title: "JavaScript Essentials",
    description: "Master the basics of JavaScript.",
    lessons: ["Variables & Functions", "DOM Manipulation", "Events & Loops"],
    completed: false
  }
];

// Render all courses
function renderCourses() {
  const app = document.getElementById("app");
  app.innerHTML = "<h2>Available Courses</h2>";

  courses.forEach(course => {
    const div = document.createElement("div");
    div.className = "course";
    div.innerHTML = `
      <h3>${course.title}</h3>
      <p>${course.description}</p>
      <button onclick="viewCourse(${course.id})">View Details</button>
    `;
    app.appendChild(div);
  });
}

// View single course details
function viewCourse(id) {
  const course = courses.find(c => c.id === id);
  const app = document.getElementById("app");

  app.innerHTML = `
    <h2>${course.title}</h2>
    <p>${course.description}</p>
    <h4>Lessons</h4>
    <ul>
      ${course.lessons.map(l => `<li>${l}</li>`).join("")}
    </ul>
    <p>Status: ${course.completed ? "Completed ✅" : "In Progress"}</p>
    <button onclick="markCompleted(${course.id})">Mark as Completed</button>
    <button id="aiHelpBtn">🤖 Ask AI for Help</button>
    <div id="aiResponse" class="ai-box">AI Tutor: </div>
    <br><button onclick="renderCourses()">← Back</button>
  `;

  // Attach AI help button
  document.getElementById("aiHelpBtn").addEventListener("click", async () => {
    const aiResponseDiv = document.getElementById("aiResponse");
    aiResponseDiv.innerText = "AI Tutor: ";

    try {
      const res = await fetch("http://localhost:3000/ask-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: `Explain more about ${course.title}` })
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        aiResponseDiv.innerText += chunk;
      }
    } catch (err) {
      aiResponseDiv.innerText = "⚠️ Error: " + err.message;
    }
  });
}

// Mark course as completed
function markCompleted(id) {
  const course = courses.find(c => c.id === id);
  course.completed = true;
  viewCourse(id);
}

// Initial render
renderCourses();
