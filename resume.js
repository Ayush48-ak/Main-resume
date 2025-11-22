// --- DOM Elements ---
const editBtn = document.getElementById("editBtn");
const saveBtn = document.getElementById("saveBtn");
const showBtn = document.getElementById("showBtn");
const historyBtn = document.getElementById("historyBtn");
const addSectionBtn = document.getElementById("addSectionBtn");

const sidebar = document.querySelector(".sidebar");
const mainContent = document.querySelector(".main-content");
const resumeContainer = document.querySelector(".resume-container");
const controlButtons = document.querySelector(".controls");

// Get current user email from localStorage (saved during login)
const currentUser = localStorage.getItem("currentUser") || "defaultUser";


// --- 1. LOAD RESUME DATA ON PAGE LOAD (FIXED!) ---
window.addEventListener("DOMContentLoaded", () => {
    const storedResumes = JSON.parse(localStorage.getItem("resumes")) || {};
    let userData = storedResumes[currentUser]?.latest;

    // --- THIS IS THE BUG FIX ---
    // Check if userData is valid AND has the correct properties.
    if (
        !userData || 
        !userData.header || 
        !Array.isArray(userData.sidebar) || 
        !Array.isArray(userData.main)
    ) {
        // If data is missing, corrupt, or in an old format,
        // just let the default HTML page render.
        console.warn("Saved data is corrupt or missing. Loading default page HTML.");
        
        // Optional: Clean up the corrupt data
        if (storedResumes[currentUser]) {
            delete storedResumes[currentUser].latest;
            localStorage.setItem("resumes", JSON.stringify(storedResumes));
        }
        
        return; // <-- This stops the script and shows your HTML.
    }
    
    // --- If we are here, the data is valid ---
    console.log("Found valid saved data. Building resume...");

    // NOW we can safely clear the default HTML
    sidebar.innerHTML = ""; 
    mainContent.innerHTML = "";

    // Load Header
    const header = document.createElement("header");
    header.innerHTML = `<div class="editable-content">${userData.header}</div>`;
    mainContent.appendChild(header);

    // Load Sidebar Sections
    userData.sidebar.forEach(section => {
        const newSection = createSectionElement(section.title, section.html);
        sidebar.appendChild(newSection);
    });

    // Load Main Content Sections
    userData.main.forEach(section => {
        const newSection = createSectionElement(section.title, section.html);
        mainContent.appendChild(newSection);
    });

    // Re-add control buttons at the end
    mainContent.appendChild(controlButtons);
});

// Helper function to create a new section element
function createSectionElement(title, html) {
    const section = document.createElement("div");
    section.className = (title === 'Contact') ? "info section" : "section";
    
    section.innerHTML = `
        <h2>${title}</h2>
        <div class="editable-content">
            ${html}
        </div>
        <span class="move-controls">
            <button class="move-up" title="Move Up">⬆</button>
            <button class="move-down" title="Move Down">⬇</button>
        </span>
    `;
    return section;
}

// --- 2. ENABLE EDITING MODE ---
editBtn.addEventListener("click", () => {
    const editableSections = document.querySelectorAll(".editable-content");
    editableSections.forEach(section => {
        section.setAttribute("contenteditable", "true");
        section.classList.add("is-editing");
    });
    const moveControls = document.querySelectorAll(".move-controls");
    moveControls.forEach(controls => {
        controls.style.display = "flex";
    });
    editBtn.style.display = "none";
    saveBtn.style.display = "inline-block";
    addSectionBtn.style.display = "inline-block";
});

// --- 3. SAVE AND DISABLE EDITING ---
saveBtn.addEventListener("click", () => {
    const storedResumes = JSON.parse(localStorage.getItem("resumes")) || {};
    
    const newSaveData = {
        header: document.querySelector("header .editable-content").innerHTML,
        sidebar: [],
        main: []
    };

    document.querySelectorAll(".sidebar .section").forEach(section => {
        newSaveData.sidebar.push({
            title: section.querySelector("h2").textContent,
            html: section.querySelector(".editable-content").innerHTML
        });
    });

    document.querySelectorAll(".main-content .section").forEach(section => {
        newSaveData.main.push({
            title: section.querySelector("h2").textContent,
            html: section.querySelector(".editable-content").innerHTML
        });
    });

    let history = storedResumes[currentUser]?.history || [];
    const timestamp = new Date().toLocaleString();
    history.push({ timestamp, data: { ...newSaveData } });

    storedResumes[currentUser] = { latest: newSaveData, history };
    localStorage.setItem("resumes", JSON.stringify(storedResumes));

    const editableSections = document.querySelectorAll(".editable-content");
    editableSections.forEach(section => {
        section.setAttribute("contenteditable", "false");
        section.classList.remove("is-editing");
    });

    const moveControls = document.querySelectorAll(".move-controls");
    moveControls.forEach(controls => {
        controls.style.display = "none";
    });

    saveBtn.style.display = "none";
    editBtn.style.display = "inline-block";
    addSectionBtn.style.display = "none";

    alert("Your resume has been saved successfully!");
});

// --- 4. ADD NEW SECTION BUTTON ---
addSectionBtn.addEventListener("click", () => {
    const title = prompt("Enter new section title (e.g., Projects):");
    if (!title) return;

    let location = prompt("Where to add? Type 'sidebar' or 'main':").toLowerCase();
    while (location !== 'sidebar' && location !== 'main') {
        if (location === null) return; // User cancelled
        location = prompt("Invalid. Please type 'sidebar' or 'main':").toLowerCase();
    }

    const newSection = createSectionElement(title, "<p>Add your content here...</p>");
    
    if (location === 'sidebar') {
        sidebar.appendChild(newSection);
    } else {
        mainContent.insertBefore(newSection, controlButtons);
    }

    const newContent = newSection.querySelector(".editable-content");
    newContent.setAttribute("contenteditable", "true");
    newContent.classList.add("is-editing");
    
    newSection.querySelector(".move-controls").style.display = "flex";
    newSection.scrollIntoView({ behavior: 'smooth' });
});

// --- 5. SECTION REORDERING (Move Up/Down) ---
resumeContainer.addEventListener("click", (e) => {
    const section = e.target.closest(".section");
    if (!section) return;

    if (e.target.classList.contains("move-up")) {
        const previousSection = section.previousElementSibling;
        if (previousSection && !previousSection.matches('header')) {
            section.parentElement.insertBefore(section, previousSection);
        }
    }

    if (e.target.classList.contains("move-down")) {
        const nextSection = section.nextElementSibling;
        if (nextSection && !nextSection.matches('.controls')) {
            section.parentElement.insertBefore(nextSection, section);
        }
    }
});

// --- 6. PREVIEW / SHOW FINAL RESUME ---
showBtn.addEventListener("click", () => {
    const editableSections = document.querySelectorAll(".editable-content");
    editableSections.forEach(section => {
        section.setAttribute("contenteditable", "false");
        section.classList.remove("is-editing");
    });
    const moveControls = document.querySelectorAll(".move-controls");
    moveControls.forEach(controls => {
        controls.style.display = "none";
    });
    saveBtn.style.display = "none";
    addSectionBtn.style.display = "none";
    editBtn.style.display = "inline-block";
});

// --- 7. GO TO HISTORY PAGE ---
historyBtn.addEventListener("click", () => {
    window.location.href = "history.html";
});