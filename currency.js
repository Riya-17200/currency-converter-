const BASE_URL = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";

const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button");
const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const msg = document.querySelector(".message");
const swapIcon = document.querySelector(".dropdown i");

// Add currencies to dropdowns
for (let select of dropdowns) {
  for (let currCode in countryList) {
    let newOption = document.createElement("option");
    newOption.innerText = currCode;
    newOption.value = currCode;

    if (select.name === "from" && currCode === "USD") {
      newOption.selected = true;
    } else if (select.name === "to" && currCode === "INR") {
      newOption.selected = true;
    }

    select.append(newOption);
  }

  select.addEventListener("change", (evt) => {
    updateFlag(evt.target);
  });
}

// Update exchange rate
const updateExchangeRate = async () => {
  let amount = document.querySelector(".amount input");
  let amtVal = Number(amount.value);

  if (!amtVal || amtVal < 1) {
    amtVal = 1;
    amount.value = "1";
  }

  msg.innerText = "Getting exchange rate...";
  btn.classList.add("loading");

  try {
    const fromLower = fromCurr.value.toLowerCase();
    const toLower = toCurr.value.toLowerCase();
    const URL = `${BASE_URL}/${fromLower}.json`;

    let response = await fetch(URL);

    if (!response.ok) {
      throw new Error("Currency API request failed");
    }

    let data = await response.json();
    let rate = data[fromLower][toLower];

    if (!rate) {
      throw new Error("Rate not found in response");
    }

    let finalAmount = amtVal * rate;
    msg.innerText = `${amtVal} ${fromCurr.value} = ${finalAmount.toFixed(2)} ${toCurr.value}`;
    msg.classList.remove("pop");
    void msg.offsetWidth;
    msg.classList.add("pop");
  } catch (error) {
    console.log(error);
    msg.innerText = "Unable to get exchange rate. Please try again.";
  } finally {
    btn.classList.remove("loading");
  }
};

const updateFlag = (element) => {
  let currCode = element.value;
  let countryCode = countryList[currCode];
  let newSrc = `https://flagsapi.com/${countryCode}/flat/64.png`;
  let img = element.parentElement.querySelector("img");
  img.src = newSrc;
  img.classList.remove("flag-pop");
  void img.offsetWidth;
  img.classList.add("flag-pop");
};

if (swapIcon) {
  swapIcon.addEventListener("click", () => {
    const temp = fromCurr.value;
    fromCurr.value = toCurr.value;
    toCurr.value = temp;
    updateFlag(fromCurr);
    updateFlag(toCurr);
    swapIcon.classList.remove("spin");
    void swapIcon.offsetWidth;
    swapIcon.classList.add("spin");
    updateExchangeRate();
  });
}

btn.addEventListener("click", (evt) => {
  evt.preventDefault();
  updateExchangeRate();
});

window.addEventListener("load", () => {
  updateExchangeRate();
});
