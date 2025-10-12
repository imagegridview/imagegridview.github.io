const dropzone = document.getElementById("dropzone");
const fileInput = document.getElementById("fileInput");
const imageGrid = document.getElementById("imageGrid");
const modal = document.getElementById("modal");
const modalImage = document.getElementById("modalImage");
const closeModal = document.getElementById("closeModal");
const prevImage = document.getElementById("prevImage");
const nextImage = document.getElementById("nextImage");
const modalBackdrop = document.getElementById("modalBackdrop");
const dropzoneContainer = document.getElementById("dropzoneContainer");
const noImagesMessage = document.getElementById("noImagesMessage");

let images = [];
let currentIndex = 0;
let currentModalIndex = 0;

// Focus dropzone on load
window.onload = () => {
  dropzone.focus();
};

// Dropzone click triggers file input
dropzone.addEventListener("click", () => fileInput.click());

// Keyboard access on dropzone
dropzone.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fileInput.click();
  }
});

// Handle files
function handleFiles(files) {
  Array.from(files).forEach((file) => {
    if (!file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target.result;

      const img = document.createElement("img");
      img.src = src;
      img.title = file.name;
      img.className = "image-crop object-center cursor-pointer rounded shadow";
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", "View image in fullscreen");
      img.classList.add("focus:ring-4", "focus:ring-blue-500", "outline-none");

      const index = images.length;
      images.push(src);
      img.dataset.index = index;
      img.dataset.gridIndex = index;

      img.addEventListener("click", () => openModal(index));
      img.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          openModal(index);
        }
      });

      imageGrid.appendChild(img);
      dropzoneContainer.classList.add("hidden");
      noImagesMessage.classList.add("hidden");
    };

    reader.readAsDataURL(file);
  });
}

// Drag-and-drop handlers
dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.classList.add("bg-gray-300");
});

dropzone.addEventListener("dragleave", () => {
  dropzone.classList.remove("bg-gray-300");
});

dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("bg-gray-300");
  handleFiles(e.dataTransfer.files);
});

// File input handler
fileInput.addEventListener("change", (e) => {
  handleFiles(e.target.files);
});

// Determine number of columns in grid based on visual layout
function getGridColumns() {
  const imagesInGrid = Array.from(imageGrid.querySelectorAll("img"));
  if (imagesInGrid.length < 2) return 1;

  const firstTop = imagesInGrid[0].getBoundingClientRect().top;

  return imagesInGrid.filter(img =>
    Math.abs(img.getBoundingClientRect().top - firstTop) < 5
  ).length || 1;
}


// Global keydown handler
document.addEventListener("keydown", (e) => {
  // o, h or i keys -> for help/dropzone toggle - works globally in all views
  if (["o", "O","h", "H", "i", "I"].includes(e.key)) {
    if (!modal.classList.contains("hidden")) {
      closeModalView(); // Close modal if open
    }

    const isNowVisible = dropzoneContainer.classList.toggle("hidden");

    if (isNowVisible) {
      const hasImages = imageGrid.querySelectorAll("img").length > 0;
      const showMessage = !hasImages;

      noImagesMessage.classList.toggle("hidden", !showMessage);
      noImagesMessage.classList.toggle("flex", showMessage);
      noImagesMessage.classList.toggle("items-center", showMessage);
      noImagesMessage.classList.toggle("justify-center", showMessage);
    } else {
      noImagesMessage.classList.add("hidden");
      noImagesMessage.classList.remove("flex", "items-center", "justify-center");
    }


    setTimeout(() => dropzone.focus(), 100);
    e.preventDefault();
    return;
  }


  // fullscreen toggle works globally (modal open or not)
  if (e.key === "f" || e.key === "F") {
    if (!document.fullscreenElement) {
      enterFullscreen();
    } else {
      exitFullscreen();
    }
    e.preventDefault();
    return;
  }

  // modal active – handle modal-specific keys
  if (!modal.classList.contains("hidden")) {
    if (e.key === "ArrowLeft") {
      showPrevImage();
      e.preventDefault();
    } else if (e.key === "ArrowRight") {
      showNextImage();
      e.preventDefault();
    } else if (e.key === "Escape") {
      if (document.fullscreenElement) {
        exitFullscreen();
      }
      e.preventDefault();
    } else if (e.key === "g" || e.key === "G") {
      closeModalView();
      e.preventDefault();
    }
    return;
  }


  // Clear images with 'c' in grid view only
if ((e.key === "c" || e.key === "C") && modal.classList.contains("hidden")) {
  const confirmed = confirm("Are you sure you want to clear all images?");
  if (confirmed) {
    images = [];
    currentIndex = 0;
    currentModalIndex = 0;
    imageGrid.innerHTML = "";

    // Show dropzone container and no images message
    dropzoneContainer.classList.add("hidden");
    noImagesMessage.classList.remove("hidden");
    noImagesMessage.classList.add("flex", "items-center", "justify-center");

    // Ensure dropzone is focused and message is visible
    setTimeout(() => dropzone.focus(), 100);
  }
  e.preventDefault();
  return;
}


  // Grid navigation
  if (images.length > 0) {
    const columns = getGridColumns();
    let newIndex = currentIndex;

    switch (e.key) {
      case "ArrowRight":
        if (newIndex < images.length - 1) newIndex++;
        break;
      case "ArrowLeft":
        if (newIndex > 0) newIndex--;
        break;
      case "ArrowDown":
        if (newIndex + columns < images.length) newIndex += columns;
        break;
      case "ArrowUp":
        if (newIndex - columns >= 0) newIndex -= columns;
        break;
    }

    if (newIndex !== currentIndex) {
      e.preventDefault();
      currentIndex = newIndex;
      const newImage = imageGrid.querySelector(`[data-grid-index="${newIndex}"]`);
      if (newImage) newImage.focus();
    }
  }
});


// Modal functions
function openModal(index) {
  currentIndex = index;
  currentModalIndex = index;
  modalImage.src = images[currentIndex];
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

// t switches bg color black and white and updates left right arrow color
document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "t") {
    modal.classList.toggle("bg-white");
    modal.classList.toggle("bg-black");

    // Adjust text color based on modal background
    const isWhiteBg = modal.classList.contains("bg-white");

    prevImage.classList.toggle("text-black", isWhiteBg);
    prevImage.classList.toggle("text-white", !isWhiteBg);
    nextImage.classList.toggle("text-black", isWhiteBg);
    nextImage.classList.toggle("text-white", !isWhiteBg);

    closeModal.classList.toggle("text-black", isWhiteBg);
    closeModal.classList.toggle("text-white", !isWhiteBg)
  }
});


function closeModalView() {
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  const imageToFocus = imageGrid.querySelector(`[data-grid-index="${currentModalIndex}"]`);
  if (imageToFocus) {
    currentIndex = currentModalIndex;
    imageToFocus.focus();
  }
}

function showNextImage() {
  if (currentModalIndex < images.length - 1) {
    currentModalIndex++;
    updateModalImage();
  }
}

function showPrevImage() {
  if (currentModalIndex > 0) {
    currentModalIndex--;
    updateModalImage();
  }
}

function updateModalImage() {
  modalImage.src = images[currentModalIndex];
  currentIndex = currentModalIndex;
}

// Modal button handlers
closeModal.addEventListener("click", closeModalView);
modalBackdrop.addEventListener("click", closeModalView);
prevImage.addEventListener("click", showPrevImage);
nextImage.addEventListener("click", showNextImage);

// Fullscreen
function enterFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  }
}

function exitFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen();
  }
}
