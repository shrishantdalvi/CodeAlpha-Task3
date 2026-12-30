
// =================================
// IRIS AI - JAVASCRIPT
// =================================


// MOBILE NAVIGATION

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function () {

        const isOpen = navLinks.classList.toggle("show");

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.textContent = isOpen ? "✕" : "☰";

    });


    // CLOSE MENU AFTER CLICKING A LINK

    const navigationItems = document.querySelectorAll(".nav-links a");

    navigationItems.forEach(function (link) {

        link.addEventListener("click", function () {

            navLinks.classList.remove("show");

            menuToggle.textContent = "☰";

            menuToggle.setAttribute("aria-expanded", "false");

        });

    });

}


// ACTIVE NAVIGATION LINK

const navigationItems = document.querySelectorAll(".nav-links a");

navigationItems.forEach(function (link) {

    link.addEventListener("click", function () {

        navigationItems.forEach(function (item) {
            item.classList.remove("active");
        });

        link.classList.add("active");

    });

});



// ACTIVE NAVIGATION LINK

navigationItems.forEach(function (link) {

    link.addEventListener("click", function () {

        navigationItems.forEach(function (item) {
            item.classList.remove("active");
        });

        link.classList.add("active");

    });

});


// CONSOLE MESSAGE

console.log("IRIS AI Homepage loaded successfully!");

console.log("Botanical Intelligence Platform is ready.");


/* =====================================
   IRIS AI - CLASSIFICATION JAVASCRIPT
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    // Run only on classification page
    const form = document.getElementById("irisForm");

    if (!form) return;

    const API_URL = "https://codealpha-task3-1.onrender.com/predict";

    const classifyBtn = document.getElementById("classifyBtn");
    const statusMessage = document.getElementById("statusMessage");
    const resultSection = document.getElementById("resultSection");

    const speciesName = document.getElementById("speciesName");
    const speciesDescription = document.getElementById("speciesDescription");
    const speciesImage = document.getElementById("speciesImage");
    const imageFallback = document.getElementById("imageFallback");

    const confidenceBox = document.getElementById("confidenceBox");
    const confidenceValue = document.getElementById("confidenceValue");

    const decisionExplanation = document.getElementById("decisionExplanation");
    const decisionPath = document.getElementById("decisionPath");
    const importanceList = document.getElementById("importanceList");

    // Form submission
    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        const inputIds = [
            "sepalLength",
            "sepalWidth",
            "petalLength",
            "petalWidth"
        ];

        const values = inputIds.map(id =>
            document.getElementById(id).value.trim()
        );
    let currentMeasurements = null;

        // Validation
        if (values.some(value => value === "")) {
            statusMessage.textContent =
                "Please complete all four measurements.";
            return;
        }

        const measurements = values.map(Number);

        if (measurements.some(value =>
            !Number.isFinite(value) || value <= 0
        )) {
            statusMessage.textContent =
                "Enter valid positive decimal measurements.";
            return;
        }

        const [sepalLength, sepalWidth, petalLength, petalWidth] =
            measurements;

        const payload = {
            sepal_length: sepalLength,
            sepal_width: sepalWidth,
            petal_length: petalLength,
            petal_width: petalWidth
        };

        currentMeasurements = payload;
        console.log(currentMeasurements);
        console.log("Stored Measurements:", currentMeasurements);

        classifyBtn.disabled = true;
        classifyBtn.innerHTML = "<span>Analysing Flower...</span>";
        statusMessage.textContent = "Connecting to Iris AI model...";
        resultSection.hidden = true;

        try {

            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error("Backend returned an error.");
            }

            const data = await response.json();
            console.log("Complete API Response:", data);

            if (!data || typeof data !== "object") {
                throw new Error("API returned null or invalid response.");
            }

            // Species
            const species =
                data.species || data.prediction || data.predicted_species;

            // Save measurements for Machine Learning page
            localStorage.setItem(
                "irisMeasurements",
                JSON.stringify(payload)
            );

            localStorage.setItem(
                "irisPrediction",
                species
            );

            console.log("Saved Measurements:", payload);


            if (!species) {
                throw new Error("Species result missing from API.");
            }

            speciesName.textContent = species;


            // Description
            speciesDescription.textContent =
                data.description ||
                "Species identification completed using the trained Decision Tree classifier.";

            
            // Species Images
            const speciesImages = {
                "Iris-setosa": "./assets/images/setosa.png",
                "Iris-versicolor": "./assets/images/versicolor.png",
                "Iris-virginica": "./assets/images/virginica.png"
            };

            const imageUrl = speciesImages[species];

            if (imageUrl) {

                speciesImage.onerror = () => {
                    speciesImage.hidden = true;
                    imageFallback.hidden = false;
                };

                speciesImage.src = imageUrl;
                speciesImage.alt = species + " flower";
                speciesImage.hidden = false;
                imageFallback.hidden = true;

            } else {

                speciesImage.hidden = true;
                imageFallback.hidden = false;

            }


            // Confidence
            if (data.confidence !== undefined) {

                confidenceBox.hidden = false;

                const confidence = Number(data.confidence);

                confidenceValue.textContent =
                    Number.isFinite(confidence)
                    ? (confidence <= 1
                        ? (confidence * 100).toFixed(2) + "%"
                        : confidence.toFixed(2) + "%")
                    : String(data.confidence);

            } else {
                confidenceBox.hidden = true;
            }

            // Explanation
            decisionExplanation.textContent =
                data.explanation ||
                "The species was predicted using the measurements and learned decision rules of the trained Decision Tree.";

            // Decision Path
            decisionPath.textContent =
                Array.isArray(data.decision_path)
                ? data.decision_path.join(" → ")
                : (data.decision_path || "Decision path information is not available.");

            // Feature Importance
            importanceList.replaceChildren();

            const importance = data.feature_importance;

            if (importance && typeof importance === "object") {

                const entries = Array.isArray(importance)
                    ? importance.map(item => [
                        item.feature,
                        item.importance
                    ])
                    : Object.entries(importance);

                entries.sort((a, b) => Number(b[1]) - Number(a[1]));

                entries.forEach(([name, value]) => {

                    const numericValue = Number(value);

                    if (!Number.isFinite(numericValue)) return;

                    const percentage = numericValue <= 1
                        ? numericValue * 100
                        : numericValue;

                    const item = document.createElement("div");
                    item.className = "importance-item";

                    const label = document.createElement("div");
                    label.className = "importance-label";

                    const featureName = document.createElement("span");
                    featureName.textContent = name;

                    const featureValue = document.createElement("span");
                    featureValue.textContent = percentage.toFixed(2) + "%";

                    label.append(featureName, featureValue);

                    const track = document.createElement("div");
                    track.className = "importance-track";

                    const fill = document.createElement("div");
                    fill.className = "importance-fill";
                    fill.style.width =
                        Math.max(0, Math.min(100, percentage)) + "%";

                    track.appendChild(fill);
                    item.append(label, track);
                    importanceList.appendChild(item);

                });

            } else {
                importanceList.textContent =
                    "Feature importance data is not available.";
            }

            resultSection.hidden = false;
            statusMessage.textContent =
                "Flower successfully classified.";

            resultSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        } catch (error) {

            console.error("Classification Error:", error);

            statusMessage.textContent =
                "Unable to connect to the classification model. Please check your backend.";

        } finally {

            classifyBtn.disabled = false;

            classifyBtn.innerHTML =
                '<span>Classify Flower</span><span class="button-arrow">→</span>';
        }

    });

    // Reset form
    document.getElementById("resetBtn").addEventListener("click", () => {

        form.reset();
        currentMeasurements = null;

        resultSection.hidden = true;
        statusMessage.textContent = "";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

});



// ============================================
// IRIS AI - BOTANICAL DISCOVERY INTERACTIONS
// ============================================

document.addEventListener("DOMContentLoaded", () => {

    // Run only on Botanical Discovery page
    const botanicalPage = document.querySelector(".botanical-page");

    if (!botanicalPage) return;

    // 1. SMOOTH SCROLLING FOR SPECIES CARDS

    const speciesLinks = document.querySelectorAll(
        '.species-card a[href^="#"]'
    );

    speciesLinks.forEach(link => {

        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                event.preventDefault();

                targetSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        });

    });


    // 2. IMAGE LIGHTBOX

    const images = document.querySelectorAll(
        ".species-card img, .species-profile img"
    );

    const lightbox = document.createElement("div");

    lightbox.className = "image-lightbox";

    lightbox.innerHTML = `
        <button class="lightbox-close" aria-label="Close image">
            &times;
        </button>

        <img src="" alt="Expanded Iris flower">

        <p class="lightbox-caption"></p>
    `;

    document.body.appendChild(lightbox);

    const lightboxImage = lightbox.querySelector("img");
    const lightboxCaption = lightbox.querySelector(".lightbox-caption");
    const closeButton = lightbox.querySelector(".lightbox-close");

    function closeLightbox() {
        lightbox.classList.remove("active");
        document.body.style.overflow = "";
    }

    images.forEach(image => {

        image.style.cursor = "zoom-in";

        image.addEventListener("click", () => {

            lightboxImage.src = image.src;
            lightboxImage.alt = image.alt;

            lightboxCaption.textContent = image.alt;

            lightbox.classList.add("active");

            document.body.style.overflow = "hidden";

        });

    });

    closeButton.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", event => {

        if (event.target === lightbox) {
            closeLightbox();
        }

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeLightbox();
        }

    });


    // 3. BACK TO TOP BUTTON

    const backToTop = document.createElement("button");

    backToTop.className = "back-to-top";
    backToTop.textContent = "↑";
    backToTop.setAttribute("aria-label", "Back to top");

    document.body.appendChild(backToTop);

    window.addEventListener("scroll", () => {

        if (window.scrollY > 450) {
            backToTop.classList.add("visible");
        } else {
            backToTop.classList.remove("visible");
        }

    });

    backToTop.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // 4. SPECIES CARD KEYBOARD ACCESSIBILITY

    document.querySelectorAll(".species-card").forEach(card => {

        card.setAttribute("tabindex", "0");

        card.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {

                // Don't interfere with a focused link
                if (event.target.closest("a")) return;

                const targetId = card.dataset.target;
                const target = document.getElementById(targetId);

                if (target) {
                    event.preventDefault();

                    target.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });
                }

            }

        });

    });

    console.log("IRIS AI Botanical Discovery loaded successfully!");

});

