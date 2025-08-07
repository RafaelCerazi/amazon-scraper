const keywordInput = document.getElementById('keyword');
const searchBtn = document.getElementById('searchBtn');
const resultsDiv = document.getElementById('results');

searchBtn.addEventListener('click', async () => {
  const keyword = keywordInput.value.trim();
  if (!keyword) return alert('Please enter a keyword');

  resultsDiv.innerHTML = 'Loading...';
  try {
    const response = await fetch(`/api/scrape?keyword=${encodeURIComponent(keyword)}`);
    const data = await response.json();

    if (!Array.isArray(data)) {
      resultsDiv.innerHTML = `<p>Error: ${data.error}</p>`;
      return;
    }

    resultsDiv.innerHTML = data.map(product => `
      <div class="product">
        <img src="${product.image}" alt="Product Image" />
        <div>
          <h3>${product.title}</h3>
          <p>Rating: ${product.rating}</p>
          <p>Reviews: ${product.reviews}</p>
        </div>
      </div>
    `).join('');
  } catch (error) {
    resultsDiv.innerHTML = `<p>Failed to fetch: ${error.message}</p>`;
  }
});
