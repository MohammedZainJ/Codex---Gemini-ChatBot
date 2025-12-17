const bot = "/bot.svg";
const user = "/user.svg";

const form = document.querySelector("form");
const chatContainer = document.getElementById("chat_container");

// 3 Dots

function loader(element) {
  element.textContent = "";

  let loadInterval = setInterval(() => {
    element.textContent += ".";

    if (element.textContent === "....") {
      element.textContent = "";
    }
  }, 300);

  return loadInterval;
}

// typing animation

function typeText(element, text) {
  let index = 0;

  let interval = setInterval(() => {
    if (index < text.length) {
      element.innerHTML += text.charAt(index);
      index++;
    } else {
      clearInterval(interval);
    }
  }, 20);
}

// UniqueID

function generateUniqueID() {
  const timestamp = Date.now();
  const randomNum = Math.random();
  const hexadecimalString = randomNum.toString(16);

  return `id-${timestamp}-${hexadecimalString}`;
}

// msg from AI or user

function chatStripe(isAi, value, uniqueId) {
  return `
    <div class="wrapper ${isAi && "ai"}">
      <div class="chat">
        <div class="profile">
          <img 
            src="${isAi ? bot : user}" 
            alt="${isAi ? "bot" : "user"}" 
          />
        </div>
        <div class="message" id="${uniqueId}">
          ${value}
        </div>
      </div>
    </div>
  `;
}

// submit logic(form)

const handleSubmit = async (e) => {
  e.preventDefault();

  const data = new FormData(form);
  const userPrompt = data.get("prompt");

  // user's chatStripe
  chatContainer.innerHTML += chatStripe(false, data.get("prompt"));
  form.reset();

  const uniqueId = generateUniqueID();

  // bot's chatStripe
  chatContainer.innerHTML += chatStripe(true, "", uniqueId);

  // scroll up
  chatContainer.scrollTop = chatContainer.scrollHeight;

  const messageDiv = document.getElementById(uniqueId);

  // START loader
  const loadInterval = loader(messageDiv);

  try {
    const response = await fetch("http://localhost:5000", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: userPrompt,
      }),
    });

    const result = await response.json();

    // STOP loader
    clearInterval(loadInterval);
    messageDiv.textContent = "";

    // TYPE Gemini response
    typeText(messageDiv, result.bot);
  } catch (error) {
    clearInterval(loadInterval);
    messageDiv.textContent = "Something went wrong.";
    console.error(error);
  }
};

form.addEventListener("submit", handleSubmit); // form submit and enter key
form.addEventListener("keyup", (e) => {
  if (e.keyCode === 13) {
    handleSubmit(e);
  }
});
