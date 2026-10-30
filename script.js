// WorkBC Notes: Save, load, download, and clear notes.

const form = document.getElementById("workbc-notes-form");
const statusMessage = document.getElementById("notes-status");

const storageKey = "workbcCareerDevelopmentNotes";

const fieldIds = [
    "meeting-date",
    "career-options",
    "training-resources",
    "skills-to-develop",
    "employment-opportunities",
    "next-steps",
    "follow-up-date",
    "additional-notes"
];

function getNotes() {
    const notes = {};

    fieldIds.forEach(function (id) {
        notes[id] = document.getElementById(id).value;
    });

    return notes;
}

function saveNotes() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(getNotes()));
        statusMessage.textContent =
            "Your notes have been saved in this browser.";
    } catch (error) {
        statusMessage.textContent =
            "Unable to save notes. Please download a copy instead.";
    }
}

function loadNotes() {
    try {
        const savedNotes = localStorage.getItem(storageKey);

        if (!savedNotes) {
            return;
        }

        const notes = JSON.parse(savedNotes);

        fieldIds.forEach(function (id) {
            const field = document.getElementById(id);

            if (field && typeof notes[id] === "string") {
                field.value = notes[id];
            }
        });
    } catch (error) {
        statusMessage.textContent =
            "Saved notes could not be loaded.";
    }
}

function downloadNotes() {
    const notes = getNotes();

    const labels = {
        "meeting-date": "Meeting Date",
        "career-options": "Career Options Discussed",
        "training-resources": "Recommended Training or Resources",
        "skills-to-develop": "Skills to Develop",
        "employment-opportunities": "Employment Opportunities",
        "next-steps": "My Next Steps",
        "follow-up-date": "Follow-Up Date",
        "additional-notes": "Additional Notes"
    };

    let content = "WORKBC CAREER DEVELOPMENT MEETING NOTES\n\n";

    fieldIds.forEach(function (id) {
        content += labels[id] + ":\n";
        content += (notes[id] || "Not entered") + "\n\n";
    });

    const file = new Blob([content], {
        type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "WorkBC-Meeting-Notes.txt";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    statusMessage.textContent =
        "Your notes have been downloaded.";
}

function clearNotes() {
    const confirmed = window.confirm(
        "Are you sure you want to clear all your meeting notes? " +
        "Download a copy first if you want to keep them."
    );

    if (!confirmed) {
        return;
    }

    form.reset();

    try {
        localStorage.removeItem(storageKey);
        statusMessage.textContent =
            "Your meeting notes have been cleared.";
    } catch (error) {
        statusMessage.textContent =
            "The form was cleared, but saved browser data could not be removed.";
    }
}

document.getElementById("save-notes").addEventListener("click", saveNotes);

document.getElementById("download-notes").addEventListener(
    "click",
    downloadNotes
);

document.getElementById("clear-notes").addEventListener(
    "click",
    clearNotes
);

loadNotes();