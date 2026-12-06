
// ========================================
// FOUNDIT - JAVASCRIPT
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    // 1. SELECT HTML ELEMENTS

    const reportForm = document.querySelector("#report-item form");
    const itemsContainer = document.querySelector(".items-container");
    const searchInput = document.querySelector("#itemSearch");

    const itemImage = document.querySelector("#itemImage");     
    const imagePreview = document.querySelector("#imagePreview");


    itemImage.addEventListener("change", function () {
        const file = itemImage.files[0];

        if (file) {
            imagePreview.src = URL.createObjectURL(file);
            imagePreview.style.display = "block";
        } else {
            imagePreview.src = "";
            imagePreview.style.display = "none";
        }
    });


    // Modal elements
    const itemModal = document.querySelector("#itemModal");
    const closeModal = document.querySelector("#closeModal");

    const modalImage = document.querySelector("#modalImage");
    const modalName = document.querySelector("#modalName");
    const modalCategory = document.querySelector("#modalCategory");
    const modalDescription = document.querySelector("#modalDescription");
    const modalLocation = document.querySelector("#modalLocation");
    const modalDate = document.querySelector("#modalDate");
    const modalContact = document.querySelector("#modalContact");

    // Check that essential HTML elements exist
    if (!reportForm || !itemsContainer || !searchInput) {
        console.error("FoundIt: A required HTML element is missing.");
        return;
    }

    if (!itemModal || !closeModal || !modalImage ||
        !modalName || !modalCategory || !modalDescription ||
        !modalLocation || !modalDate || !modalContact) {
        console.error("FoundIt: Modal HTML elements are missing.");
        return;
    }


    // 2. DISPLAY ITEM DETAILS

    function showItemDetails(item) {

        modalImage.src = getImageUrl(item.image_url) || "https://placehold.co/500x300";
        modalName.textContent = item.name || "Unknown item";
        modalCategory.textContent = item.category || "Uncategorized";
        modalDescription.textContent = item.description || "";
        modalLocation.textContent = item.location || "Not provided";
        modalDate.textContent = item.date_found || "Not provided";
        modalContact.textContent = item.contact || "Not provided";

        itemModal.classList.add("active");
    }


    // 3. CLOSE MODAL

    function hideModal() {
        itemModal.classList.remove("active");
    }

    closeModal.addEventListener("click", hideModal);

    itemModal.addEventListener("click", function (event) {
        if (event.target === itemModal) {
            hideModal();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            hideModal();
        }
    });


    // 4. CREATE AN ITEM CARD

    function createItemCard(item) {

        const itemCard = document.createElement("div");
        itemCard.classList.add("item-card");

        const image = document.createElement("img");
        image.src = getImageUrl(item.image_url) || "https://placehold.co/300x200";
        image.alt = item.name;

        const heading = document.createElement("h3");
        heading.textContent = item.name;

        const description = document.createElement("p");
        description.textContent = item.description;

        const location = document.createElement("p");

        const locationLabel = document.createElement("strong");
        locationLabel.textContent = "Location: ";

        location.append(locationLabel, item.location);

        const date = document.createElement("p");

        const dateLabel = document.createElement("strong");
        dateLabel.textContent = "Date: ";

        date.append(dateLabel, item.date_found);

        const detailsButton = document.createElement("button");
        detailsButton.textContent = "View Details";
        detailsButton.type = "button";

        // Store complete item information on the card
        itemCard.dataset.itemName = item.name;
        itemCard.dataset.description = item.description;
        itemCard.dataset.category = item.category;
        itemCard.dataset.location = item.location;
        itemCard.dataset.date = item.date_found;
        itemCard.dataset.contact = item.contact || "";
        itemCard.dataset.image = item.image_url || "";

        itemCard.append(
            image,
            heading,
            description,
            location,
            date,
            detailsButton
        );

        return itemCard;
    }


    // 5. LOAD SAVED ITEMS FROM DATABASE

    async function loadSavedItems() {

        try {

            const response = await fetch("http://127.0.0.1:8000/items/");

            if (!response.ok) {
                throw new Error("Could not load saved items");
            }

            const items = await response.json();

            items.forEach(function (item) {
                itemsContainer.appendChild(createItemCard(item));
            });

            console.log("FoundIt: Saved items loaded successfully.");

        } catch (error) {

            console.error("Loading error:", error);

        }
    }


    // 6. SEARCH ITEMS

    searchInput.addEventListener("input", function () {

        const searchTerm = searchInput.value.toLowerCase();

        const itemCards = document.querySelectorAll(".item-card");

        itemCards.forEach(function (card) {

            const itemInformation = card.textContent.toLowerCase();

            card.style.display = itemInformation.includes(searchTerm)
                ? "block"
                : "none";

        });

    });


    // 7. REPORT A NEW FOUND ITEM

    
    reportForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const file = itemImage.files[0];
        let imageUrl = "";

        try {
            // 1. Upload image if one was selected
            if (file) {
                const formData = new FormData();
                formData.append("file", file);

                const uploadResponse = await fetch("http://127.0.0.1:8000/upload-image/", {
                    method: "POST",
                    body: formData
                });

                if (!uploadResponse.ok) {
                    throw new Error("Image upload failed");
                }

                const uploadResult = await uploadResponse.json();
                imageUrl = uploadResult.image_url;
            }

            // 2. Collect item details
            const itemData = {
                name: document.querySelector("#itemName").value,
                description: document.querySelector("#itemDescription").value,
                category: document.querySelector("#itemCategory").value,
                location: document.querySelector("#itemLocation").value,
                contact: document.querySelector("#itemContact").value,
                date_found: new Date().toISOString().split("T")[0],
                image_url: imageUrl
            };

            // 3. Save item in database
            const response = await fetch("http://127.0.0.1:8000/items/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(itemData)
            });

            if (!response.ok) {
                throw new Error("Could not save item");
            }

            // 4. Update the page
            const result = await response.json();

            const savedItem = {
                ...itemData,
                id: result.item.id
            };

            itemsContainer.prepend(createItemCard(savedItem));

            reportForm.reset();
            imagePreview.src = "";
            imagePreview.style.display = "none";

            alert("Item reported successfully!");

        } catch (error) {
            console.error("Error reporting item:", error);
            alert("Something went wrong. Please try again.");
        }
    });



    // 8. ONE VIEW DETAILS HANDLER FOR ALL ITEM CARDS

    itemsContainer.addEventListener("click", function (event) {

        const button = event.target.closest(".item-card button");

        if (!button || !itemsContainer.contains(button)) {
            return;
        }

        const card = button.closest(".item-card");

        // Use saved item data for cards generated by JavaScript
        if (card.dataset.itemName) {

            showItemDetails({
                name: card.dataset.itemName,
                description: card.dataset.description,
                category: card.dataset.category,
                location: card.dataset.location,
                date_found: card.dataset.date,
                contact: card.dataset.contact,
                image_url: card.dataset.image
            });

            return;
        }

        // Read information from original HTML cards
        const paragraphs = card.querySelectorAll("p");

        showItemDetails({
            name: card.querySelector("h3")?.textContent.trim() || "",
            description: paragraphs[0]?.textContent.trim() || "",
            category: "Found Item",
            location: paragraphs[1]?.textContent.replace("Location:", "").trim() || "",
            date_found: paragraphs[2]?.textContent.replace("Date:", "").trim() || "",
            contact: "Not provided",
            image_url: card.querySelector("img")?.src || null
        });

    });


    // 9. START THE APPLICATION

    loadSavedItems();

});


function getImageUrl(imagePath) {
    if (!imagePath) return "";

    if (imagePath.startsWith("http")) {
        return imagePath;
    }

    return `http://127.0.0.1:8000${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
}

