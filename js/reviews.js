document.addEventListener("DOMContentLoaded", () => {
  const reviewForm = document.getElementById("reviewForm");
  const reviewsContainer = document.getElementById("reviews-container");
  const reviewTemplate = document.getElementById("review-template");
  const noReviewsMsg = document.getElementById("no-reviews-msg");
  const submitBtn = document.getElementById("submit-btn");

  const reviewIdInput = document.getElementById("review-id");

  const LS_KEY = "powergit_reviews";

  loadReviews();

  reviewForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const nameInput = document.getElementById("review-name");
    const textInput = document.getElementById("review-text");

    const name = nameInput.value.trim();
    const text = textInput.value.trim();
    const id = reviewIdInput.value;

    if (!validateReview(name, text)) {
      return;
    }

    const reviewData = {
      id: id || Date.now().toString(),
      name: name,
      text: text,
      date: new Date().toLocaleDateString("ru-RU"),
    };

    saveReview(reviewData);
    reviewForm.reset();
    resetFormMode(); // Возвращаем форму в режим "Добавление"
    loadReviews(); // Перерисовываем список
  });

  function validateReview(name, text) {
    if (name.length < 2) {
      alert("Имя слишком короткое!");
      return false;
    }
    if (text.length > 500000) {
      alert("Спам запрещен!");
      return false;
    }
    return true;
  }

  function saveReview(newReview) {
    const reviews = getReviewsFromLS();

    const existingIndex = reviews.findIndex((r) => r.id === newReview.id);

    if (existingIndex >= 0) {
      reviews[existingIndex] = newReview;
    } else {
      reviews.push(newReview);
    }

    localStorage.setItem(LS_KEY, JSON.stringify(reviews));
  }

  function getReviewsFromLS() {
    const reviewsJSON = localStorage.getItem(LS_KEY);
    return reviewsJSON ? JSON.parse(reviewsJSON) : [];
  }

  function loadReviews() {
    reviewsContainer.innerHTML = ""; // Очищаем контейнер
    const reviews = getReviewsFromLS();

    if (reviews.length === 0) {
      noReviewsMsg.style.display = "block";
    } else {
      noReviewsMsg.style.display = "none";
      // Отрисовываем каждый отзыв
      reviews.forEach((review) => {
        const clone = reviewTemplate.content.cloneNode(true);

        clone.querySelector(".review-author").textContent = review.name;
        clone.querySelector(".review-content").textContent = review.text;
        clone.querySelector(".review-date").textContent = review.date;

        // Навешиваем события на кнопки внутри клона
        const deleteBtn = clone.querySelector(".delete-btn");
        deleteBtn.addEventListener("click", () => deleteReview(review.id));

        const editBtn = clone.querySelector(".edit-btn");
        editBtn.addEventListener("click", () => editReview(review));

        reviewsContainer.appendChild(clone);
      });
    }
  }

  function deleteReview(id) {
    if (!confirm("Вы уверены, что хотите удалить отзыв?")) return;

    let reviews = getReviewsFromLS();
    reviews = reviews.filter((r) => r.id !== id);
    localStorage.setItem(LS_KEY, JSON.stringify(reviews));
    loadReviews();
  }

  function editReview(review) {
    document.getElementById("review-name").value = review.name;
    document.getElementById("review-text").value = review.text;
    document.getElementById("review-id").value = review.id;

    // Меняем интерфейс формы
    submitBtn.textContent = "Сохранить изменения";

    reviewForm.scrollIntoView({ behavior: "smooth" });
  }

  function resetFormMode() {
    reviewIdInput.value = "";
    submitBtn.textContent = "Опубликовать отзыв";
  }
});
