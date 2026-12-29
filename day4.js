const API_URL = "https://fakestoreapi.com/products";
const productContainer = document.querySelector("#products");
const categoriesSelect = document.querySelector("#categorySelect");
const nextPage = document.querySelector("#nextBtn");
const prevPage = document.querySelector("#prevBtn");
const modal = document.querySelector("#modal");
const applyFilterBtn = document.querySelector("#applyBtn");
const searchInput = document.querySelector("#searchInput");
const minPrice = document.querySelector("#minPrice");
const maxPrice = document.querySelector("#maxPrice");
const sortSelect = document.querySelector("#sortSelect");
const closeBtn = document.querySelector("#closeModal");
const cartContainer = document.querySelector(".cart");


let allProducts = [];
let filteredProducts = [];
let cart = [];
let currentPage = 1;
const PAGE_SIZE = 8;


async function getProducts() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(response.status);
        }
        const data = await response.json()
        return data;
    } catch (error) {
        console.log(error);
        return [];
    };
}
getProducts().then(result => {
    allProducts = result;
    filteredProducts = allProducts;
    renderProducts();
    renderPagination();
    getCategoties();
    console.log(allProducts);
})

function renderProducts() {
    const start = (currentPage - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    const pageProducts = filteredProducts.slice(start, end);
    productContainer.innerHTML = '';
    pageProducts.forEach(product => {
        const card = document.createElement("div");
        card.classList.add("card");
        const img = document.createElement("img");
        img.src = product.image;
        img.alt = product.title;
        const productName = document.createElement("h3");
        productName.textContent = product.title;
        const productPrice = document.createElement("p");
        productPrice.textContent = "$" + product.price;

        const cardBtns = document.createElement("div");
        cardBtns.classList.add("card-buttons")
        const viewDetailsBtn = document.createElement("button");
        viewDetailsBtn.classList.add("details-btn");
        viewDetailsBtn.dataset.id = product.id
        viewDetailsBtn.textContent = "View Details";
        const addCartBtn = document.createElement("button");
        addCartBtn.classList.add("add-btn");
        addCartBtn.dataset.id = product.id
        addCartBtn.textContent = "Add to Cart";

        cardBtns.appendChild(viewDetailsBtn);
        cardBtns.appendChild(addCartBtn);
    
        card.appendChild(img);
        card.appendChild(productName);
        card.appendChild(productPrice);
        card.appendChild(cardBtns);
        productContainer.appendChild(card);
    })
}

function renderPagination() {
    const numOfPages = Math.ceil(filteredProducts.length / PAGE_SIZE);
    const pageNumbers = document.querySelector("#pageNumbers");
    pageNumbers.innerHTML = '';
    for (let i = 1; i <= numOfPages; i++){
        const pageBtn = document.createElement("button");
        pageBtn.classList.add("page-btn")
        if (i === currentPage) pageBtn.classList.add("active");
        pageBtn.textContent = i;
        pageNumbers.appendChild(pageBtn);
        
        pageBtn.addEventListener('click', () => {
            currentPage = i;
            renderProducts();
            renderPagination();
        });
    }
    nextPage.disabled = currentPage >= numOfPages;
    prevPage.disabled = currentPage <= 1;
}

function renderCart() {
    const cartList = document.querySelector("#cartList");
    cartList.innerHTML = '';
    cart.forEach(product => {
        const item = document.createElement("li");
        const removeBtn = document.createElement("button");
        removeBtn.classList.add("removeBtn")
        removeBtn.dataset.id = product.id;
        removeBtn.textContent = "Remove";
        item.textContent = product.title + " - $" + product.price + " x" + product.quantity;
        item.appendChild(removeBtn);
        cartList.appendChild(item);
    })
    const totalQuantity = document.querySelector("#totalQuantity");
    const totalPrice = document.querySelector("#totalPrice");
    const calcTotalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const calcTotalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalQuantity.textContent = calcTotalQuantity;
    totalPrice.textContent = calcTotalPrice;
}
cartContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains("removeBtn")) {
        cart = cart.filter(product => product.id !== parseInt(e.target.dataset.id));
        renderCart();
    }
})

nextPage.addEventListener('click', () => {
    currentPage++;
    renderProducts();
    renderPagination();
});
prevPage.addEventListener('click', () => {
    currentPage--;
    renderProducts();
    renderPagination();
});

productContainer.addEventListener('click', e => {
    if (e.target.classList.contains("details-btn")) {
        modal.hidden = false;
        const productId = parseInt(e.target.dataset.id)
        const productToDisplay = filteredProducts.find(
            (product) => product.id === productId
        );
        const modalImg = document.querySelector("#modalImage");
        modalImg.src = productToDisplay.image;
        const modalTitle = document.querySelector("#modalTitle");
        modalTitle.textContent = productToDisplay.title;
        const modalCategory = document.querySelector("#modalCategory");
        modalCategory.textContent = productToDisplay.category;
        const modalDescription = document.querySelector("#modalDescription");
        modalDescription.textContent = productToDisplay.description;
        const modalPrice = document.querySelector("#modalPrice");
        modalPrice.textContent = productToDisplay.price;
        const modalRating = document.querySelector("#modalRating");
        modalRating.textContent = productToDisplay.rating.rate;
        const modalReviews = document.querySelector("#modalReviews");
        modalReviews.textContent = productToDisplay.rating.count;
    }
    else if (e.target.classList.contains("add-btn")) {
        const productId = parseInt(e.target.dataset.id)
        const productToAdd = filteredProducts.find(
            (product) => product.id === productId
        );
        addToCart(productToAdd.id);

    }
});

function getCategoties() {
    const cat = [...new Set(allProducts.map(product => product.category))];

    cat.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category
        categoriesSelect.appendChild(option);
    });
}

function applyFilters() {
    const searchValue = searchInput.value.trim().toLowerCase();
    const categoryValue = categoriesSelect.value;
    const minPriceValue = minPrice.value;
    const maxPriceValue = maxPrice.value;
    const sortValue = sortSelect.value;
    
    filteredProducts = allProducts.filter(product => {
        return (product.title.toLowerCase().includes(searchValue) || !searchValue) &&
                (product.category == categoryValue || !categoryValue) &&
            (product.price >= minPriceValue || minPriceValue == "") &&
            (product.price <= maxPriceValue || maxPriceValue == "") 
        
    });
    sortProducts(sortValue);
    currentPage = 1;
    renderProducts();
    renderPagination();
}

function sortProducts(sortValue) {
    if (sortValue === 'sortByPrice') {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'sortByName') {
        filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortValue === 'sortByRating') {
        filteredProducts.sort((a, b) => b.rating.rate - a.rating.rate);
    }
    
}

function addToCart(id) {
    const product = cart.find(
        productInCart => productInCart.id === id
    );
    if (product) {
        product.quantity++;
    } else {
        const productToAdd = filteredProducts.find(
            productToCart => productToCart.id === id
        );
        cart.push({ ...productToAdd, quantity: 1 });
    }
    renderCart();
}

sortSelect.addEventListener('change', () => {
    const sortValue = sortSelect.value;
    sortProducts(sortValue);
    currentPage = 1;
    renderProducts();
    renderPagination();

})

applyFilterBtn.addEventListener('click', () => {
    applyFilters();
})

closeBtn.addEventListener('click', () => {
    modal.hidden = true;
});
