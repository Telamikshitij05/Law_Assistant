
const lawQuery = document.getElementById("lawQuery");
const searchBtn = document.getElementById("searchBtn");
const searchStatus = document.getElementById("searchStatus");
const results = document.getElementById("results");

const documentInput = document.getElementById("documentInput");
const fileName = document.getElementById("fileName");
const ocrBtn = document.getElementById("ocrBtn");
const ocrStatus = document.getElementById("ocrStatus");
const progressContainer = document.getElementById("ocrProgressContainer");
const ocrProgress = document.getElementById("ocrProgress");
const documentResult = document.getElementById("documentResult");
const extractedText = document.getElementById("extractedText");
const simpleText = document.getElementById("simpleText");

let selectedFile = null;

// Escape HTML to avoid rendering user/database content as HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[character]));
}


// ===============================
// LAW SEARCH
// ===============================

async function searchLaws() {

    const query = lawQuery.value.trim();

    if (!query) {
        searchStatus.textContent = "Please enter a legal query.";
        results.innerHTML = "";
        return;
    }

    searchStatus.textContent = "Searching legal database...";
    results.innerHTML = "";

    try {

        const response = await fetch(
            `/api/laws/search?q=${encodeURIComponent(query)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Search failed.");
        }

        searchStatus.textContent = `${data.length} result(s) found.`;

        if (data.length === 0) {

            results.innerHTML = `
                <div class="empty-state">
                    No matching laws found.
                    Try another keyword or section number.
                </div>
            `;

            return;
        }

        data.forEach(law => {

            const card = document.createElement("article");
            card.className = "law-card";

            card.innerHTML = `
                <span class="law-label">
                    ${escapeHTML(law.actName)}
                </span>

                <h3>Section ${escapeHTML(law.section)}</h3>

                <h4>${escapeHTML(law.title)}</h4>

                <p>
                    <strong>Legal Description:</strong>
                    ${escapeHTML(law.description)}
                </p>

                <p class="explanation">
                    <strong>Easy Explanation:</strong><br>
                    ${escapeHTML(law.simpleExplanation)}
                </p>
            `;

            results.appendChild(card);
        });

    } catch (error) {

        console.error(error);
        searchStatus.textContent =
            "Unable to connect to the server. Please try again.";
    }
}

searchBtn.addEventListener("click", searchLaws);

lawQuery.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchLaws();
    }
});


// ===============================
// DOCUMENT UPLOAD
// ===============================

documentInput.addEventListener("change", function() {

    const file = documentInput.files[0];

    selectedFile = null;
    ocrBtn.disabled = true;
    documentResult.style.display = "none";
    ocrStatus.textContent = "";
    progressContainer.style.display = "none";

    if (!file) {
        fileName.textContent = "";
        return;
    }

    const allowedTypes = ["image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
        fileName.textContent = "Only JPG and PNG images are supported.";
        documentInput.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        fileName.textContent = "File size must be below 5 MB.";
        documentInput.value = "";
        return;
    }

    selectedFile = file;
    fileName.textContent = `Selected: ${file.name}`;
    ocrBtn.disabled = false;
});


// ===============================
// OCR TEXT EXTRACTION
// ===============================

ocrBtn.addEventListener("click", async function() {

    if (!selectedFile) {
        ocrStatus.textContent = "Please select a document image first.";
        return;
    }

    ocrBtn.disabled = true;
    documentResult.style.display = "none";
    progressContainer.style.display = "block";
    ocrProgress.style.width = "0%";

    ocrStatus.textContent = "Initializing OCR engine...";

    try {

        const result = await Tesseract.recognize(
            selectedFile,
            "eng",
            {
                logger: function(message) {

                    if (message.status) {
                        ocrStatus.textContent = message.status;
                    }

                    if (message.progress !== undefined) {
                        const percentage = Math.round(
                            message.progress * 100
                        );

                        ocrProgress.style.width = percentage + "%";
                    }
                }
            }
        );

        const text = result.data.text.trim();

        if (!text) {
            throw new Error("No readable text found in the image.");
        }

        extractedText.textContent = text;

        const explanation = makeSimpleExplanation(text);

        simpleText.innerHTML = explanation;

        documentResult.style.display = "grid";

        ocrStatus.textContent = "Text extraction completed successfully.";

    } catch (error) {

        console.error(error);
        ocrStatus.textContent =
            error.message || "OCR failed. Please try another image.";

    } finally {

        ocrBtn.disabled = !selectedFile;
    }
});


// ===============================
// BASIC EASY-LANGUAGE EXPLANATION
// ===============================

function makeSimpleExplanation(text) {

    // Basic rule-based conversion.
    // This is not AI legal analysis.

    let cleaned = text
        .replace(/\s+/g, " ")
        .trim();

    if (!cleaned) {
        return "<p>No text available for explanation.</p>";
    }

    const replacements = [
        [/\bhereinafter\b/gi, "from now on in this document"],
        [/\bwhereas\b/gi, "considering that"],
        [/\bthereof\b/gi, "of that"],
        [/\btherein\b/gi, "in that"],
        [/\bhereby\b/gi, "by this document"],
        [/\bnotwithstanding\b/gi, "even if"],
        [/\baforementioned\b/gi, "mentioned earlier"],
        [/\bliable\b/gi, "legally responsible"],
        [/\bjurisdiction\b/gi, "legal authority to deal with the matter"],
        [/\bdeceased\b/gi, "person who has died"],
        [/\bplaintiff\b/gi, "person who brings a civil case"],
        [/\bdefendant\b/gi, "person against whom a case is filed"],
        [/\baccused\b/gi, "person alleged to have committed an offence"],
        [/\bprosecution\b/gi, "criminal case brought by the State"],
        [/\bremedy\b/gi, "legal solution"],
        [/\bcontract\b/gi, "legal agreement"],
        [/\bpossession\b/gi, "having or holding something"],
        [/\bsubsequent\b/gi, "later"],
        [/\bprior\b/gi, "before"],
        [/\bcommence\b/gi, "begin"],
        [/\bterminate\b/gi, "end"],
        [/\bprovision\b/gi, "legal rule"],
        [/\bpunishable\b/gi, "can be punished under law"],
        [/\bcontravention\b/gi, "violation of a rule or law"],
        [/\bmandatory\b/gi, "required"],
        [/\bdiscretion\b/gi, "authority to decide"],
        [/\bconsent\b/gi, "permission"],
        [/\bmonetary\b/gi, "related to money"],
        [/\bexecute\b/gi, "formally sign or carry out"],
        [/\bexecution\b/gi, "carrying out"],
        [/\bsubstantiate\b/gi, "support with evidence"],
        [/\bprocedure\b/gi, "process"]
    ];

    replacements.forEach(([pattern, replacement]) => {
        cleaned = cleaned.replace(pattern, replacement);
    });

    // Divide text into readable sentences
    const sentences = cleaned.match(/[^.!?]+[.!?]*/g) || [cleaned];

    let html = `
        <p><strong>Simple Summary:</strong></p>
        <p>This is a basic explanation created using simple word replacement.
        It may not fully explain the legal meaning of the document.</p>
    `;

    sentences.forEach(sentence => {

        const trimmed = sentence.trim();

        if (trimmed) {
            html += `<p>${escapeHTML(trimmed)}</p>`;
        }
    });

    html += `
        <p><strong>Note:</strong> This simplified text may not preserve
        the exact legal meaning. Consult a lawyer before making legal decisions.</p>
    `;

    return html;
}
