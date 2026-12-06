
// ========================================
// FOUNDIT - JAVASCRIPT
// ========================================


// 1. SELECT HTML ELEMENTS

const reportForm = document.querySelector("#report-item form");
const itemsContainer = document.querySelector(".items-container");
const searchInput = document.querySelector("#itemSearch");


// 2. SEARCH FOR REPORTED ITEMS

searchInput.addEventListener("input", function () {

    const searchTerm = searchInput.value.toLowerCase();

    const itemCards = document.querySelectorAll(".item-card");

    itemCards.forEach(function (card) {

        const itemInformation = card.textContent.toLowerCase();

        if (itemInformation.includes(searchTerm)) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }

    });

});


// 3. REPORT A NEW FOUND ITEM

reportForm.addEventListener("submit", function (event) {

    // Prevent page refresh
    event.preventDefault();

    // Get form information
    const itemName = document.querySelector("#itemName").value.trim();
    const itemDescription = document.querySelector("#itemDescription").value.trim();
    const itemCategory = document.querySelector("#itemCategory").value;
    const itemLocation = document.querySelector("#itemLocation").value.trim();

    // Get current date
    const currentDate = new Date().toLocaleDateString("en-GB");

    // Create item card
    const itemCard = document.createElement("div");
    itemCard.classList.add("item-card");

    // Create item image
    const image = document.createElement("img");
    image.src = "https://placehold.co/300x200";
    image.alt = itemName;

    // Create item heading
    const heading = document.createElement("h3");
    heading.textContent = itemName;

    // Create item description
    const description = document.createElement("p");
    description.textContent = itemDescription;

    // Create location
    const location = document.createElement("p");

    const locationLabel = document.createElement("strong");
    locationLabel.textContent = "Location: ";

    location.appendChild(locationLabel);
    location.append(itemLocation);

    // Create date
    const date = document.createElement("p");

    const dateLabel = document.createElement("strong");
    dateLabel.textContent = "Date: ";

    date.appendChild(dateLabel);
    date.append(currentDate);

    // Create View Details button
    const detailsButton = document.createElement("button");
    detailsButton.textContent = "View Details";

    detailsButton.addEventListener("click", function () {

        alert(
            "Item: " + itemName +
            "\nDescription: " + itemDescription +
            "\nCategory: " + itemCategory +
            "\nLocation: " + itemLocation
        );

    });

    // Add elements to card in correct order
    itemCard.appendChild(image);
    itemCard.appendChild(heading);
    itemCard.appendChild(description);
    itemCard.appendChild(location);
    itemCard.appendChild(date);
    itemCard.appendChild(detailsButton);

    // Add new card to the beginning of listings
    itemsContainer.prepend(itemCard);

    // Clear form
    reportForm.reset();

    // Display success message
    alert("Your item has been reported successfully!");

});


// 4. VIEW DETAILS FOR EXISTING ITEMS

const existingButtons = document.querySelectorAll(".item-card button");

existingButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const card = button.closest(".item-card");

        const itemName = card.querySelector("h3").textContent;
        const itemInformation = card.textContent;

        alert(itemName + "\n\n" + itemInformation);

    });

});
