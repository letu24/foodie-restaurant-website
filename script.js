
/* =========================================
   FOODIE RESTAURANT - COMPLETE JAVASCRIPT
========================================= */


/* =========================================
   1. MOBILE NAVIGATION
========================================= */

const menuToggle = document.getElementById("menuToggle");
const navbar = document.getElementById("navbar");

if (menuToggle && navbar) {

    menuToggle.addEventListener("click", function () {

        navbar.classList.toggle("show");

        const isOpen = navbar.classList.contains("show");

        menuToggle.setAttribute("aria-expanded", isOpen);

        const icon = menuToggle.querySelector("i");

        if (icon) {
            icon.classList.toggle("fa-bars", !isOpen);
            icon.classList.toggle("fa-xmark", isOpen);
        }

    });

    navbar.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", function () {

            navbar.classList.remove("show");

            menuToggle.setAttribute("aria-expanded", "false");

            const icon = menuToggle.querySelector("i");

            if (icon) {
                icon.classList.add("fa-bars");
                icon.classList.remove("fa-xmark");
            }

        });

    });

}


/* =========================================
   2. GET CART FROM LOCAL STORAGE
========================================= */

let cart = [];

try {

    const savedCart = JSON.parse(localStorage.getItem("cart"));

    cart = Array.isArray(savedCart) ? savedCart : [];

} catch (error) {

    cart = [];

}


// Save cart to localStorage

function saveCart() {

    localStorage.setItem("cart", JSON.stringify(cart));

}


// Safely display text inside HTML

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


/* =========================================
   3. UPDATE CART COUNT
========================================= */

function updateCartCount() {

    const cartCount = document.getElementById("cartCount");

    if (!cartCount) return;

    const totalQuantity = cart.reduce(function (total, item) {

        return total + Number(item.quantity || 0);

    }, 0);

    cartCount.textContent = totalQuantity;

}


/* =========================================
   4. ADD FOOD TO CART
========================================= */

const addToCartButtons = document.querySelectorAll(".add-to-cart");

addToCartButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        // Read information from the button
        const id = button.dataset.id;
        const name = button.dataset.name;
        const price = Number(button.dataset.price);
        const image = button.dataset.image || "";

        // Validate information
        if (!id || !name || !Number.isFinite(price) || price <= 0) {

            alert("Invalid food information! Please check the food details.");

            return;

        }

        // Find existing food
        const existingItem = cart.find(function (item) {

            return String(item.id) === String(id);

        });

        if (existingItem) {

            existingItem.quantity = Number(existingItem.quantity) + 1;

        } else {

            cart.push({

                id: id,
                name: name,
                price: price,
                image: image,
                quantity: 1

            });

        }

        // Save and update
        saveCart();

        updateCartCount();

        alert(name + " added to cart successfully!");

    });

});


/* =========================================
   5. SEARCH FOOD
========================================= */

const foodSearch = document.getElementById("foodSearch");
const searchButton = document.getElementById("searchButton");

const foodCards = document.querySelectorAll(".food-card");

const noFoodMessage = document.getElementById("noFoodMessage");

let selectedCategory = "all";


function filterFoods() {

    const searchText = foodSearch
        ? foodSearch.value.trim().toLowerCase()
        : "";

    let visibleFoods = 0;

    foodCards.forEach(function (card) {

        const foodName = card.querySelector("h3")
            ?.textContent.toLowerCase() || "";

        const category = card.dataset.category || "";

        const matchesSearch = foodName.includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            category === selectedCategory;

        if (matchesSearch && matchesCategory) {

            card.style.display = "";

            visibleFoods++;

        } else {

            card.style.display = "none";

        }

    });

    if (noFoodMessage) {

        noFoodMessage.hidden = visibleFoods !== 0;

    }

}


// Search while typing

if (foodSearch) {

    foodSearch.addEventListener("input", filterFoods);

}


// Search button

if (searchButton) {

    searchButton.addEventListener("click", filterFoods);

}


/* =========================================
   6. FOOD CATEGORY FILTER
========================================= */

const categoryButtons = document.querySelectorAll(".category-btn");

categoryButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        // Remove active class from all buttons
        categoryButtons.forEach(function (btn) {

            btn.classList.remove("active");

        });

        // Activate selected category
        button.classList.add("active");

        selectedCategory = button.dataset.category || "all";

        filterFoods();

    });

});


/* =========================================
   7. DISPLAY SHOPPING CART
========================================= */

function displayCart() {

    const cartItemsContainer = document.getElementById("cartItems");

    if (!cartItemsContainer) return;

    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {

        cartItemsContainer.innerHTML = `
            <div class="empty-cart">

                <i class="fas fa-shopping-cart"></i>

                <h3>Your Cart Is Empty!</h3>

                <p>Please add some delicious food.</p>

                <a href="menu.html" class="continue-shopping">
                    Explore Menu
                </a>

            </div>
        `;

        updateCartTotal();

        updateCartCount();

        return;

    }


    cart.forEach(function (item) {

        const quantity = Number(item.quantity);
        const price = Number(item.price);

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        cartItem.innerHTML = `

            <div class="cart-food-info">

                <h3>${escapeHTML(item.name)}</h3>

                <p>${price.toFixed(2)} ETB each</p>

            </div>


            <div class="quantity-controls">

                <button type="button"
                    class="decrease-quantity"
                    data-id="${escapeHTML(item.id)}">
                    -
                </button>

                <span>${quantity}</span>

                <button type="button"
                    class="increase-quantity"
                    data-id="${escapeHTML(item.id)}">
                    +
                </button>

            </div>


            <strong>
                ${(price * quantity).toFixed(2)} ETB
            </strong>


            <button type="button"
                class="remove-item"
                data-id="${escapeHTML(item.id)}">

                <i class="fas fa-trash"></i>
                Remove

            </button>

        `;

        cartItemsContainer.appendChild(cartItem);

    });


    updateCartTotal();

    updateCartCount();

}


/* =========================================
   8. UPDATE CART TOTAL
========================================= */

function updateCartTotal() {

    const subtotalElement = document.getElementById("cartSubtotal");

    const deliveryElement = document.getElementById("deliveryFee");

    const totalElement = document.getElementById("cartTotal");


    const subtotal = cart.reduce(function (total, item) {

        return total +
            (Number(item.price) * Number(item.quantity));

    }, 0);


    // Example delivery fee: 50 ETB
    const deliveryFee = subtotal > 0 ? 50 : 0;

    const total = subtotal + deliveryFee;


    if (subtotalElement) {

        subtotalElement.textContent =
            subtotal.toFixed(2) + " ETB";

    }


    if (deliveryElement) {

        deliveryElement.textContent =
            deliveryFee.toFixed(2) + " ETB";

    }


    if (totalElement) {

        totalElement.textContent =
            total.toFixed(2) + " ETB";

    }

}


/* =========================================
   9. INCREASE, DECREASE AND REMOVE
========================================= */

const cartItemsContainer = document.getElementById("cartItems");

if (cartItemsContainer) {

    cartItemsContainer.addEventListener("click", function (event) {

        const button = event.target.closest("button");

        if (!button) return;

        const id = button.dataset.id;

        if (!id) return;


        const selectedItem = cart.find(function (item) {

            return String(item.id) === String(id);

        });

        if (!selectedItem) return;


        // Increase quantity
        if (button.classList.contains("increase-quantity")) {

            selectedItem.quantity++;

        }


        // Decrease quantity
        else if (button.classList.contains("decrease-quantity")) {

            selectedItem.quantity--;

            if (selectedItem.quantity <= 0) {

                cart = cart.filter(function (item) {

                    return String(item.id) !== String(id);

                });

            }

        }


        // Remove food
        else if (button.classList.contains("remove-item")) {

            cart = cart.filter(function (item) {

                return String(item.id) !== String(id);

            });

        }


        saveCart();

        displayCart();

    });

}


/* =========================================
   10. CLEAR CART
========================================= */

const clearCartButton = document.getElementById("clearCart");

if (clearCartButton) {

    clearCartButton.addEventListener("click", function () {

        if (cart.length === 0) {

            alert("Your cart is already empty!");

            return;

        }

        const confirmClear = confirm(
            "Are you sure you want to clear your cart?"
        );

        if (confirmClear) {

            cart = [];

            saveCart();

            displayCart();

        }

    });

}


/* =========================================
   11. CHECKOUT VALIDATION
========================================= */

const checkoutButton = document.getElementById("checkoutBtn");

if (checkoutButton) {

    checkoutButton.addEventListener("click", function (event) {

        if (cart.length === 0) {

            event.preventDefault();

            alert("Your cart is empty! Please add food first.");

        }

    });

}


/* =========================================
   12. INITIALIZE WEBSITE
========================================= */

updateCartCount();

displayCart();

/* =====================================
   CHECKOUT PAGE
===================================== */

// Get checkout page elements
const checkoutForm = document.getElementById("checkoutForm");

const checkoutItems = document.getElementById("checkoutItems");

const checkoutSubtotal = document.getElementById("checkoutSubtotal");

const checkoutDelivery = document.getElementById("checkoutDelivery");

const checkoutTotal = document.getElementById("checkoutTotal");


// Load cart from localStorage
function getCheckoutCart() {
    try {
        const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
        return Array.isArray(savedCart) ? savedCart : [];
    } catch (error) {
        return [];
    }
}


// Display checkout summary
function displayCheckoutSummary() {

    if (!checkoutItems) return;

    const cart = getCheckoutCart();

    if (cart.length === 0) {
        checkoutItems.innerHTML = "<p>Your cart is empty.</p>";

        checkoutSubtotal.textContent = "0 ETB";
        checkoutDelivery.textContent = "0 ETB";
        checkoutTotal.textContent = "0 ETB";

        return;
    }

    let subtotal = 0;

    checkoutItems.innerHTML = "";

    cart.forEach(function (item) {

        const price = Number(item.price) || 0;
        const quantity = Number(item.quantity) || 0;

        subtotal += price * quantity;

        const itemElement = document.createElement("div");

        itemElement.className = "checkout-item";

        const itemName = document.createElement("span");
        itemName.textContent = `${item.name} x ${quantity}`;

        const itemPrice = document.createElement("span");
        itemPrice.textContent = `${price * quantity} ETB`;

        itemElement.appendChild(itemName);
        itemElement.appendChild(itemPrice);

        checkoutItems.appendChild(itemElement);
    });

    const deliveryFee = subtotal > 0 ? 50 : 0;

    const total = subtotal + deliveryFee;

    checkoutSubtotal.textContent = `${subtotal} ETB`;

    checkoutDelivery.textContent = `${deliveryFee} ETB`;

    checkoutTotal.textContent = `${total} ETB`;
}


// Submit customer order
if (checkoutForm) {

    checkoutForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const cart = getCheckoutCart();

        if (cart.length === 0) {
            alert("Your cart is empty. Please add food before placing an order.");
            return;
        }

        const customerName =
            document.getElementById("customerName").value.trim();

        const customerPhone =
            document.getElementById("customerPhone").value.trim();

        const customerAddress =
            document.getElementById("customerAddress").value.trim();

        const paymentMethod =
            document.getElementById("paymentMethod").value;

        if (!customerName || !customerPhone || !customerAddress || !paymentMethod) {
            alert("Please complete all required fields.");
            return;
        }

        let subtotal = 0;

        cart.forEach(function (item) {
            subtotal += Number(item.price) * Number(item.quantity);
        });

        const deliveryFee = 50;

        const total = subtotal + deliveryFee;

        const newOrder = {
            orderId: "ORD-" + Date.now(),

            customerName: customerName,

            customerPhone: customerPhone,

            customerAddress: customerAddress,

            paymentMethod: paymentMethod,

            items: cart,

            subtotal: subtotal,

            deliveryFee: deliveryFee,

            total: total,

            orderDate: new Date().toLocaleString(),

            status: "Pending"
        };

        // Save order in localStorage
        let orders = [];

        try {
            orders = JSON.parse(localStorage.getItem("orders")) || [];
            if (!Array.isArray(orders)) orders = [];
        } catch (error) {
            orders = [];
        }

        orders.push(newOrder);

        localStorage.setItem("orders", JSON.stringify(orders));

        // Clear shopping cart after successful order submission
        localStorage.removeItem("cart");

        // Update cart counter if it exists
        if (typeof updateCartCount === "function") {
            updateCartCount();
        }

        alert(
            "Your order has been placed successfully!\n" +
            "Order ID: " + newOrder.orderId
        );

        // Reset form and refresh summary
        checkoutForm.reset();

        displayCheckoutSummary();

        // Go to order history page if it exists
        window.location.href = "order-history.html";

    });

}


// Show order summary when checkout page opens
displayCheckoutSummary();

/* =====================================
   ORDER HISTORY
===================================== */

function displayOrderHistory() {

    const orderHistoryList =
        document.getElementById("orderHistoryList");

    if (!orderHistoryList) return;

    let orders = [];

    try {
        orders = JSON.parse(localStorage.getItem("orders")) || [];

        if (!Array.isArray(orders)) {
            orders = [];
        }
    } catch (error) {
        orders = [];
    }

    if (orders.length === 0) {
        orderHistoryList.innerHTML = `
            <div class="empty-orders">
                <i class="fas fa-receipt"></i>
                <h3>No Orders Yet</h3>
                <p>Your previous orders will appear here.</p>
            </div>
        `;
        return;
    }

    orderHistoryList.innerHTML = "";

    // Show newest order first
    orders.slice().reverse().forEach(function(order) {

        const card = document.createElement("div");
        card.className = "order-history-card";

        const heading = document.createElement("h3");
        heading.textContent = "Order ID: " + order.orderId;

        const customer = document.createElement("p");
        customer.textContent = "Customer: " + order.customerName;

        const phone = document.createElement("p");
        phone.textContent = "Phone: " + order.customerPhone;

        const address = document.createElement("p");
        address.textContent = "Address: " + order.customerAddress;

        const payment = document.createElement("p");
        payment.textContent = "Payment: " + order.paymentMethod;

        const date = document.createElement("p");
        date.textContent = "Date: " + order.orderDate;

        const itemsTitle = document.createElement("strong");
        itemsTitle.textContent = "Ordered Foods:";

        const itemsBox = document.createElement("div");
        itemsBox.className = "order-history-items";

        (Array.isArray(order.items) ? order.items : []).forEach(function(item) {
            const itemText = document.createElement("p");

            const quantity = Number(item.quantity) || 0;
            const price = Number(item.price) || 0;

            itemText.textContent =
                `${item.name} x ${quantity} = ${price * quantity} ETB`;

            itemsBox.appendChild(itemText);
        });

        const subtotal = document.createElement("p");
        subtotal.textContent = "Subtotal: " + order.subtotal + " ETB";

        const delivery = document.createElement("p");
        delivery.textContent = "Delivery Fee: " + order.deliveryFee + " ETB";

        const total = document.createElement("h3");
        total.textContent = "Total: " + order.total + " ETB";

        const status = document.createElement("span");
        status.className = "order-status";
        status.textContent = "Status: " + order.status;

        card.append(
            heading,
            customer,
            phone,
            address,
            payment,
            date,
            itemsTitle,
            itemsBox,
            subtotal,
            delivery,
            total,
            status
        );

        orderHistoryList.appendChild(card);
    });
}

displayOrderHistory();

/* =========================================
   FOODIE RESTAURANT - ADMIN DASHBOARD
========================================= */

(function () {

    const adminTable = document.getElementById("adminOrdersTable");

    // Run this code only on admin.html
    if (!adminTable) return;

    const totalOrdersElement = document.getElementById("totalOrders");
    const pendingOrdersElement = document.getElementById("pendingOrders");
    const preparingOrdersElement = document.getElementById("preparingOrders");
    const deliveredOrdersElement = document.getElementById("deliveredOrders");
    const totalSalesElement = document.getElementById("totalSales");

    const refreshButton = document.getElementById("refreshOrders");
    const messageElement = document.getElementById("adminOrderMessage");


    // GET ORDERS FROM LOCAL STORAGE
    function getOrders() {

        try {
            const savedOrders = JSON.parse(localStorage.getItem("orders")) || [];

            return Array.isArray(savedOrders) ? savedOrders : [];

        } catch (error) {
            return [];
        }

    }


    // SAVE ORDERS
    function saveOrders(orders) {

        localStorage.setItem("orders", JSON.stringify(orders));

    }


    // UPDATE DASHBOARD STATISTICS
    function updateStatistics(orders) {

        totalOrdersElement.textContent = orders.length;

        const pending = orders.filter(function (order) {
            return order.status === "Pending";
        }).length;

        const preparing = orders.filter(function (order) {
            return order.status === "Preparing";
        }).length;

        const delivered = orders.filter(function (order) {
            return order.status === "Delivered";
        }).length;

        pendingOrdersElement.textContent = pending;

        preparingOrdersElement.textContent = preparing;

        deliveredOrdersElement.textContent = delivered;

        const sales = orders.reduce(function (sum, order) {

            return sum + (Number(order.total) || 0);

        }, 0);

        totalSalesElement.textContent =
            sales.toLocaleString() + " ETB";

    }


    // DISPLAY CUSTOMER ORDERS
    function displayOrders() {

        const orders = getOrders();

        updateStatistics(orders);

        adminTable.innerHTML = "";

        if (orders.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 8;
            cell.textContent = "No customer orders available.";

            row.appendChild(cell);
            adminTable.appendChild(row);

            return;
        }


        orders.forEach(function (order, index) {

            const row = document.createElement("tr");


            // HELPER TO CREATE TABLE CELLS
            function createCell(value) {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);

                return cell;
            }


            // ORDER ID
            createCell(order.orderId || "N/A");


            // CUSTOMER NAME
            createCell(order.customerName || "N/A");


            // PHONE NUMBER
            createCell(order.customerPhone || "N/A");


            // FOOD ITEMS
            const foods = Array.isArray(order.items)
                ? order.items.map(function (item) {

                    return item.name + " x " +
                        (Number(item.quantity) || 0);

                }).join(", ")
                : "No items";

            createCell(foods);


            // TOTAL PRICE
            createCell(
                (Number(order.total) || 0).toLocaleString() + " ETB"
            );


            // PAYMENT METHOD
            createCell(order.paymentMethod || "N/A");


            // ORDER STATUS
            const statusCell = document.createElement("td");

            const statusSelect = document.createElement("select");

            const statuses = [
                "Pending",
                "Preparing",
                "Ready",
                "Delivered"
            ];

            statuses.forEach(function (status) {

                const option = document.createElement("option");

                option.value = status;
                option.textContent = status;

                if ((order.status || "Pending") === status) {
                    option.selected = true;
                }

                statusSelect.appendChild(option);

            });

            statusSelect.addEventListener("change", function () {

                const latestOrders = getOrders();

                if (!latestOrders[index]) return;

                latestOrders[index].status = statusSelect.value;

                saveOrders(latestOrders);

                displayOrders();

                messageElement.textContent =
                    "Order status updated successfully!";

            });

            statusCell.appendChild(statusSelect);

            row.appendChild(statusCell);


            // DELETE ORDER
            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.className = "delete-order-btn";

            deleteButton.innerHTML =
                '<i class="fas fa-trash"></i> Delete';

            deleteButton.addEventListener("click", function () {

                const confirmed = confirm(
                    "Are you sure you want to delete this order?"
                );

                if (!confirmed) return;

                const latestOrders = getOrders();

                latestOrders.splice(index, 1);

                saveOrders(latestOrders);

                displayOrders();

                messageElement.textContent =
                    "Order deleted successfully!";

            });

            actionCell.appendChild(deleteButton);

            row.appendChild(actionCell);


            // ADD ROW TO TABLE
            adminTable.appendChild(row);

        });

    }


    // REFRESH ORDERS
    if (refreshButton) {

        refreshButton.addEventListener("click", function () {

            displayOrders();

            messageElement.textContent =
                "Orders refreshed successfully!";

        });

    }


    // INITIALIZE DASHBOARD
    displayOrders();

})();

/* =========================================
   FOOD MENU MANAGEMENT
   Add, Edit and Delete Food Items
========================================= */

(function () {

    const foodForm = document.getElementById("addFoodForm");
    const foodTable = document.getElementById("adminFoodTable");

    // Run only on the Admin page
    if (!foodForm || !foodTable) return;

    const foodName = document.getElementById("foodName");
    const foodPrice = document.getElementById("foodPrice");
    const foodCategory = document.getElementById("foodCategory");
    const foodImage = document.getElementById("foodImage");
    const foodMessage = document.getElementById("foodMessage");

    const submitButton = foodForm.querySelector('button[type="submit"]');

    // Load food items from localStorage
    function getFoodItems() {
        return JSON.parse(localStorage.getItem("foodMenu")) || [];
    }

    // Save food items to localStorage
    function saveFoodItems(items) {
        localStorage.setItem("foodMenu", JSON.stringify(items));
    }

    // Display food items in the table
    function displayFoodItems() {

        const foods = getFoodItems();

        foodTable.innerHTML = "";

        if (foods.length === 0) {
            foodTable.innerHTML = `
                <tr>
                    <td colspan="5">No food items available.</td>
                </tr>
            `;
            return;
        }

        foods.forEach(function (food) {

            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = food.name;

            const priceCell = document.createElement("td");
            priceCell.textContent = food.price + " ETB";

            const categoryCell = document.createElement("td");
            categoryCell.textContent = food.category;

            const imageCell = document.createElement("td");
            const image = document.createElement("img");

            image.src = food.image;
            image.alt = food.name;
            image.className = "admin-food-image";

            image.onerror = function () {
                image.alt = "Image not found";
            };

            imageCell.appendChild(image);

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-food-btn";
            editButton.dataset.id = food.id;

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-food-btn";
            deleteButton.dataset.id = food.id;

            actionCell.append(editButton, deleteButton);

            row.append(
                nameCell,
                priceCell,
                categoryCell,
                imageCell,
                actionCell
            );

            foodTable.appendChild(row);
        });
    }

    // Add or update a food item
    foodForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = foodName.value.trim();
        const price = Number(foodPrice.value);
        const category = foodCategory.value;
        const image = foodImage.value.trim();

        if (!name || !image || price <= 0 || !category) {
            foodMessage.textContent = "Please enter valid food information.";
            return;
        }

        const foods = getFoodItems();

        const editingId = foodForm.dataset.editingId;

        if (editingId) {

            const index = foods.findIndex(function (food) {
                return String(food.id) === editingId;
            });

            if (index !== -1) {
                foods[index] = {
                    ...foods[index],
                    name: name,
                    price: price,
                    category: category,
                    image: image
                };
            }

            foodMessage.textContent = "Food item updated successfully!";

        } else {

            const newFood = {
                id: Date.now(),
                name: name,
                price: price,
                category: category,
                image: image
            };

            foods.push(newFood);

            foodMessage.textContent = "Food item added successfully!";
        }

        saveFoodItems(foods);

        foodForm.reset();
        delete foodForm.dataset.editingId;

        submitButton.textContent = "Add Food Item";

        displayFoodItems();
    });

    // Edit and Delete food items
    foodTable.addEventListener("click", function (event) {

        const foodId = event.target.dataset.id;

        if (!foodId) return;

        const foods = getFoodItems();

        // EDIT FOOD
        if (event.target.classList.contains("edit-food-btn")) {

            const food = foods.find(function (item) {
                return String(item.id) === foodId;
            });

            if (!food) return;

            foodName.value = food.name;
            foodPrice.value = food.price;
            foodCategory.value = food.category;
            foodImage.value = food.image;

            foodForm.dataset.editingId = foodId;

            submitButton.textContent = "Update Food Item";

            foodMessage.textContent = "You are editing: " + food.name;

            foodForm.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

        // DELETE FOOD
        if (event.target.classList.contains("delete-food-btn")) {

            const confirmed = confirm(
                "Are you sure you want to delete this food item?"
            );

            if (!confirmed) return;

            const updatedFoods = foods.filter(function (food) {
                return String(food.id) !== foodId;
            });

            saveFoodItems(updatedFoods);

            foodMessage.textContent = "Food item deleted successfully!";

            foodForm.reset();
            delete foodForm.dataset.editingId;

            submitButton.textContent = "Add Food Item";

            displayFoodItems();
        }
    });

    // Display saved items when Admin page opens
    displayFoodItems();

})();

/* =========================================
   DISPLAY ADMIN FOOD ITEMS ON MENU PAGE
========================================= */

(function () {

    const foodContainer = document.getElementById("foodContainer");

    // Run only on the customer menu page
    if (!foodContainer) return;

    function displayAdminFoods() {

        const adminFoods =
            JSON.parse(localStorage.getItem("foodMenu")) || [];

        adminFoods.forEach(function (food) {

            // Avoid displaying duplicate food items
            if (foodContainer.querySelector(
                `[data-admin-food-id="${food.id}"]`
            )) {
                return;
            }

            const foodCard = document.createElement("div");

            foodCard.className = "food-card";
            foodCard.dataset.adminFoodId = food.id;
            foodCard.dataset.category = food.category;

            const image = document.createElement("img");
            image.src = food.image;
            image.alt = food.name;
            image.onerror = function () {
                image.alt = "Food image unavailable";
            };

            const details = document.createElement("div");
            details.className = "food-info";

            const name = document.createElement("h3");
            name.textContent = food.name;

            const price = document.createElement("p");
            price.textContent = food.price + " ETB";

            const button = document.createElement("button");
            button.type = "button";
            button.className = "add-to-cart";

            button.dataset.id = food.id;
            button.dataset.name = food.name;
            button.dataset.price = food.price;
            button.dataset.image = food.image;

            button.textContent = "Add to Cart";

            details.append(name, price, button);
            foodCard.append(image, details);

            foodContainer.appendChild(foodCard);
        });
    }

    displayAdminFoods();

})();

/* =========================================
   CUSTOMER FEEDBACK SYSTEM
========================================= */

(function () {

    const feedbackForm = document.getElementById("feedbackForm");

    // Run only on feedback.html
    if (!feedbackForm) return;

    const nameInput = document.getElementById("feedbackName");
    const ratingInput = document.getElementById("feedbackRating");
    const commentInput = document.getElementById("feedbackComment");
    const message = document.getElementById("feedbackMessage");

    feedbackForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = nameInput.value.trim();
        const rating = Number(ratingInput.value);
        const comment = commentInput.value.trim();

        if (!name || rating < 1 || rating > 5 || !comment) {
            message.textContent = "Please complete all fields.";
            return;
        }

        // Get existing feedback
        const feedbacks =
            JSON.parse(localStorage.getItem("feedbacks")) || [];

        // Create new feedback
        const newFeedback = {
            id: Date.now(),
            name: name,
            rating: rating,
            comment: comment,
            date: new Date().toLocaleString()
        };

        feedbacks.push(newFeedback);

        // Save feedback
        localStorage.setItem("feedbacks", JSON.stringify(feedbacks));

        message.textContent = "Thank you! Your feedback was submitted successfully.";
        message.style.color = "green";

        feedbackForm.reset();

    });

})();

/* =========================================
   ADMIN CUSTOMER FEEDBACK MANAGEMENT
========================================= */

(function () {

    const feedbackTable =
        document.getElementById("adminFeedbackTable");

    if (!feedbackTable) return;

    const message =
        document.getElementById("adminFeedbackMessage");

    function getFeedbacks() {
        return JSON.parse(localStorage.getItem("feedbacks")) || [];
    }

    function displayFeedbacks() {

        const feedbacks = getFeedbacks();

        feedbackTable.innerHTML = "";

        if (feedbacks.length === 0) {

            feedbackTable.innerHTML = `
                <tr>
                    <td colspan="5">No customer feedback available.</td>
                </tr>
            `;

            return;
        }

        feedbacks.forEach(function (feedback) {

            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = feedback.name;

            const ratingCell = document.createElement("td");
            ratingCell.textContent =
                "★".repeat(Number(feedback.rating));

            const commentCell = document.createElement("td");
            commentCell.textContent = feedback.comment;

            const dateCell = document.createElement("td");
            dateCell.textContent = feedback.date;

            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-food-btn";
            deleteButton.dataset.id = feedback.id;

            actionCell.appendChild(deleteButton);

            row.append(
                nameCell,
                ratingCell,
                commentCell,
                dateCell,
                actionCell
            );

            feedbackTable.appendChild(row);

        });
    }

    feedbackTable.addEventListener("click", function (event) {

        if (!event.target.classList.contains("delete-food-btn")) {
            return;
        }

        const feedbackId = event.target.dataset.id;

        if (!confirm("Are you sure you want to delete this feedback?")) {
            return;
        }

        const updatedFeedbacks = getFeedbacks().filter(function (feedback) {
            return String(feedback.id) !== feedbackId;
        });

        localStorage.setItem(
            "feedbacks",
            JSON.stringify(updatedFeedbacks)
        );

        message.textContent = "Feedback deleted successfully!";
        displayFeedbacks();

    });

    displayFeedbacks();

})();

/* =========================================
   CUSTOMER CONTACT MESSAGE SYSTEM
========================================= */

(function () {

    const contactForm = document.getElementById("contactForm");

    if (!contactForm) return;

    const nameInput = document.getElementById("contactName");
    const emailInput = document.getElementById("contactEmail");
    const subjectInput = document.getElementById("contactSubject");
    const messageInput = document.getElementById("contactMessage");
    const statusMessage = document.getElementById("contactFormMessage");

    contactForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const subject = subjectInput.value.trim();
        const message = messageInput.value.trim();

        if (!name || !email || !subject || !message) {
            statusMessage.textContent = "Please complete all fields.";
            statusMessage.style.color = "red";
            return;
        }

        const messages =
            JSON.parse(localStorage.getItem("contactMessages")) || [];

        const newMessage = {
            id: Date.now(),
            name: name,
            email: email,
            subject: subject,
            message: message,
            date: new Date().toLocaleString()
        };

        messages.push(newMessage);

        localStorage.setItem(
            "contactMessages",
            JSON.stringify(messages)
        );

        statusMessage.textContent =
            "Your message was sent successfully! Thank you.";

        statusMessage.style.color = "green";

        contactForm.reset();

    });

})();

/* =========================================
   ADMIN CONTACT MESSAGE MANAGEMENT
========================================= */

(function () {

    const contactTable =
        document.getElementById("adminContactTable");

    if (!contactTable) return;

    const statusMessage =
        document.getElementById("adminContactMessage");

    function getContactMessages() {

        return JSON.parse(
            localStorage.getItem("contactMessages")
        ) || [];

    }

    function displayContactMessages() {

        const messages = getContactMessages();

        contactTable.innerHTML = "";

        if (messages.length === 0) {

            contactTable.innerHTML = `
                <tr>
                    <td colspan="6">No customer messages available.</td>
                </tr>
            `;

            return;
        }

        messages.forEach(function (item) {

            const row = document.createElement("tr");

            const values = [
                item.name,
                item.email,
                item.subject,
                item.message,
                item.date
            ];

            values.forEach(function (value) {

                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);

            });

            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-food-btn";
            deleteButton.dataset.id = item.id;

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);

            contactTable.appendChild(row);

        });

    }

    contactTable.addEventListener("click", function (event) {

        if (!event.target.classList.contains("delete-food-btn")) {
            return;
        }

        const messageId = event.target.dataset.id;

        if (!confirm("Delete this customer message?")) {
            return;
        }

        const updatedMessages = getContactMessages().filter(
            function (item) {
                return String(item.id) !== messageId;
            }
        );

        localStorage.setItem(
            "contactMessages",
            JSON.stringify(updatedMessages)
        );

        statusMessage.textContent =
            "Customer message deleted successfully!";

        displayContactMessages();

    });

    displayContactMessages();

})();
/* =================================

/* =================================
   ADMIN ORDER SEARCH
================================= */

(function () {

    const searchInput = document.getElementById("orderSearch");
    const orderTable = document.getElementById("adminOrdersTable");

    if (!searchInput || !orderTable) return;

    searchInput.addEventListener("input", function () {

        const searchValue = searchInput.value.toLowerCase().trim();

        const rows = orderTable.querySelectorAll("tr");

        rows.forEach(function (row) {

            const rowText = row.textContent.toLowerCase();

            if (rowText.includes(searchValue)) {
                row.style.display = "";
            } else {
                row.style.display = "none";
            }

        });

    });

})();
// FOODIE RESTAURANT DIGITAL CLOCK

const clock = document.createElement("div");

clock.id = "restaurantClock";

clock.style.cssText = `
    position: fixed;
    top: 15px;
    left: 10px;
    background:green;
    color: white;
    margin-top:38px;
    padding: 12px 20px;
    border-radius: 8px;
    font-size: 18px;
    font-weight: bold;
    z-index: 9999;
`;

document.body.appendChild(clock);

function updateClock() {
    const now = new Date();

    clock.textContent = now.toLocaleTimeString("en-GB", {
        timeZone: "Africa/Addis_Ababa",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

updateClock();
setInterval(updateClock, 1000);

/* =====================================
   ABOUT PAGE ANIMATIONS
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    // Select About page elements
    const aboutCards = document.querySelectorAll(
        ".about-info-card, .about-why-card, .about-team-card"
    );

    // Initially hide cards
    aboutCards.forEach(function (card) {
        card.style.opacity = "0";
        card.style.transform = "translateY(30px)";
        card.style.transition = "opacity 0.7s ease, transform 0.7s ease";
    });

    // Show cards when they enter the screen
    const observer = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {

                entry.target.style.opacity = "1";
                entry.target.style.transform = "translateY(0)";

                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.15
    });

    // Observe every card
    aboutCards.forEach(function (card) {
        observer.observe(card);
    });


    // Smooth scrolling for page links
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {

        link.addEventListener("click", function (event) {

            const targetId = this.getAttribute("href");

            if (targetId.length > 1) {

                const target = document.querySelector(targetId);

                if (target) {
                    event.preventDefault();

                    target.scrollIntoView({
                        behavior: "smooth"
                    });
                }

            }

        });

    });

});

/* ==========================================
   FOODIE RESTAURANT
   DARK MODE / LIGHT MODE
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const themeToggle = document.getElementById("themeToggle");

    // Check whether the theme button exists
    if (!themeToggle) {
        return;
    }

    // Load previously saved theme
    const savedTheme = localStorage.getItem("foodieTheme");

    // Apply saved theme
    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    } else {
        document.body.classList.remove("dark-mode");
    }

    // Update button appearance
    function updateThemeButton() {

        const isDarkMode =
            document.body.classList.contains("dark-mode");

        if (isDarkMode) {

            themeToggle.innerHTML =
                '<i class="fas fa-sun"></i> Light Mode';

            themeToggle.setAttribute(
                "aria-label",
                "Switch to light mode"
            );

        } else {

            themeToggle.innerHTML =
                '<i class="fas fa-moon"></i> Dark Mode';

            themeToggle.setAttribute(
                "aria-label",
                "Switch to dark mode"
            );
        }
    }

    // Set correct button when page loads
    updateThemeButton();

    // Toggle theme when button is clicked
    themeToggle.addEventListener("click", function () {

        document.body.classList.toggle("dark-mode");

        const isDarkMode =
            document.body.classList.contains("dark-mode");

        // Save selected theme
        if (isDarkMode) {
            localStorage.setItem("foodieTheme", "dark");
        } else {
            localStorage.setItem("foodieTheme", "light");
        }

        // Update button text and icon
        updateThemeButton();

    });

});
