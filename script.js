
/* =====================================================
   WORKBC CAREER DEVELOPMENT NOTES
   Enhanced JavaScript Application
   Features:
   - Automatic saving
   - Load saved notes
   - Download TXT
   - Print / Save as PDF
   - Clear notes
   - Save status indicator
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // ================================================
    // 1. ELEMENT REFERENCES
    // ================================================

    const form = document.getElementById("workbc-notes-form");
    const statusMessage = document.getElementById("notes-status");

    const saveButton = document.getElementById("save-notes");
    const downloadButton = document.getElementById("download-notes");
    const clearButton = document.getElementById("clear-notes");

    const storageKey = "workbcCareerDevelopmentNotes";

    // Stop if the notes form is not on this page
    if (!form) {
        return;
    }

    // ================================================
    // 2. FORM FIELD DEFINITIONS
    // ================================================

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


    // ================================================
    // 3. STATUS MESSAGE
    // ================================================

    function showStatus(message, type = "success") {

        if (!statusMessage) return;

        statusMessage.textContent = message;

        statusMessage.className = "notes-status " + type;

        statusMessage.setAttribute("role", "status");
        statusMessage.setAttribute("aria-live", "polite");

    }


    // ================================================
    // 4. GET FORM DATA
    // ================================================

    function getNotes() {

        const notes = {};

        fieldIds.forEach(function (id) {

            const field = document.getElementById(id);

            notes[id] = field ? field.value.trim() : "";

        });

        return notes;

    }


    // ================================================
    // 5. SAVE NOTES
    // ================================================

    function saveNotes(showMessage = true) {

        try {

            const notes = getNotes();

            const savedData = {
                notes: notes,
                lastSaved: new Date().toISOString()
            };

            localStorage.setItem(
                storageKey,
                JSON.stringify(savedData)
            );

            if (showMessage) {

                const savedTime = new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                });

                showStatus(
                    "All notes saved successfully at " + savedTime + ".",
                    "success"
                );

            }

            return true;

        } catch (error) {

            showStatus(
                "Unable to save notes. Please download a backup.",
                "error"
            );

            return false;

        }

    }


    // ================================================
    // 6. LOAD SAVED NOTES
    // ================================================

    function loadNotes() {

        try {

            const savedData = localStorage.getItem(storageKey);

            if (!savedData) {

                showStatus(
                    "Start entering your meeting notes. Changes will be saved automatically.",
                    "info"
                );

                return;

            }

            const parsedData = JSON.parse(savedData);

            // Support both the enhanced format and
            // the previous version of your notes.
            const notes = parsedData.notes || parsedData;

            fieldIds.forEach(function (id) {

                const field = document.getElementById(id);

                if (
                    field &&
                    typeof notes[id] === "string"
                ) {

                    field.value = notes[id];

                }

            });

            if (parsedData.lastSaved) {

                const savedDate = new Date(parsedData.lastSaved);

                showStatus(
                    "Your previous notes were restored. Last saved: " +
                    savedDate.toLocaleString() + ".",
                    "success"
                );

            } else {

                showStatus(
                    "Your previously saved notes have been restored.",
                    "success"
                );

            }

        } catch (error) {

            showStatus(
                "Saved notes could not be loaded. You can still enter new notes.",
                "error"
            );

        }

    }


    // ================================================
    // 7. AUTOMATIC SAVE
    // ================================================

    let autoSaveTimer;

    function handleAutoSave() {

        showStatus(
            "Changes detected. Saving your notes...",
            "info"
        );

        clearTimeout(autoSaveTimer);

        autoSaveTimer = setTimeout(function () {

            saveNotes(false);

            if (statusMessage) {

                showStatus(
                    "Your notes are saved automatically.",
                    "success"
                );

            }

        }, 700);

    }

    fieldIds.forEach(function (id) {

        const field = document.getElementById(id);

        if (field) {

            field.addEventListener("input", handleAutoSave);

            field.addEventListener("change", handleAutoSave);

        }

    });


    // ================================================
    // 8. MANUAL SAVE BUTTON
    // ================================================

    if (saveButton) {

        saveButton.addEventListener("click", function (event) {

            event.preventDefault();

            clearTimeout(autoSaveTimer);

            saveNotes(true);

        });

    }


    // ================================================
    // 9. DOWNLOAD TEXT FILE
    // ================================================

    function downloadNotes() {

        const notes = getNotes();

        const date = new Date().toLocaleDateString();

        let content = "";

        content += "WORKBC CAREER DEVELOPMENT MEETING NOTES\n";
        content += "=========================================\n\n";

        content += "Downloaded: " + date + "\n\n";

        fieldIds.forEach(function (id) {

            content += labels[id] + "\n";
            content += "-".repeat(labels[id].length) + "\n";

            content += notes[id] || "Not entered";

            content += "\n\n";

        });

        content += "=========================================\n";
        content += "PERSONAL CAREER DEVELOPMENT RECORD\n";

        const file = new Blob(
            ["\uFEFF" + content],
            { type: "text/plain;charset=utf-8" }
        );

        const url = URL.createObjectURL(file);

        const link = document.createElement("a");

        link.href = url;

        link.download =
            "WorkBC-Career-Development-Meeting-Notes.txt";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(function () {

            URL.revokeObjectURL(url);

        }, 1000);

        showStatus(
            "Your meeting notes have been downloaded.",
            "success"
        );

    }


    if (downloadButton) {

        downloadButton.addEventListener("click", function (event) {

            event.preventDefault();

            downloadNotes();

        });

    }


    // ================================================
    // 10. PRINT OR SAVE AS PDF
    // ================================================

    function printNotes() {

        clearTimeout(autoSaveTimer);

        const saved = saveNotes(false);

        if (!saved) return;

        const notes = getNotes();

        const printWindow = window.open("", "_blank");

        if (!printWindow) {

            showStatus(
                "Please allow pop-ups to print or save your notes as PDF.",
                "error"
            );

            return;

        }

        let printContent = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">

                <title>WorkBC Career Development Meeting Notes</title>

                <style>

                    body {
                        font-family: Arial, sans-serif;
                        color: #263445;
                        max-width: 800px;
                        margin: 40px auto;
                        padding: 20px;
                        line-height: 1.7;
                    }

                    h1 {
                        color: #102a43;
                        border-bottom: 3px solid #159a91;
                        padding-bottom: 15px;
                    }

                    h2 {
                        color: #244e70;
                        font-size: 17px;
                        margin-top: 25px;
                    }

                    .date {
                        color: #64748b;
                        font-size: 13px;
                    }

                    .note {
                        white-space: pre-wrap;
                        background: #f4f7fb;
                        border-left: 4px solid #159a91;
                        padding: 12px;
                        border-radius: 5px;
                        min-height: 25px;
                    }

                    footer {
                        margin-top: 40px;
                        border-top: 1px solid #dce5ec;
                        padding-top: 15px;
                        font-size: 12px;
                        color: #64748b;
                    }

                    @media print {
                        body {
                            margin: 10mm;
                            padding: 0;
                        }

                        .note {
                            break-inside: avoid;
                        }
                    }

                </style>

            </head>

            <body>

                <h1>WorkBC Career Development Meeting Notes</h1>

                <p class="date">
                    Prepared on: ${escapeHTML(new Date().toLocaleDateString())}
                </p>
        `;

        fieldIds.forEach(function (id) {

            printContent += `
                <h2>${escapeHTML(labels[id])}</h2>

                <div class="note">${
                    escapeHTML(notes[id] || "Not entered")
                }</div>
            `;

        });

        printContent += `
                <footer>
                    Personal Career Development Record
                </footer>

            </body>
            </html>
        `;

        printWindow.document.open();

        printWindow.document.write(printContent);

        printWindow.document.close();

        printWindow.onload = function () {

            printWindow.focus();

            printWindow.print();

        };

        showStatus(
            "Print view opened. Select Save as PDF in your printer options.",
            "success"
        );

    }


    // Escape user-entered text before inserting it into print HTML
    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, function (character) {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];

        });

    }


    // Add a print button if your HTML includes it
    const printButton = document.getElementById("print-notes");

    if (printButton) {

        printButton.addEventListener("click", function (event) {

            event.preventDefault();

            printNotes();

        });

    }


    // ================================================
    // 11. CLEAR NOTES
    // ================================================

    function clearNotes() {

        const confirmed = window.confirm(
            "Are you sure you want to clear all your meeting notes?\n\n" +
            "Download a backup first if you want to keep a copy."
        );

        if (!confirmed) return;

        clearTimeout(autoSaveTimer);

        form.reset();

        try {

            localStorage.removeItem(storageKey);

            showStatus(
                "Your meeting notes have been cleared successfully.",
                "success"
            );

        } catch (error) {

            showStatus(
                "The form was cleared, but browser storage could not be removed.",
                "error"
            );

        }

    }


    if (clearButton) {

        clearButton.addEventListener("click", function (event) {

            event.preventDefault();

            clearNotes();

        });

    }


    // ================================================
    // 12. INITIALIZE APPLICATION
    // ================================================

    loadNotes();


    // Save automatically when the visitor leaves the page
    window.addEventListener("pagehide", function () {

        clearTimeout(autoSaveTimer);

        saveNotes(false);

    });

});
